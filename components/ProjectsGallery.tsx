"use client";

import { useEffect, useState } from "react";
import { X, ExternalLink, FolderKanban, Sparkles, Code2 } from "lucide-react";
import { profile } from "@/data/profile";
import { dispatchAsk } from "@/components/AskButton";

const EMOJI_FALLBACKS = ["🚀", "✨", "🛠️", "⚡", "🌐", "🤖", "📦"];

export default function ProjectsGallery() {
  const [open, setOpen] = useState(false);

  // Lock body scroll while modal is open
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-500"
      >
        <FolderKanban className="h-4 w-4" />
        See all projects
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="scrollbar-thin relative w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl dark:bg-slate-950"
            style={{ maxHeight: "90vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200/70 bg-gradient-to-r from-white via-white to-brand-50/30 px-6 py-4 backdrop-blur dark:border-slate-800 dark:from-slate-950 dark:to-brand-950/30">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {profile.shortName}&apos;s Projects
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {profile.projects.length} projects · click any to dive deeper in chat
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Cards grid */}
            <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
              {profile.projects.map((p, i) => (
                <div
                  key={p.name}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
                >
                  {p.highlight && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:from-amber-950/60 dark:to-orange-950/60 dark:text-amber-300">
                      <Sparkles className="h-3 w-3" />
                      Highlight
                    </span>
                  )}

                  {/* Visual: image if present, else gradient + emoji */}
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image}
                      alt={p.name}
                      className="mb-4 h-32 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="mb-4 flex h-24 w-full items-center justify-center rounded-xl bg-gradient-to-br from-brand-100 via-fuchsia-100 to-orange-100 text-4xl dark:from-brand-950/60 dark:via-fuchsia-950/40 dark:to-orange-950/40">
                      {p.emoji || EMOJI_FALLBACKS[i % EMOJI_FALLBACKS.length]}
                    </div>
                  )}

                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                    {p.name}
                  </h4>
                  <p className="mt-1 line-clamp-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {p.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.tech.slice(0, 6).map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <Code2 className="h-2.5 w-2.5 opacity-70" />
                        {t}
                      </span>
                    ))}
                    {p.tech.length > 6 && (
                      <span className="text-[11px] text-slate-400">
                        +{p.tech.length - 6}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        dispatchAsk(
                          `Tell me more about the "${p.name}" project — what it does, how it was built, and the impact.`,
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow shadow-brand-500/30 transition hover:bg-brand-700"
                    >
                      Ask the bot
                    </button>
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 transition hover:text-brand-700 dark:text-slate-300 dark:hover:text-brand-300"
                      >
                        View
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
