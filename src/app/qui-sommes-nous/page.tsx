"use client";

import React from "react";
import Link from "next/link";
import { Download, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { TEAM_MEMBERS, POLES, OFFICIAL_DOCUMENTS } from "@/lib/site-data";
import { SectionIndex, Reveal } from "@/components/MotionPrimitives";

export default function AboutPage() {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("À PROPOS", "ABOUT US")} />
      <div className="mt-5 max-w-3xl space-y-4">
        <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
          {t(
            "Née d'un élan du cœur, structurée par la transparence.",
            "Born from compassion, structured by transparency."
          )}
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
          {t(
            "La Brigade Cœur Solidaire est une association humanitaire naissante ayant concrétisé son premier don officiel le 22 novembre 2026 à l'Orphelinat La Cité des Anges à Adovié, avec la Brigade des Jeunes de Womey.",
            "Brigade Cœur Solidaire is a nascent humanitarian association that delivered its inaugural official donation on November 22, 2026 at Orphelinat La Cité des Anges in Adovié alongside Brigade des Jeunes de Womey."
          )}
        </p>
      </div>

      {/* Mission / Vision / Values */}
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            idx: "01",
            title: t("Mission", "Mission"),
            text: t(
              "Mobiliser la solidarité citoyenne et digitale pour apporter vivres, fournitures scolaires et kits d'hygiène aux enfants vulnérables.",
              "Mobilize civic and digital solidarity to deliver food, school supplies, and hygiene kits to vulnerable children."
            ),
          },
          {
            idx: "02",
            title: t("Vision", "Vision"),
            text: t(
              "Établir un standard jeune, agile et irréprochable de l'action humanitaire de proximité en Afrique de l'Ouest.",
              "Set a young, agile, irreproachable standard for grassroots humanitarian work in West Africa."
            ),
          },
          {
            idx: "03",
            title: t("Valeurs", "Values"),
            text: t(
              "Dignité des bénéficiaires, traçabilité intégrale des dons, responsabilité communautaire et travail d'équipe.",
              "Beneficiary dignity, full donation traceability, community accountability, and teamwork."
            ),
          },
        ].map((item) => (
          <Reveal key={item.idx}>
            <div className="h-full rounded-2xl border hairline bg-white p-6 dark:bg-[#121214]">
              <span className="font-mono text-[11px] text-[#E11D48]">{item.idx}</span>
              <h2 className="mt-3 font-display text-xl font-semibold">{item.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                {item.text}
              </p>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Leadership */}
      <section className="mt-20 border-t hairline pt-12">
        <SectionIndex index="02" label={t("ÉQUIPE DIRIGEANTE", "LEADERSHIP TEAM")} />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map((m, i) => (
            <Reveal key={m.name} delay={i * 0.06}>
              <div className="flex h-full flex-col justify-between rounded-2xl border hairline bg-white p-6 dark:bg-[#121214]">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] font-display text-sm font-semibold text-white dark:bg-white dark:text-[#111111]">
                    {m.initials}
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold">{m.name}</h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#E11D48]">
                    {t(m.roleFr, m.roleEn)}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {t(m.bioFr, m.bioEn)}
                  </p>
                </div>
                <p className="mt-4 border-t hairline pt-3 font-mono text-[10px] uppercase text-neutral-400">
                  {t(m.poleFr, m.poleEn)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Pôles */}
      <section className="mt-20 border-t hairline pt-12">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <SectionIndex index="03" label={t("PÔLES OPÉRATIONNELS", "OPERATIONAL HUBS")} />
          <Link href="/benevolat" className="font-mono text-[11px] uppercase text-[#E11D48] hover:underline">
            {t("Postuler à un pôle", "Apply to a hub")} →
          </Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {POLES.map((p) => (
            <div key={p.id} className="rounded-2xl border hairline bg-white p-6 dark:bg-[#121214]">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">{t(p.titleFr, p.titleEn)}</h3>
                <span className="rounded-full border hairline px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#0E0E10] dark:text-emerald-300">
                  {t("Ouvert", "Open")}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                {t(p.descFr, p.descEn)}
              </p>
              <p className="mt-3 font-mono text-[10px] text-neutral-400">
                {t(p.skillsFr, p.skillsEn)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Statuts & Documents */}
      <section className="mt-20 grid gap-6 border-t hairline pt-12 lg:grid-cols-2">
        <div className="rounded-3xl border hairline bg-white p-7 dark:bg-[#121214]">
          <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
            04 · {t("STATUTS & CHARTE ÉTHIQUE", "LEGAL STATUS & ETHICS")}
          </p>
          <p className="mt-4 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
            {t(
              "En cours de formalisation administrative définitive au Bénin, la Brigade applique déjà les standards associatifs les plus exigeants : autorisations écrites préalables, double validation des dépenses et bilans publics.",
              "While completing full registration in Benin, the Brigade enforces strict NGO governance: prior written authorizations, dual expense sign-off, and open public reports."
            )}
          </p>
          <div className="mt-5 divide-y hairline border-t hairline">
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
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-[#0E0E10] p-7 text-white">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#E8A24A]">
              05 · {t("PARTENAIRES", "PARTNERS")}
            </p>
            <h2 className="mt-4 font-display text-2xl font-semibold">
              Orphelinat La Cité des Anges & Brigade des Jeunes de Womey
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              {t(
                "Nous bâtissons des alliances locales durables basées sur la confiance et la transparence.",
                "We build lasting local alliances rooted in trust and transparency."
              )}
            </p>
          </div>
          <Link
            href="/partenaires"
            className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-white hover:text-[#E8A24A]"
          >
            {t("Voir nos partenaires bénéficiaires", "View beneficiary partners")}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
