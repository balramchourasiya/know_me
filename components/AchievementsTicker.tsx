"use client";

import { Trophy } from "lucide-react";
import { profile } from "@/data/profile";

export default function AchievementsTicker() {
  const items = profile.achievements;
  if (!items || items.length === 0) return null;

  // Duplicate the list so the marquee loops seamlessly
  const looped = [...items, ...items];

  return (
    <div
      className="group relative mt-6 overflow-hidden rounded-2xl border border-amber-200/60 bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 py-2.5 shadow-sm dark:border-amber-900/40 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-rose-950/40"
      aria-label="Achievements"
    >
      {/* fade edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-amber-50 to-transparent dark:from-amber-950/40" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-rose-50 to-transparent dark:from-rose-950/40" />

      <div className="ticker flex w-max gap-8 whitespace-nowrap group-hover:[animation-play-state:paused]">
        {looped.map((item, i) => (
          <div
            key={`${i}-${item.slice(0, 20)}`}
            className="inline-flex items-center gap-2 text-xs font-medium text-amber-900 dark:text-amber-200 sm:text-sm"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            {item}
            <span className="text-amber-300 dark:text-amber-700">•</span>
          </div>
        ))}
      </div>
    </div>
  );
}
