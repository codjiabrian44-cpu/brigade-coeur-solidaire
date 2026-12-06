import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Calendar, MapPin, Download, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { ShareButtons } from "@/components/ShareButtons";

export const dynamic = "force-dynamic";

export default async function ActionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const action = await prisma.action.findUnique({ where: { slug } });
  if (!action) notFound();

  const partners: string[] = JSON.parse(action.partnersJson || "[]");
  const gallery: string[] = JSON.parse(action.galleryJson || "[]");
  const documents: { titleFr: string; url: string }[] = JSON.parse(action.documentsJson || "[]");

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <Link
        href="/actions"
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-neutral-500 hover:text-[#E11D48]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour aux actions
      </Link>

      <div className="mt-6 space-y-4">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#E11D48]">
          {action.category} · FICHE-PROJET OFFICIELLE
        </span>
        <h1 className="font-display text-3xl font-semibold leading-tight sm:text-5xl">
          {action.titleFr}
        </h1>
        <div className="flex flex-wrap gap-5 font-mono text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#E11D48]" />
            {new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(action.date)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#E11D48]" />
            {action.location}
          </span>
        </div>
        <ShareButtons title={action.titleFr} path={`/actions/${action.slug}`} />
      </div>

      {/* Architectural Fact Ledger */}
      <div className="mt-8 grid border-y hairline sm:grid-cols-3">
        <div className="py-5 sm:pr-6">
          <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
            Bénéficiaires
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#E11D48]">
            ~{action.beneficiariesCount} enfants
          </p>
        </div>
        <div className="border-t hairline py-5 sm:border-l sm:border-t-0 sm:px-6">
          <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
            Nature des dons remis
          </p>
          <p className="mt-1 text-xs font-medium leading-relaxed">
            {action.goodsDistributedFr}
          </p>
        </div>
        <div className="border-t hairline py-5 sm:border-l sm:border-t-0 sm:pl-6">
          <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
            Justificatifs vérifiables
          </p>
          <p className="mt-1 font-display text-2xl font-semibold">
            {documents.length} PDF officiels
          </p>
        </div>
      </div>

      <div className="mt-10 rounded-3xl border hairline bg-white p-7 sm:p-10 dark:bg-[#141417]">
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#E11D48]">
          01 · RÉCIT DE LA MISSION
        </p>
        <div className="mt-5 space-y-4 whitespace-pre-line text-sm leading-relaxed text-neutral-700 sm:text-base dark:text-neutral-300">
          {action.storyFr}
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
            02 · PARTENAIRES IMPLIQUÉS
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {partners.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#E11D48]" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
            03 · ATTESTATIONS OFFICIELLES
          </p>
          {documents.length === 0 ? (
            <p className="mt-4 text-xs text-neutral-500">Aucun document joint.</p>
          ) : (
            <div className="mt-4 divide-y hairline">
              {documents.map((doc) => (
                <a
                  key={doc.url}
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between py-3 text-xs font-medium hover:text-[#E11D48]"
                >
                  <span>{doc.titleFr}</span>
                  <Download className="h-4 w-4 shrink-0 text-[#E11D48]" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {gallery.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
              04 · APERÇU PHOTO DE LA MISSION
            </p>
            <Link href="/galerie" className="font-mono text-[11px] font-semibold text-[#E11D48] hover:underline">
              Voir toute la galerie (photos & vidéos) ↗
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {gallery.map((img, i) => (
              <img
                key={i}
                src={img}
                loading="lazy"
                alt={`${action.titleFr} — photo ${i + 1}`}
                className="h-44 w-full rounded-2xl border hairline object-cover"
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl bg-[#0E0E10] p-8 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold">Soutenir nos prochaines missions</h2>
          <p className="mt-1 text-xs text-neutral-400">
            Don financier ou don en nature · Reçu officiel PDF automatique.
          </p>
        </div>
        <Link
          href="/faire-un-don"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#E11D48] px-6 py-3 text-xs font-semibold text-white hover:bg-[#BE123C]"
        >
          Faire un don <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
