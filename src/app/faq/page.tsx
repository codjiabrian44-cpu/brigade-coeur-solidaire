"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { FAQ_ITEMS } from "@/lib/site-data";

export default function FaqPage() {
  const { t } = useI18n();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [cat, setCat] = useState("all");

  const filtered = cat === "all" ? FAQ_ITEMS : FAQ_ITEMS.filter((f) => f.category === cat);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="space-y-3 text-center">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E11D48]">
          <HelpCircle className="h-4 w-4" />
          FAQ
        </span>
        <h1 className="font-display text-4xl font-bold text-[#0E0E10] sm:text-5xl dark:text-emerald-100">
          {t("Questions Fréquentes", "Frequently Asked Questions")}
        </h1>
        <p className="text-base text-stone-600 dark:text-stone-300">
          {t(
            "Tout savoir sur les dons, le bénévolat et la vérification de notre authenticité.",
            "Everything you need to know about donations, volunteering, and verifying our authenticity."
          )}
        </p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {[
          { key: "all", label: t("Toutes", "All") },
          { key: "dons", label: t("Dons & Paiements", "Donations & Payments") },
          { key: "authenticite", label: t("Authenticité", "Authenticity") },
          { key: "benevolat", label: t("Bénévolat", "Volunteering") },
          { key: "transparence", label: t("Transparence", "Transparency") },
        ].map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCat(c.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              cat === c.key
                ? "bg-[#0E0E10] text-white"
                : "border border-stone-300 bg-white text-stone-700 dark:border-emerald-800 dark:bg-[#13201C] dark:text-stone-200"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-3">
        {filtered.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.qFr}
              className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-display text-base font-bold text-[#0E0E10] dark:text-emerald-100"
              >
                <span>{t(item.qFr, item.qEn)}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#E11D48] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-stone-100 px-6 py-4 text-sm leading-relaxed text-stone-600 dark:border-emerald-900/50 dark:text-stone-300">
                  {t(item.aFr, item.aEn)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 rounded-3xl bg-[#F1EAE0] p-6 text-center dark:bg-[#13201C]">
        <p className="text-sm font-medium text-stone-700 dark:text-stone-200">
          {t("Vous ne trouvez pas la réponse à votre question ?", "Didn't find the answer you were looking for?")}
        </p>
        <Link
          href="/contact"
          className="mt-3 inline-block rounded-full bg-[#E11D48] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#BE123C]"
        >
          {t("Nous écrire directement", "Write to us directly")}
        </Link>
      </div>
    </div>
  );
}
