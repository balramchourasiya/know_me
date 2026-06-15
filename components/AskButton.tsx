"use client";

import { ReactNode } from "react";

export const ASK_EVENT = "knowme:ask";

export function dispatchAsk(prompt: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(ASK_EVENT, { detail: { prompt } }),
  );

  // On small screens, smooth-scroll the chat panel into view
  if (window.innerWidth < 1024) {
    const panel = document.getElementById("chat-panel");
    if (panel) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
}

export function AskButton({
  prompt,
  children,
  className,
  ariaLabel,
}: {
  prompt: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => dispatchAsk(prompt)}
      className={className}
      aria-label={ariaLabel || `Ask: ${prompt}`}
    >
      {children}
    </button>
  );
}
