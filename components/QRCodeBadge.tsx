"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { QrCode } from "lucide-react";
import { profile } from "@/data/profile";

/**
 * Small QR-code badge for the hero. Generates a QR for the current page URL
 * so a visitor on a laptop can pull out their phone and continue the
 * conversation there (or share the link).
 */
export default function QRCodeBadge() {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [pageUrl, setPageUrl] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = window.location.origin + window.location.pathname;
    setPageUrl(url);
    QRCode.toDataURL(url, {
      width: 360,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(null));
  }, []);

  if (!dataUrl) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-500"
        aria-label="Show QR code to open this page on your phone"
      >
        <QrCode className="h-4 w-4" />
        Open on phone
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Scan to chat with {profile.shortName}
            </div>
            <div className="mx-auto inline-block rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={dataUrl}
                alt={`QR code linking to ${pageUrl}`}
                width={260}
                height={260}
                className="block"
              />
            </div>
            <p className="mt-4 break-all text-xs text-slate-500 dark:text-slate-400">
              {pageUrl}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-5 rounded-full bg-brand-600 px-5 py-2 text-sm font-medium text-white shadow transition hover:bg-brand-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
