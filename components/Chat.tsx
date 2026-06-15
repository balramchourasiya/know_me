"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, Sparkles, RotateCcw, User, Check, Copy } from "lucide-react";
import { profile } from "@/data/profile";
import { ASK_EVENT } from "@/components/AskButton";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string; // kept internally for debugging; not shown in UI
};

const SUGGESTED_PROMPTS = [
  `Who is ${profile.shortName}?`,
  "What are your strongest technical skills?",
  "Tell me about your best project.",
  "Why should I hire you?",
  "What are you currently learning?",
  "How can I contact you?",
];

const INITIALS = profile.fullName
  .split(" ")
  .filter(Boolean)
  .slice(0, 2)
  .map((n) => n[0]?.toUpperCase() ?? "")
  .join("");

const FALLBACK_MESSAGE = (() => {
  const c = profile.contact as Record<string, string | undefined>;
  const parts: string[] = [];
  if (c.email) parts.push(`email **${c.email}**`);
  if (c.linkedin) parts.push("connect on LinkedIn");
  const ways = parts.length ? parts.join(" or ") : "reach out directly";
  return `I'm momentarily unable to respond — please try that again in a few seconds. In the meantime, feel free to ${ways}.`;
})();

const GREETING = `Hello — I'm the personal AI assistant for **${profile.fullName}**. Ask me anything about his skills, projects, experience, or how to get in touch.`;

