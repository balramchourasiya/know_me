import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildSystemPrompt } from "@/lib/systemPrompt";
import { streamGroq, isGroqConfigured } from "@/lib/groqProvider";
import { generateLocalAnswer } from "@/lib/localBot";
import { checkRateLimit, getClientIdentifier } from "@/lib/rateLimit";
import { queueChatNotification } from "@/lib/emailNotify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ClientMessage = {
  role: "user" | "assistant";
  content: string;
};

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const MAX_INPUT_CHARS = 2000;

// Each Gemini model has its OWN free-tier quota pool; if one is throttled
// the next typically still has capacity. Newest/most-generous first.
const FALLBACK_MODELS = [
  PRIMARY_MODEL,
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemma-3-27b-it",
].filter((m, i, arr) => arr.indexOf(m) === i);

function getErrorLabel(err: unknown): string {
  if (!err || typeof err !== "object") return "unknown";
  const e = err as { status?: number; message?: string };
  if (e.status === 429) return "rate-limited";
  if (e.status === 404) return "model not found";
  if (e.status === 503) return "service unavailable";
  if (e.status === 500) return "upstream error";
  const msg = (e.message || "").toLowerCase();
  if (msg.includes("quota") || msg.includes("rate limit")) return "rate-limited";
  if (msg.includes("not found") || msg.includes("unsupported"))
    return "model not found";
  if (msg.includes("overloaded") || msg.includes("unavailable"))
    return "service unavailable";
  return "error";
}

function isFatalGeminiError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { status?: number; message?: string };
  if (e.status === 401 || e.status === 403) return true;
  const msg = (e.message || "").toLowerCase();
  return (
    msg.includes("api key not valid") ||
    msg.includes("permission denied") ||
    msg.includes("unauthorized")
  );
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export async function POST(req: NextRequest) {
  // Parse body up-front so the catch-all fallback can access it.
  let messages: ClientMessage[] = [];
  let userMessage = "";

  try {
    const body = (await req.json()) as { messages?: ClientMessage[] };
    messages = body.messages ?? [];
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "messages array is required" },
      { status: 400 },
    );
  }

  const lastMessage = messages[messages.length - 1];
  if (lastMessage.role !== "user" || !lastMessage.content?.trim()) {
    return NextResponse.json(
      { error: "Last message must be a non-empty user message" },
      { status: 400 },
    );
  }
  userMessage = lastMessage.content.slice(0, MAX_INPUT_CHARS); // guardrail: clamp input length

  // ── Rate limit per IP ───────────────────────────────────────────────────
  const ip = getClientIdentifier(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return new Response(
      JSON.stringify({
        error: `Too many requests. Try again in ${Math.ceil(limit.resetInMs / 1000)}s.`,
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  }

  // ── Fire-and-forget notification ────────────────────────────────────────
  queueChatNotification(ip, userMessage);

  // Trim history so Gemini gets it starting with a user message.
  const priorMessages = messages.slice(0, -1);
  const firstUserIdx = priorMessages.findIndex((m) => m.role === "user");
  const trimmedPrior =
    firstUserIdx === -1 ? [] : priorMessages.slice(firstUserIdx);

  const geminiHistory = trimmedPrior.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const groqHistory = trimmedPrior.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const systemInstruction = buildSystemPrompt();

  // ── Build a streaming response (Server-Sent-Events flavored) ────────────
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let totalEmitted = 0;
      let announcedModel = "";
      const emit = (text: string) => {
        if (!text) return;
        totalEmitted += text.length;
        const payload = JSON.stringify({ delta: text });
        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
      };
      const announce = (model: string) => {
        if (announcedModel === model) return;
        announcedModel = model;
        const payload = JSON.stringify({ model });
        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
      };
      const close = (model: string) => {
        announce(model);
        const payload = JSON.stringify({ done: true, model });
        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        controller.close();
      };

      // ── Layer 1: Gemini streaming with model fallback ─────────────────
      const geminiKey = process.env.GOOGLE_GEMINI_API_KEY;
      if (geminiKey) {
        const genAI = new GoogleGenerativeAI(geminiKey);
        for (const modelName of FALLBACK_MODELS) {
          try {
            const model = genAI.getGenerativeModel({
              model: modelName,
              systemInstruction,
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 800,
              },
            });
            const chat = model.startChat({ history: geminiHistory });
            const result = await chat.sendMessageStream(userMessage);
            let modelEmitted = 0;
            for await (const chunk of result.stream) {
              const text = chunk.text();
              if (text) {
                if (modelEmitted === 0) announce(`gemini:${modelName}`);
                modelEmitted += text.length;
                emit(text);
              }
            }
            if (modelEmitted > 0) {
              close(`gemini:${modelName}`);
              return;
            }
            console.warn(
              `[/api/chat] gemini:${modelName} streamed nothing, trying next…`,
            );
          } catch (err) {
            if (isFatalGeminiError(err)) {
              console.warn(
                `[/api/chat] gemini auth failed — skipping all Gemini models`,
              );
              break;
            }
            console.warn(
              `[/api/chat] gemini:${modelName} stream failed (${getErrorLabel(err)}), trying next…`,
            );
            continue;
          }
        }
        console.warn("[/api/chat] all Gemini models failed — falling through");
      }

      // ── Layer 2: Groq streaming ──────────────────────────────────────
      if (isGroqConfigured()) {
        try {
          let groqEmitted = 0;
          for await (const chunk of streamGroq(
            systemInstruction,
            groqHistory,
            userMessage,
          )) {
            if (chunk) {
              if (groqEmitted === 0) announce("groq");
              groqEmitted += chunk.length;
              emit(chunk);
            }
          }
          if (groqEmitted > 0) {
            close("groq");
            return;
          }
        } catch (err) {
          console.warn("[/api/chat] groq stream error:", err);
        }
      }

      // ── Layer 3: Local responder (always works) ──────────────────────
      if (totalEmitted === 0) {
        console.info("[/api/chat] using local responder");
        announce("local");
        const reply = generateLocalAnswer(userMessage);
        // simulate a tiny stream so the UI gets the same nice typing effect
        const words = reply.split(/(\s+)/);
        for (const w of words) {
          emit(w);
          // micro-delay between words for visual smoothness
          await new Promise((r) => setTimeout(r, 12));
        }
        close("local");
        return;
      }

      // Edge case: should never reach here
      close("unknown");
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no", // disable proxy buffering
      "Access-Control-Allow-Origin": "*",
    },
  });
}
