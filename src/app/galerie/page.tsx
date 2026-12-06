"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Download,
  Newspaper,
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Camera,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { OFFICIAL_DOCUMENTS, SOCIAL_LINKS, REAL_PHOTOS, REAL_VIDEOS } from "@/lib/site-data";
import { SectionIndex } from "@/components/MotionPrimitives";

export default function GalleryPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<"ALL" | "PHOTOS" | "VIDEOS">("ALL");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("MÉDIAS, ARCHIVES & PRESSE", "MEDIA, ARCHIVES & PRESS")} />
      <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">
            {t("Galerie Média — Don du 22 Novembre", "Media Gallery — Nov 22 Donation")}
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {t(
              "Photographies et vidéos réelles de notre première remise officielle à l'Orphelinat La Cité des Anges (Adovié).",
              "Authentic photos and videos from our inaugural official donation at Orphelinat La Cité des Anges (Adovié)."
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={SOCIAL_LINKS.tiktok}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 font-mono text-[11px] font-semibold uppercase text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
          >
            TikTok <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={SOCIAL_LINKS.facebook}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border hairline px-4 py-2 font-mono text-[11px] font-semibold uppercase transition hover:border-[#E11D48] hover:text-[#E11D48]"
          >
            Facebook <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {[
          { key: "ALL", label: t(`Tout (${REAL_PHOTOS.length + REAL_VIDEOS.length})`, `All (${REAL_PHOTOS.length + REAL_VIDEOS.length})`) },
          { key: "PHOTOS", label: t(`Photos (${REAL_PHOTOS.length})`, `Photos (${REAL_PHOTOS.length})`) },
          { key: "VIDEOS", label: t(`Vidéos (${REAL_VIDEOS.length})`, `Videos (${REAL_VIDEOS.length})`) },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key as typeof tab)}
            className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider transition ${
              tab === item.key
                ? "bg-[#E11D48] text-white"
                : "border hairline bg-white text-neutral-600 hover:text-[#0E0E10] dark:bg-[#141417] dark:text-neutral-300"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Photos Grid */}
      {(tab === "ALL" || tab === "PHOTOS") && (
        <section className="mt-10">
          <p className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-neutral-400">
            <Camera className="h-3.5 w-3.5 text-[#E11D48]" />
            {t("PHOTOGRAPHIES TERRAIN (22 NOV. 2026)", "FIELD PHOTOGRAPHY (NOV 22, 2026)")}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {REAL_PHOTOS.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative overflow-hidden rounded-2xl border hairline bg-white dark:bg-[#141417]"
              >
                <img
                  src={src}
                  loading="lazy"
                  alt={`Brigade Cœur Solidaire — Don du 22 novembre 2026 (${idx + 1})`}
                  className="h-44 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-52"
                />
                <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Videos Grid */}
      {(tab === "ALL" || tab === "VIDEOS") && (
        <section className="mt-14">
          <p className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-neutral-400">
            <Play className="h-3.5 w-3.5 text-[#E11D48]" />
            {t("VIDÉOS DE LA MISSION", "MISSION VIDEOS")}
          </p>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {REAL_VIDEOS.map((vid, idx) => (
              <div
                key={vid.src}
                className="overflow-hidden rounded-2xl border hairline bg-white dark:bg-[#141417]"
              >
                <video
                  src={vid.src}
                  controls
                  preload="metadata"
                  playsInline
                  className="aspect-video w-full bg-[#0E0E10] object-cover"
                />
                <div className="flex items-center justify-between px-4 py-3">
                  <p className="text-xs font-medium">{t(vid.labelFr, vid.labelEn)}</p>
                  <span className="font-mono text-[10px] text-[#E11D48]">0{idx + 1}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Press Room + Official Logo Kit */}
      <section className="mt-16 grid gap-6 border-t hairline pt-12 lg:grid-cols-2">
        <div className="rounded-3xl border hairline bg-white p-7 dark:bg-[#141417]">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-neutral-400">
            <FileText className="h-3.5 w-3.5 text-[#E11D48]" />
            {t("DOCUMENTS & KIT LOGO OFFICIEL", "OFFICIAL DOCUMENTS & LOGO KIT")}
          </p>
          <div className="mt-5 divide-y hairline">
            {OFFICIAL_DOCUMENTS.map((doc) => (
              <a
                key={doc.id}
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between py-3.5 text-xs font-medium hover:text-[#E11D48]"
              >
                <span>{t(doc.titleFr, doc.titleEn)}</span>
                <Download className="h-4 w-4 shrink-0 text-[#E11D48]" />
              </a>
            ))}
            <a
              href="/logo.svg"
              download="brigade-coeur-solidaire-logo.svg"
              className="flex items-center justify-between py-3.5 text-xs font-medium hover:text-[#E11D48]"
            >
              <span>{t("Logo officiel complet (SVG vectoriel)", "Official Full Logo (Vector SVG)")}</span>
              <Download className="h-4 w-4 shrink-0 text-[#E11D48]" />
            </a>
            <a
              href="/logo-mark.svg"
              download="brigade-coeur-solidaire-icone.svg"
              className="flex items-center justify-between py-3.5 text-xs font-medium hover:text-[#E11D48]"
            >
              <span>{t("Icône / Photo de profil officielle (SVG)", "Official Profile Icon (SVG)")}</span>
              <Download className="h-4 w-4 shrink-0 text-[#E11D48]" />
            </a>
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

      {/* Lightbox Modal */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Fermer"
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx - 1 + REAL_PHOTOS.length) % REAL_PHOTOS.length);
            }}
            aria-label="Précédent"
            className="absolute left-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <img
            src={REAL_PHOTOS[lightboxIdx]}
            alt={`Photo ${lightboxIdx + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[88vw] rounded-2xl object-contain"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % REAL_PHOTOS.length);
            }}
            aria-label="Suivant"
            className="absolute right-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