function makeId() {
  return Math.random().toString(36).slice(2, 11);
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "greeting", role: "assistant", content: GREETING },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sendMessageRef = useRef<(text: string) => void>(() => {});

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Listen for clicks from external "ask" buttons (e.g. stat cards on the hero)
  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<{ prompt?: string }>;
      const prompt = ce.detail?.prompt;
      if (prompt) sendMessageRef.current(prompt);
    };
    window.addEventListener(ASK_EVENT, handler as EventListener);
    return () =>
      window.removeEventListener(ASK_EVENT, handler as EventListener);
  }, []);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = { id: makeId(), role: "user", content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    let assistantId: string | null = null;
    let accumulated = "";
    let currentModel: string | undefined;
    const ensureBubble = () => {
      if (assistantId === null) {
        assistantId = makeId();
        const newId = assistantId;
        setMessages((prev) => [
          ...prev,
          {
            id: newId,
            role: "assistant",
            content: accumulated,
            model: currentModel,
          },
        ]);
      }
    };
    const appendDelta = (delta: string) => {
      accumulated += delta;
      if (assistantId === null) {
        ensureBubble();
      } else {
        const aid = assistantId;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aid
              ? { ...m, content: accumulated, model: currentModel }
              : m,
          ),
        );
      }
    };
    const setModel = (model: string) => {
      currentModel = model;
      if (assistantId !== null) {
        const aid = assistantId;
        setMessages((prev) =>
          prev.map((m) => (m.id === aid ? { ...m, model: currentModel } : m)),
        );
      }
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({
            role,
            content,
          })),
        }),
      });

      const ct = res.headers.get("content-type") || "";

      if (!res.ok || !res.body || !ct.includes("text/event-stream")) {
        // Non-streaming error path — fall back to a friendly message
        try {
          const data = await res.json();
          if (typeof data?.reply === "string") {
            appendDelta(data.reply);
          } else {
            appendDelta(FALLBACK_MESSAGE);
          }
        } catch {
          appendDelta(FALLBACK_MESSAGE);
        }
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine.startsWith("data:")) continue;
          const data = trimmedLine.slice(5).trim();
          if (!data) continue;
          try {
            const parsed = JSON.parse(data) as {
              delta?: string;
              done?: boolean;
              model?: string;
            };
            if (parsed.model) setModel(parsed.model);
            if (parsed.delta) appendDelta(parsed.delta);
          } catch {
            // ignore malformed chunks
          }
        }
      }

      if (!accumulated) appendDelta(FALLBACK_MESSAGE);
    } catch {
      if (!accumulated) appendDelta(FALLBACK_MESSAGE);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function resetChat() {
    setMessages([{ id: "greeting", role: "assistant", content: GREETING }]);
  }

  // Always expose the LATEST sendMessage to the external "ask" event listener.
  sendMessageRef.current = sendMessage;

  const showSuggestions = messages.length <= 1 && !loading;
  const lastMsg = messages[messages.length - 1];
  const showTyping = loading && (!lastMsg || lastMsg.role === "user");

  return (
    <div className="gradient-ring h-full">
      <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-white/95 backdrop-blur-xl dark:bg-slate-950/90">
        {/* Top accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-brand-500 via-fuchsia-500 to-orange-400" />

        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-200/60 bg-gradient-to-b from-white/80 to-white/40 px-5 py-4 dark:border-slate-800 dark:from-slate-900/80 dark:to-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl gradient-hero text-sm font-bold tracking-wide text-white shadow-lg shadow-brand-500/30 ring-1 ring-white/60 dark:ring-white/10">
                {INITIALS || profile.avatarEmoji}
              </div>
              <span className="online-pulse absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-950" />
            </div>
            <div>
              <h2 className="text-sm font-semibold leading-tight text-slate-900 dark:text-white sm:text-[15px]">
                {profile.shortName}&apos;s AI Assistant
              </h2>
              <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
                Online · Replies instantly
              </p>
            </div>
          </div>
          <button
            onClick={resetChat}
            className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:bg-slate-800 dark:hover:text-brand-300"
            aria-label="Start a new conversation"
          >
            <RotateCcw className="h-3.5 w-3.5 transition group-hover:-rotate-90" />
            New chat
          </button>
        </header>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="chat-dot-bg scrollbar-thin flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-slate-50/40 via-white/60 to-white/40 px-4 py-6 dark:from-slate-900/30 dark:via-slate-950/50 dark:to-slate-950/30 sm:px-6"
        >
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}

          {showTyping && <TypingIndicator />}

          {showSuggestions && (
            <div className="animate-fade-in pt-2">
              <p className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                <Sparkles className="mr-1 inline-block h-3 w-3 text-brand-500" />
                Try asking
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_PROMPTS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent hover:bg-gradient-to-r hover:from-brand-50 hover:to-fuchsia-50 hover:text-brand-700 hover:shadow-md hover:shadow-brand-500/15 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:from-brand-950/50 dark:hover:to-fuchsia-950/50 dark:hover:text-brand-300"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-brand-500 transition-transform group-hover:rotate-12 group-hover:scale-110" />
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200/60 bg-gradient-to-t from-white/90 to-white/50 p-3 dark:border-slate-800 dark:from-slate-900/90 dark:to-slate-900/40 sm:p-4"
        >
          <div className="input-glow flex items-end gap-2 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-sm transition-all duration-200 focus-within:border-brand-400 dark:border-slate-700 dark:bg-slate-900">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${profile.shortName}'s AI…`}
              rows={1}
              className="scrollbar-thin max-h-32 flex-1 resize-none bg-transparent text-sm leading-relaxed text-slate-900 placeholder-slate-400 outline-none dark:text-slate-100 dark:placeholder-slate-500"
              disabled={loading}
              aria-label="Message"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className={`group relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl text-white shadow-lg transition-all duration-200 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none dark:disabled:bg-slate-700 ${
                input.trim() && !loading
                  ? "send-shimmer shadow-brand-500/40 hover:scale-105 hover:shadow-brand-500/60"
                  : ""
              }`}
              aria-label="Send message"
            >
              <ArrowUp
                className={`h-5 w-5 transition-transform duration-200 ${
                  input.trim() && !loading ? "group-hover:-translate-y-0.5" : ""
                }`}
                strokeWidth={2.5}
              />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  async function copyToClipboard() {
    try {
      // Strip basic markdown for cleaner paste
      const plain = message.content
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/`([^`]*)`/g, "$1")
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)");
      await navigator.clipboard.writeText(plain);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard might be blocked; silently no-op
    }
  }

  return (
    <div
      className={`group/msg flex animate-slide-up gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div
        className={`flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-xl text-[11px] font-bold shadow-sm ${
          isUser
            ? "bg-gradient-to-br from-slate-200 to-slate-300 text-slate-700 dark:from-slate-700 dark:to-slate-800 dark:text-slate-200"
            : "gradient-hero text-white shadow-brand-500/30 ring-1 ring-white/30"
        }`}
        aria-hidden
      >
        {isUser ? <User className="h-4 w-4" /> : INITIALS || profile.avatarEmoji}
      </div>
      <div className="flex max-w-[85%] flex-col gap-1 sm:max-w-[78%]">
        <div
          className={`prose-chat rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "gradient-user-bubble rounded-tr-md text-white shadow-lg shadow-brand-500/25"
              : "rounded-tl-md border border-slate-200/70 bg-white text-slate-900 shadow-sm shadow-slate-900/5 dark:border-slate-700/60 dark:bg-slate-800/90 dark:text-slate-100"
          }`}
        >
          {message.content ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          ) : (
            <span className="inline-flex gap-1">
              <span className="h-1.5 w-1.5 animate-bounce-dot rounded-full bg-slate-400 [animation-delay:-0.32s]" />
              <span className="h-1.5 w-1.5 animate-bounce-dot rounded-full bg-slate-400 [animation-delay:-0.16s]" />
              <span className="h-1.5 w-1.5 animate-bounce-dot rounded-full bg-slate-400" />
            </span>
          )}
        </div>
        {!isUser && message.content && (
          <button
            onClick={copyToClipboard}
            className="ml-1 inline-flex w-fit items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-slate-400 opacity-0 transition hover:bg-slate-100 hover:text-slate-700 group-hover/msg:opacity-100 focus:opacity-100 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Copy message"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex animate-fade-in gap-2.5">
      <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-xl gradient-hero text-[11px] font-bold text-white shadow-sm shadow-brand-500/30 ring-1 ring-white/30">
        {INITIALS || profile.avatarEmoji}
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-slate-200/70 bg-white px-4 py-3 shadow-sm dark:border-slate-700/60 dark:bg-slate-800/90">
        <span className="h-2 w-2 animate-bounce-dot rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 [animation-delay:-0.32s]" />
        <span className="h-2 w-2 animate-bounce-dot rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 [animation-delay:-0.16s]" />
        <span className="h-2 w-2 animate-bounce-dot rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500" />
      </div>
    </div>
  );
}
