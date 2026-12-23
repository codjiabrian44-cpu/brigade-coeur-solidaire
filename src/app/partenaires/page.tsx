"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Download, CheckCircle2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { OFFICIAL_DOCUMENTS, OFFICIAL_ENDORSEMENT } from "@/lib/site-data";
import { SectionIndex, Reveal } from "@/components/MotionPrimitives";

export default function PartnersPage() {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("PARTENAIRES BÉNÉFICIAIRES", "BENEFICIARY PARTNERS")} />
      <h1 className="mt-5 font-display text-4xl font-semibold sm:text-5xl">
        {t("Structures accompagnées & alliés terrain.", "Partner structures & grassroots allies.")}
      </h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        {t(
          "Notre première action officielle a soutenu l'Orphelinat La Cité des Anges, mais les orphelins ne sont pas la seule couche vulnérable que nous aspirons à aider. La Brigade a vocation à accompagner également les familles en précarité, les personnes âgées isolées, les mères seules, les personnes en situation de handicap, les malades démunis et les centres communautaires.",
          "Our inaugural official mission supported Orphelinat La Cité des Anges, yet orphans are not the only vulnerable group we aspire to assist. The Brigade also aims to support low-income families, isolated seniors, single mothers, people with disabilities, vulnerable patients, and community centers."
        )}
      </p>

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <Reveal className="space-y-5 lg:col-span-7">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#E11D48]">
            ADOVIÉ · ABOMEY-CALAVI · BÉNIN
          </p>
          <h2 className="font-display text-3xl font-semibold">Orphelinat La Cité des Anges</h2>
          <p className="font-mono text-xs uppercase tracking-wider text-neutral-500">
            {t("Directrice : Madame SOMADON Hortense", "Director: Mrs. SOMADON Hortense")}
          </p>
          <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {t(
              "Structure bénéficiaire de notre premier don officiel du 22 novembre 2026, au profit d'environ 25 enfants. L'opération a été menée avec la Brigade des Jeunes de Womey sous autorisations écrites officielles.",
              "Beneficiary structure of our inaugural Nov 22, 2026 donation for around 25 children, carried out alongside Brigade des Jeunes de Womey under signed official authorizations."
            )}
          </p>

          <ul className="space-y-2 text-xs text-neutral-700 dark:text-neutral-300">
            <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-[#E11D48]" /> {t("Vivres et denrées alimentaires", "Food staples")}</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-[#E11D48]" /> {t("Fournitures scolaires & vêtements", "School supplies & clothing")}</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-[#E11D48]" /> {t("Produits d'hygiène essentiels", "Essential hygiene products")}</li>
          </ul>

          <div className="divide-y hairline border-y hairline">
            {OFFICIAL_DOCUMENTS.map((doc) => (
              <a
                key={doc.id}
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between py-3.5 text-xs font-medium hover:text-[#E11D48]"
              >
                <span>{t(doc.titleFr, doc.titleEn)}</span>
                <Download className="h-3.5 w-3.5 text-[#E11D48]" />
              </a>
            ))}
          </div>

          <Link
            href="/faire-un-don"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E11D48] px-6 py-3 text-xs font-semibold text-white hover:bg-[#BE123C]"
          >
            {t("Soutenir nos actions", "Support our actions")}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>

        <Reveal delay={0.1} className="flex flex-col justify-between space-y-6 lg:col-span-5">
          <div className="rounded-3xl bg-[#FFF1F2] p-7 dark:bg-[#E11D48]/10">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E11D48]">
              {t("ATTESTATION DU 23 OCT. 2026", "AUTHORIZATION — OCT 23, 2026")}
            </p>
            <blockquote className="mt-4 font-display text-lg font-medium leading-snug">
              « {t(OFFICIAL_ENDORSEMENT.quoteFr, OFFICIAL_ENDORSEMENT.quoteEn)} »
            </blockquote>
            <p className="mt-4 font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
              — {OFFICIAL_ENDORSEMENT.author}
            </p>
          </div>

          <div className="rounded-3xl border hairline bg-white p-7 dark:bg-[#141417]">
            <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
              {t("PARTENAIRE ASSOCIATIF", "ASSOCIATIVE PARTNER")}
            </p>
            <h3 className="mt-2 font-display text-xl font-semibold">Brigade des Jeunes de Womey</h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              {t(
                "Co-organisatrice de la collecte autorisée (12 oct. – 12 nov. 2026) et de la remise officielle des dons à Adovié.",
                "Co-organizer of the authorized drive (Oct 12 – Nov 12, 2026) and official handover in Adovié."
              )}
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
