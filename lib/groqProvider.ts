/**
 * Groq fallback provider — kicks in if all Gemini models fail.
 *
 * Groq has a generous free tier (≈14,400 req/day on Llama 3.x models)
 * with quota completely independent from Google's Gemini, so even when
 * Gemini is throttled or down, this typically still works.
 *
 * Get a free key at https://console.groq.com/keys (no credit card).
 * Add it to .env.local as GROQ_API_KEY=... — it's optional.
 */

type ChatRole = "system" | "user" | "assistant";

type ChatMsg = {
  role: ChatRole;
  content: string;
};

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// Try these in order — each has its own per-model quota pool on Groq.
const GROQ_MODELS = [
  process.env.GROQ_MODEL,
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
  "llama-3.2-11b-vision-preview",
  "gemma2-9b-it",
].filter(Boolean) as string[];

export function isGroqConfigured(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

export async function callGroq(
  systemPrompt: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  userMessage: string,
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const messages: ChatMsg[] = [
    { role: "system", content: systemPrompt },
    ...history.map<ChatMsg>((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "user", content: userMessage },
  ];

  for (const model of GROQ_MODELS) {
    try {
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7,
          max_tokens: 800,
        }),
      });

      if (!res.ok) {
        const status = res.status;
        if (status === 401 || status === 403) {
          console.warn(`[groq] auth failed (${status}) — giving up`);
          return null;
        }
        console.warn(`[groq] ${model} failed (${status}), trying next…`);
        continue;
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const reply = data.choices?.[0]?.message?.content?.trim();
      if (reply) {
        console.info(`[groq] success via ${model}`);
        return reply;
      }
      console.warn(`[groq] ${model} returned empty, trying next…`);
    } catch (err) {
      console.warn(`[groq] ${model} error:`, err);
      continue;
    }
  }

  return null;
}

/** Async-iterable streaming variant of callGroq. Yields text chunks. */
export async function* streamGroq(
  systemPrompt: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  userMessage: string,
): AsyncGenerator<string, boolean, void> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return false;

  const messages: ChatMsg[] = [
    { role: "system", content: systemPrompt },
    ...history.map<ChatMsg>((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "user", content: userMessage },
  ];

  for (const model of GROQ_MODELS) {
    try {
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7,
          max_tokens: 800,
          stream: true,
        }),
      });

      if (!res.ok || !res.body) {
        if (res.status === 401 || res.status === 403) return false;
        console.warn(`[groq:stream] ${model} failed (${res.status})`);
        continue;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let emitted = false;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const data = trimmed.slice(5).trim();
          if (data === "[DONE]") return true;
          try {
            const parsed = JSON.parse(data) as {
              choices?: Array<{ delta?: { content?: string } }>;
            };
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              emitted = true;
              yield delta;
            }
          } catch {
            // ignore parse errors on heartbeat lines
          }
        }
      }

      if (emitted) return true;
    } catch (err) {
      console.warn(`[groq:stream] ${model} error:`, err);
      continue;
    }
  }
  return false;
}
