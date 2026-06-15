/**
 * Optional email notifications — fires you a brief email every time
 * someone has a meaningful conversation with your chatbot.
 *
 * Powered by Resend (https://resend.com — 100 emails/day free, no card).
 * Set RESEND_API_KEY + NOTIFY_EMAIL in .env.local to activate.
 *
 * Fully optional — if no key is set, this is a no-op.
 */

import { Resend } from "resend";
import { profile } from "@/data/profile";

let notifyQueue: { ip: string; question: string; ts: number }[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

// Batch notifications: don't send one email per message — send a digest
// every 60 seconds at most, so a long chat = one summary email.
const FLUSH_INTERVAL_MS = 60_000;

function shouldNotify(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL);
}

async function flushQueue() {
  flushTimer = null;
  if (!shouldNotify() || notifyQueue.length === 0) return;

  const messages = notifyQueue;
  notifyQueue = [];

  const resend = new Resend(process.env.RESEND_API_KEY!);
  const to = process.env.NOTIFY_EMAIL!;
  const from = process.env.NOTIFY_FROM || "Know-Me Bot <onboarding@resend.dev>";

  const lines = messages
    .map(
      (m) =>
        `• ${new Date(m.ts).toLocaleString()} — IP ${m.ip}\n  Q: ${m.question.slice(0, 200)}`,
    )
    .join("\n\n");

  try {
    await resend.emails.send({
      from,
      to,
      subject: `New chat${messages.length > 1 ? "s" : ""} on your Know-Me bot (${messages.length})`,
      text: `${messages.length} new question${messages.length > 1 ? "s" : ""} asked about ${profile.fullName}:\n\n${lines}\n\n— ${profile.shortName}'s AI Assistant`,
    });
  } catch (err) {
    console.warn("[emailNotify] send failed:", err);
  }
}

export function queueChatNotification(ip: string, question: string) {
  if (!shouldNotify()) return;
  notifyQueue.push({ ip, question, ts: Date.now() });
  if (!flushTimer) {
    flushTimer = setTimeout(flushQueue, FLUSH_INTERVAL_MS);
  }
}
