"use client";

import React from "react";
import { Download, CheckCircle2, FileText } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { OFFICIAL_DOCUMENTS } from "@/lib/site-data";
import { SectionIndex, Reveal } from "@/components/MotionPrimitives";

export default function TransparencyPage() {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("TRANSPARENCE & RAPPORTS", "TRANSPARENCY & REPORTS")} />
      <div className="mt-5 max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          {t("La confiance par la preuve.", "Trust through verifiable proof.")}
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {t(
            "Retrouvez ici nos autorisations officielles signées ainsi que le suivi vérifié de nos opérations. Aucune donnée estimée ou fictive n'est publiée.",
            "Access our signed official authorizations and verified operational ledger. No fabricated numbers are ever published."
          )}
        </p>
      </div>

      {/* Verified Operations Ledger */}
      <Reveal className="mt-10 rounded-3xl border hairline bg-white p-7 dark:bg-[#141417]">
        <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
          02 · {t("JOURNAL DES OPÉRATIONS VÉRIFIÉES", "VERIFIED OPERATIONS LEDGER")}
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b hairline font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                <th className="pb-3 pr-4">{t("Date", "Date")}</th>
                <th className="pb-3 pr-4">{t("Opération", "Mission")}</th>
                <th className="pb-3 pr-4">{t("Bénéficiaires", "Beneficiaries")}</th>
                <th className="pb-3 pr-4">{t("Nature des dons", "Nature of Aid")}</th>
                <th className="pb-3">{t("Statut", "Status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              <tr>
                <td className="py-4 pr-4 font-mono font-medium">22 Nov 2026</td>
                <td className="py-4 pr-4 font-medium">
                  Orphelinat La Cité des Anges (Adovié)
                </td>
                <td className="py-4 pr-4 font-mono">~25 {t("enfants", "children")}</td>
                <td className="py-4 pr-4 text-neutral-600 dark:text-neutral-400">
                  {t(
                    "Vivres, vêtements, fournitures scolaires, hygiène",
                    "Food, clothing, school supplies, hygiene"
                  )}
                </td>
                <td className="py-4">
                  <span className="inline-flex items-center gap-1 rounded-full border hairline px-2.5 py-1 font-mono text-[10px] text-[#E11D48]">
                    <CheckCircle2 className="h-3 w-3" />
                    {t("Réalisé", "Completed")}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 font-mono text-[11px] text-neutral-400">
          {t(
            "Les rapports financiers périodiques détaillés (mensuels / annuels) seront publiés ici au fil des prochaines campagnes.",
            "Detailed periodic financial reports (monthly / annual) will be published here as upcoming campaigns launch."
          )}
        </p>
      </Reveal>

      {/* Official PDFs */}
      <section className="mt-12">
        <SectionIndex index="03" label={t("DOCUMENTS OFFICIELS PDF", "OFFICIAL PDF DOCUMENTS")} />
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {OFFICIAL_DOCUMENTS.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                  <span className="inline-flex items-center gap-1.5 text-[#E11D48]">
                    <FileText className="h-3.5 w-3.5" />
                    {t(doc.categoryFr, doc.categoryEn)}
                  </span>
                  <span>{doc.date}</span>
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold">
                  {t(doc.titleFr, doc.titleEn)}
                </h2>
                <p className="mt-1 font-mono text-[11px] text-neutral-500">
                  {t(doc.issuerFr, doc.issuerEn)}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {t(doc.summaryFr, doc.summaryEn)}
                </p>
              </div>
              <a
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-[#0E0E10] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10] dark:hover:bg-[#E11D48] dark:hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                {t("Télécharger le PDF", "Download PDF")}
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
