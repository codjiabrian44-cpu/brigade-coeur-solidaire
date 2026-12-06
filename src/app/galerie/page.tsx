"use client";

import React from "react";
import Link from "next/link";
import { FileText, Download, Newspaper, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { OFFICIAL_DOCUMENTS, SOCIAL_LINKS } from "@/lib/site-data";
import { SectionIndex } from "@/components/MotionPrimitives";

export default function GalleryPage() {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("MÉDIAS, ARCHIVES & PRESSE", "MEDIA, ARCHIVES & PRESS")} />
      <div className="mt-5 max-w-2xl space-y-3">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          {t("Galerie Média & Espace Presse", "Media Gallery & Press Room")}
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {t(
            "Nos reportages photos et vidéos authentiques de terrain seront ajoutés ici directement depuis nos actions (aucune image générée par IA).",
            "Authentic field photo and video reports will be added directly from our missions (zero AI-generated images)."
          )}
        </p>
      </div>

      {/* Clean authentic empty state for field photos */}
      <div className="mt-10 rounded-3xl border border-dashed hairline bg-white p-10 text-center dark:bg-[#141417]">
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#E11D48]">
          {t("ALBUM DU 22 NOVEMBRE 2026 — EN COURS DE PUBLICATION", "NOV 22, 2026 ALBUM — PUBLISHING SOON")}
        </p>
        <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
          {t(
            "Retrouvez nos vidéos et moments de terrain directement sur nos comptes officiels TikTok et Facebook ci-dessous.",
            "Watch our authentic field videos and updates directly on our official TikTok and Facebook pages below."
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={SOCIAL_LINKS.tiktok}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
          >
            TikTok ({SOCIAL_LINKS.tiktokHandle}) <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={SOCIAL_LINKS.facebook}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border hairline px-5 py-2.5 text-xs font-semibold transition hover:border-[#E11D48] hover:text-[#E11D48]"
          >
            Facebook ({SOCIAL_LINKS.facebookName}) <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <section className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border hairline bg-white p-7 dark:bg-[#141417]">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-neutral-400">
            <FileText className="h-3.5 w-3.5 text-[#E11D48]" />
            {t("DOCUMENTS OFFICIELS (PDF)", "OFFICIAL DOCUMENTS (PDF)")}
          </p>
          <div className="mt-5 divide-y hairline">
            {OFFICIAL_DOCUMENTS.map((doc) => (
              <a
                key={doc.id}
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between py-4 text-xs font-medium hover:text-[#E11D48]"
              >
                <div>
                  <p className="font-semibold">{t(doc.titleFr, doc.titleEn)}</p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">{doc.date}</p>
                </div>
                <Download className="h-4 w-4 text-[#E11D48]" />
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-[#0E0E10] p-7 text-white">
          <div>
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#E11D48]">
              <Newspaper className="h-3.5 w-3.5" />
              {t("ESPACE PRESSE", "PRESS ROOM")}
            </p>
            <h2 className="mt-4 font-display text-2xl font-semibold">
              {t("Couvrir nos prochaines actions", "Cover our upcoming missions")}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              {t(
                "Médias locaux et journalistes : prenez contact avec notre porte-parole AWUTEY Chadia via le formulaire de contact.",
                "Local media and journalists: reach our spokesperson AWUTEY Chadia via the contact form."
              )}
            </p>
          </div>
          <Link
            href="/contact"
            className="mt-6 inline-flex w-fit items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-white hover:text-[#E11D48]"
          >
            {t("Contacter le pôle Communication", "Contact Communication Hub")}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
