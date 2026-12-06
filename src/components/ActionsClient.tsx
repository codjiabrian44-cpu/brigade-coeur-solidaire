"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Calendar, MapPin, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionIndex, Reveal } from "@/components/MotionPrimitives";

const InteractiveMap = dynamic(
  () => import("@/components/InteractiveMap").then((m) => m.InteractiveMap),
  { ssr: false }
);

interface ActionItem {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string;
  summaryFr: string;
  summaryEn: string;
  category: string;
  date: string;
  location: string;
  latitude: number;
  longitude: number;
  beneficiariesCount: number;
  amountCollected: number;
  goodsDistributedFr: string;
  goodsDistributedEn: string;
  coverImage: string;
}

export function ActionsClient({ actions }: { actions: ActionItem[] }) {
  const { locale, t } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const categories = [
    { key: "ALL", label: t("Toutes", "All") },
    { key: "ALIMENTAIRE", label: t("Alimentaire", "Food Aid") },
    { key: "SCOLAIRE", label: t("Scolaire", "School") },
    { key: "HYGIENE", label: t("Hygiène & Santé", "Hygiene") },
    { key: "EDUCATION", label: t("Éducation", "Education") },
  ];

  const filtered =
    selectedCategory === "ALL"
      ? actions
      : actions.filter((a) => a.category === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("ACTIONS & PROJETS", "ACTIONS & PROJECTS")} />
      <div className="mt-5 max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
          {t("Nos interventions sur le terrain.", "Our field interventions.")}
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          {t(
            "Liste chronologique vérifiable des actions menées, biens distribués, bénéficiaires et justificatifs officiels.",
            "Verifiable chronological record of missions completed, goods distributed, beneficiaries, and official certificates."
          )}
        </p>
      </div>

      {/* Minimal Pill Filters */}
      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setSelectedCategory(cat.key)}
            className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider transition ${
              selectedCategory === cat.key
                ? "bg-[#111111] text-white dark:bg-white dark:text-[#111111]"
                : "border hairline bg-white text-neutral-600 hover:text-[#111111] dark:bg-[#121214] dark:text-neutral-300"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Editorial Index Grid (Zero AI Images) */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((action, idx) => (
          <Reveal key={action.id} delay={idx * 0.06}>
            <Link
              href={`/actions/${action.slug}`}
              className="group flex h-full flex-col justify-between rounded-2xl border hairline bg-white p-6 transition hover:border-neutral-900/35 dark:bg-[#121214] dark:hover:border-white/30"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  <span className="text-[#E11D48]">{action.category}</span>
                  <span>
                    {new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(action.date))}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-xl font-semibold leading-snug group-hover:text-[#E11D48] transition-colors">
                  {t(action.titleFr, action.titleEn)}
                </h2>
                <p className="mt-2.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {t(action.summaryFr, action.summaryEn)}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t hairline pt-4 font-mono text-[11px]">
                  <div>
                    <p className="text-[10px] uppercase text-neutral-400">{t("Bénéficiaires", "Beneficiaries")}</p>
                    <p className="mt-0.5 font-semibold">~{action.beneficiariesCount} enfants</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-neutral-400">{t("Dons remis", "Aid Type")}</p>
                    <p className="mt-0.5 font-semibold text-[#E11D48] truncate">
                      {action.amountCollected > 0
                        ? `${action.amountCollected.toLocaleString("fr-FR")} F`
                        : t("Vivres, kits & hygiène", "Food, kits & hygiene")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t hairline pt-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-neutral-500">
                  <MapPin className="h-3.5 w-3.5" />
                  {action.location}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase">
                  {t("Dossier", "Dossier")} <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>

      {/* Interactive Map */}
      <section className="mt-20 border-t hairline pt-12">
        <SectionIndex index="02" label={t("CARTE D'INTERVENTION", "INTERVENTION MAP")} />
        <h2 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">
          {t("Zones couvertes au Bénin", "Covered locations in Benin")}
        </h2>
        <div className="mt-6 overflow-hidden rounded-3xl border hairline">
          <InteractiveMap
            markers={actions.map((a) => ({
              id: a.id,
              title: t(a.titleFr, a.titleEn),
              location: a.location,
              lat: a.latitude,
              lng: a.longitude,
              beneficiaries: a.beneficiariesCount,
            }))}
          />
        </div>
      </section>
    </div>
  );
}
