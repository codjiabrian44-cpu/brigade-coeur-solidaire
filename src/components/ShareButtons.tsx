"use client";

import React, { useState } from "react";
import { Share2, Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function ShareButtons({ title, path }: { title: string; path: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const getFullUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}${path}`;
    }
    return path;
  };

  const shareWhatsApp = () => {
    const url = encodeURIComponent(`${title} — ${getFullUrl()}`);
    window.open(`https://wa.me/?text=${url}`, "_blank", "noopener,noreferrer");
  };

  const shareFacebook = () => {
    const url = encodeURIComponent(getFullUrl());
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank", "noopener,noreferrer");
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(getFullUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
      <span className="inline-flex items-center gap-1 text-stone-500 dark:text-stone-400">
        <Share2 className="h-3.5 w-3.5" />
        {t("Partager :", "Share:")}
      </span>
      <button
        type="button"
        onClick={shareWhatsApp}
        className="rounded-full bg-emerald-600/15 px-3 py-1 text-emerald-800 transition hover:bg-emerald-600 hover:text-white dark:text-emerald-300"
      >
        WhatsApp
      </button>
      <button
        type="button"
        onClick={shareFacebook}
        className="rounded-full bg-blue-600/15 px-3 py-1 text-blue-800 transition hover:bg-blue-600 hover:text-white dark:text-blue-300"
      >
        Facebook
      </button>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1 rounded-full bg-stone-200/80 px-3 py-1 text-stone-700 transition hover:bg-stone-800 hover:text-white dark:bg-emerald-950 dark:text-stone-200"
      >
        {copied ? <Check className="h-3 w-3" /> : null}
        {copied ? t("Lien copié (TikTok/Bio)", "Link copied!") : t("Copier pour TikTok", "Copy for TikTok")}
      </button>
    </div>
  );
}
