"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, FileText, Heart } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { TEAM_MEMBERS, OFFICIAL_DOCUMENTS, OFFICIAL_ENDORSEMENT, SOCIAL_LINKS } from "@/lib/site-data";
import { Reveal, SectionIndex, Magnetic } from "@/components/MotionPrimitives";
import { TeamAvatar } from "@/components/TeamAvatar";

interface HomeClientProps {
  stats: {
    actions: number;
    beneficiaries: number;
    volunteers: number;
    documentsCount: number;
  };
  featuredAction: {
    slug: string;
    titleFr: string;
    titleEn: string;
    summaryFr: string;
    summaryEn: string;
    goodsDistributedFr: string;
    goodsDistributedEn: string;
    location: string;
    date: string;
    beneficiariesCount: number;
  } | null;
  articles: {
    slug: string;
    titleFr: string;
    titleEn: string;
    excerptFr: string;
    excerptEn: string;
    category: string;
    publishedAt: string;
  }[];
  donorWall: {
    id: string;
    donorName: string;
    amount: number;
    type: string;
    inKindCategory: string | null;
    message: string | null;
  }[];
}

export function HomeClient({ stats, featuredAction, articles, donorWall }: HomeClientProps) {
  const { locale, t } = useI18n();

  const timeline = [
    {
      date: "12 OCT — 12 NOV",
      title: t("Collecte citoyenne autorisée", "Authorized Community Drive"),
      desc: t(
        "Mobilisation de dons en espèces et en nature avec la Brigade des Jeunes de Womey.",
        "Cash and in-kind fundraising alongside Brigade des Jeunes de Womey."
      ),
    },
    {
      date: "23 OCTOBRE 2026",
      title: t("Attestations signées à Adovié", "Official Authorizations Signed"),
      desc: t(
        "Délivrées par Madame SOMADON Hortense, Directrice de l'Orphelinat La Cité des Anges.",
        "Issued by Mrs. SOMADON Hortense, Director of Orphelinat La Cité des Anges."
      ),
    },
    {
      date: "22 NOVEMBRE 2026",
      title: t("Premier don officiel sur le terrain", "First Official Field Donation"),
      desc: t(
        "Remise de vivres, vêtements, fournitures scolaires et produits d'hygiène à environ 25 enfants.",
        "Delivery of food, clothing, school supplies, and hygiene kits to around 25 children."
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* ================================================================= */}
      {/* ORIGINAL SWISS EDITORIAL HERO (Monumental Typography + Hairlines) */}
      {/* ================================================================= */}
      <section className="pt-10 pb-16 sm:pt-16 lg:pt-20">
        {/* Top Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-y hairline py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
            {t("ASSOCIATION HUMANITAIRE · BÉNIN", "HUMANITARIAN ASSOCIATION · BENIN")}
          </span>
          <span>{t("PREMIER DON · 22 NOVEMBRE 2026", "FIRST DONATION · NOV 22, 2026")}</span>
          <span className="hidden sm:inline">ORPHELINAT LA CITÉ DES ANGES · ADOVIÉ</span>
        </div>

        {/* Asymmetric Editorial Headline + Vertical Manifesto */}
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Reveal y={44}>
              <h1 className="font-display text-[clamp(2.6rem,6vw,5.1rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-[#0E0E10] dark:text-white">
                {t("Agir avec le ", "Act with ")}
                <span className="text-[#E11D48]">{t("cœur", "heart")}</span>
                {t(", prouver par les faits.", ", prove with facts.")}
              </h1>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="space-y-6 border-t hairline pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              {t(
                "Brigade Cœur Solidaire est une association humanitaire jeune et transparente. Si notre premier don a accompagné les enfants d'un orphelinat, notre vocation s'étend à toutes les couches vulnérables : familles en précarité, personnes âgées, mères isolées, jeunes en difficulté et centres d'accueil.",
                "Brigade Cœur Solidaire is a young, transparent humanitarian association. While our inaugural drive supported orphanage children, our mission extends to all vulnerable communities: families in precarity, the elderly, single mothers, underprivileged youth, and care centers."
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Magnetic strength={0.2}>
                <Link
                  href="/faire-un-don"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
                >
                  <Heart className="h-3.5 w-3.5 fill-white/30" />
                  {t("Faire un don", "Donate")}
                </Link>
              </Magnetic>
              <Link
                href="/benevolat"
                className="inline-flex items-center gap-1.5 rounded-full border hairline px-5 py-3 text-xs font-semibold transition hover:border-[#0E0E10] dark:hover:border-white"
              >
                {t("Rejoindre la brigade", "Join the Brigade")}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>

        {/* 4-Column Architectural Impact Ledger (100% Authentic Metrics) */}
        <Reveal delay={0.18} className="mt-14 grid grid-cols-2 border-y hairline md:grid-cols-4">
          {[
            {
              value: `0${stats.actions}`,
              label: t("Action réalisée", "Mission Completed"),
              sub: "22 Nov. 2026 · Adovié",
            },
            {
              value: `~${stats.beneficiaries}`,
              label: t("Enfants accompagnés", "Children Supported"),
              sub: "La Cité des Anges",
            },
            {
              value: `0${stats.volunteers}`,
              label: t("Équipe & Bénévoles", "Team & Volunteers"),
              sub: t("Pôles ouverts", "Open hubs"),
            },
            {
              value: `0${stats.documentsCount}`,
              label: t("Attestations PDF", "Official PDFs"),
              sub: t("Accès libre vérifiable", "Open verification"),
            },
          ].map((item, idx) => (
            <div
              key={item.label}
              className={`py-7 ${idx % 2 === 1 ? "pl-6" : "pr-6"} ${
                idx > 0 ? "md:border-l hairline md:px-7" : "md:pr-7"
              } ${idx >= 2 ? "border-t hairline md:border-t-0" : ""}`}
            >
              <p className="font-display text-4xl font-semibold tracking-tight text-[#0E0E10] sm:text-5xl dark:text-white">
                {item.value}
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#E11D48]">
                {item.label}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-neutral-500">{item.sub}</p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* ================================================================= */}
      {/* 01 · PREMIER DON DU 22 NOVEMBRE (Editorial Magazine Spread)       */}
      {/* ================================================================= */}
      {featuredAction && (
        <section className="py-16">
          <SectionIndex index="01" label={t("PREMIER DON OFFICIEL", "FIRST OFFICIAL DONATION")} />

          <div className="mt-10 grid gap-12 lg:grid-cols-12">
            {/* Left: Oversized Date Stamp + Narrative */}
            <Reveal className="space-y-6 lg:col-span-6">
              <div className="flex items-baseline gap-4">
                <span className="font-display text-6xl font-bold leading-none text-[#E11D48] sm:text-7xl">
                  22/11
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-neutral-500">
                  2026 · {featuredAction.location}
                </span>
              </div>

              <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
                {t(featuredAction.titleFr, featuredAction.titleEn)}
              </h2>

              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                {t(featuredAction.summaryFr, featuredAction.summaryEn)}
              </p>

              <div className="rounded-2xl border hairline bg-white p-5 dark:bg-[#141417]">
                <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  {t("NATURE DES DONS REMIS", "NATURE OF DONATIONS DELIVERED")}
                </p>
                <p className="mt-2 text-sm font-medium">
                  {t(featuredAction.goodsDistributedFr, featuredAction.goodsDistributedEn)}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/actions/${featuredAction.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0E0E10] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10] dark:hover:bg-[#E11D48] dark:hover:text-white"
                >
                  {t("Lire la fiche complète", "Read full report")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/galerie"
                  className="inline-flex items-center gap-1.5 rounded-full border hairline px-5 py-3 text-xs font-semibold hover:border-[#0E0E10] dark:hover:border-white"
                >
                  {t("19 photos & 6 vidéos", "19 photos & 6 videos")}
                </Link>
              </div>
            </Reveal>

            {/* Right: Real Photo Highlights + Vertical Chronology + Official PDFs */}
            <Reveal delay={0.1} className="space-y-8 lg:col-span-6">
              <div className="grid grid-cols-2 gap-3">
                <Link href="/galerie" className="group overflow-hidden rounded-2xl border hairline">
                  <img
                    src="/media/IMG-20261122-WA0194.jpg"
                    alt={t("Équipe Brigade Cœur Solidaire lors du premier don du 22 novembre à Adovié", "Brigade Cœur Solidaire team during the Nov 22 donation in Adovié")}
                    className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </Link>
                <Link href="/galerie" className="group overflow-hidden rounded-2xl border hairline">
                  <img
                    src="/media/IMG-20261122-WA0154.jpg"
                    alt={t("Moment de partage à l'Orphelinat La Cité des Anges", "Shared moment at Orphelinat La Cité des Anges")}
                    className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </Link>
              </div>
              <div className="border-l-2 border-[#E11D48]/30 pl-6 space-y-6">
                {timeline.map((step) => (
                  <div key={step.date} className="relative">
                    <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#E11D48]" />
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E11D48]">
                      {step.date}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border hairline bg-white p-5 dark:bg-[#141417]">
                <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  {t("PIÈCES JUSTIFICATIVES OFFICIELLES (PDF)", "OFFICIAL VERIFICATION DOCUMENTS (PDF)")}
                </p>
                <div className="mt-3 divide-y hairline">
                  {OFFICIAL_DOCUMENTS.map((doc) => (
                    <a
                      key={doc.id}
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between py-3 text-xs font-medium transition hover:text-[#E11D48]"
                    >
                      <span className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-[#E11D48]" />
                        {t(doc.titleFr, doc.titleEn)}
                      </span>
                      <Download className="h-3.5 w-3.5 shrink-0 opacity-60 group-hover:opacity-100" />
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 02 · ÉQUIPE FONDATRICE & PÔLES                                    */}
      {/* ================================================================= */}
      <section className="border-t hairline py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionIndex index="02" label={t("QUI SOMMES-NOUS", "WHO WE ARE")} />
          <Link
            href="/qui-sommes-nous"
            className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E11D48] hover:underline"
          >
            {t("Histoire, pôles & charte éthique", "Story, hubs & ethics charter")} →
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]">
          <div className="flex flex-col justify-between gap-4 border-b hairline pb-5 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
                {t("VOCATION HUMANITAIRE GLOBALE", "BROAD HUMANITARIAN VOCATION")}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold sm:text-3xl">
                {t(
                  "Au-delà des orphelinats : toutes les couches vulnérables.",
                  "Beyond orphanages: every vulnerable community."
                )}
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              {t(
                "Notre action inaugurale du 22 novembre auprès d'orphelins n'est qu'un premier pas. La Brigade aspire à tendre la main à chaque personne en situation de fragilité sociale ou matérielle.",
                "Our inaugural Nov 22 mission with orphans is only the beginning. The Brigade aspires to support every group facing social or material vulnerability."
              )}
            </p>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                idx: "01",
                title: t("Orphelins & Enfants vulnérables", "Orphans & Vulnerable Children"),
                desc: t("Première mission réalisée à La Cité des Anges ; suivi continu en vivres, vêtements et scolarité.", "First mission delivered at La Cité des Anges; ongoing food, clothing, and education support."),
              },
              {
                idx: "02",
                title: t("Familles & Foyers en précarité", "Families in Precarity"),
                desc: t("Soutien alimentaire d'urgence, vêtements et biens de première nécessité pour les ménages démunis.", "Emergency food relief, clothing, and essential goods for low-income households."),
              },
              {
                idx: "03",
                title: t("Personnes âgées, Veuves & Mères isolées", "Elderly, Widows & Single Mothers"),
                desc: t("Accompagnement humain, produits d'hygiène et lutte contre l'isolement social.", "Compassionate outreach, hygiene kits, and relief from social isolation."),
              },
              {
                idx: "04",
                title: t("Jeunes, Handicap & Détresse sanitaire", "Youth, Disability & Medical Distress"),
                desc: t("Appui aux élèves défavorisés, personnes en situation de handicap et patients en difficulté.", "Support for underprivileged students, people with disabilities, and vulnerable patients."),
              },
            ].map((group) => (
              <div key={group.idx} className="rounded-xl border hairline bg-[#FAF9F6] p-4 dark:bg-[#0C0C0E]">
                <span className="font-mono text-[10px] font-bold text-[#E11D48]">{group.idx}</span>
                <h3 className="mt-2 font-display text-sm font-semibold">{group.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {group.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map((member, idx) => (
            <Reveal key={member.name} delay={idx * 0.06}>
              <div className="group flex h-full flex-col justify-between rounded-2xl border hairline bg-white p-6 transition hover:border-[#E11D48] dark:bg-[#141417]">
                <div>
                  <div className="flex items-center justify-between">
                    <TeamAvatar
                      slug={member.photoSlug}
                      name={member.name}
                      initials={member.initials}
                      size="sm"
                    />
                    <span className="font-mono text-[11px] text-neutral-400">0{idx + 1}</span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold">{member.name}</h3>
                  <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E11D48]">
                    {t(member.roleFr, member.roleEn)}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {t(member.bioFr, member.bioEn)}
                  </p>
                </div>
                <p className="mt-5 border-t hairline pt-3 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                  {t(member.poleFr, member.poleEn)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 03 · ATTESTATION OFFICIELLE, JOURNAL & MUR DES DONATEURS          */}
      {/* ================================================================= */}
      <section className="border-t hairline py-16">
        <SectionIndex index="03" label={t("RECONNAISSANCE & ACTUALITÉS", "ENDORSEMENT & NEWS")} />

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Official Excerpt from Orphelinat La Cité des Anges */}
          <Reveal className="flex flex-col justify-between rounded-3xl bg-[#FFF1F2] p-8 lg:col-span-6 dark:bg-[#E11D48]/10">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
                {t("EXTRAIT OFFICIEL SIGNÉ", "OFFICIAL SIGNED EXCERPT")}
              </p>
              <blockquote className="mt-5 font-display text-xl font-medium leading-snug text-[#0E0E10] sm:text-2xl dark:text-white">
                « {t(OFFICIAL_ENDORSEMENT.quoteFr, OFFICIAL_ENDORSEMENT.quoteEn)} »
              </blockquote>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E11D48]/20 pt-4">
              <div>
                <p className="font-display text-sm font-semibold">{OFFICIAL_ENDORSEMENT.author}</p>
                <p className="mt-0.5 font-mono text-[10px] text-neutral-600 dark:text-neutral-400">
                  {t(OFFICIAL_ENDORSEMENT.roleFr, OFFICIAL_ENDORSEMENT.roleEn)}
                </p>
              </div>
              <div className="flex gap-2">
                <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noreferrer" className="rounded-full border border-[#E11D48]/30 px-3 py-1 font-mono text-[10px] font-semibold text-[#E11D48] hover:bg-[#E11D48] hover:text-white">
                  TikTok ↗
                </a>
                <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noreferrer" className="rounded-full border border-[#E11D48]/30 px-3 py-1 font-mono text-[10px] font-semibold text-[#E11D48] hover:bg-[#E11D48] hover:text-white">
                  Facebook ↗
                </a>
              </div>
            </div>
          </Reveal>

          {/* Latest Articles + Live Donor Wall */}
          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  {t("DERNIÈRES PUBLICATIONS", "LATEST PUBLICATIONS")}
                </p>
                <Link href="/actualites" className="font-mono text-[11px] font-semibold text-[#E11D48] hover:underline">
                  {t("Journal complet", "All news")} ↗
                </Link>
              </div>
              <div className="mt-4 divide-y hairline">
                {articles.map((art) => (
                  <Link
                    key={art.slug}
                    href={`/actualites#${art.slug}`}
                    className="group block py-3.5"
                  >
                    <p className="font-mono text-[10px] uppercase text-neutral-400">
                      {new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
                        dateStyle: "medium",
                      }).format(new Date(art.publishedAt))}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold group-hover:text-[#E11D48] transition-colors">
                      {t(art.titleFr, art.titleEn)}
                    </h3>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  {t("MUR DES DONATEURS", "DONOR WALL")}
                </p>
                <Link href="/faire-un-don" className="font-mono text-[11px] font-semibold text-[#E11D48] hover:underline">
                  {t("Contribuer", "Contribute")} ↗
                </Link>
              </div>
              {donorWall.length === 0 ? (
                <p className="mt-4 text-xs leading-relaxed text-neutral-500">
                  {t(
                    "Aucun don public affiché pour le moment. Chaque donateur peut choisir librement d'inscrire son nom et son mot d'encouragement lors de sa contribution.",
                    "No public donations displayed yet. Donors may optionally add their name and encouragement when contributing."
                  )}
                </p>
              ) : (
                <div className="mt-3 divide-y hairline">
                  {donorWall.map((d) => (
                    <div key={d.id} className="flex items-center justify-between py-2.5 text-xs">
                      <span className="font-medium">{d.donorName}</span>
                      <span className="font-mono font-semibold text-[#E11D48]">
                        {d.type === "CASH" ? `${d.amount.toLocaleString("fr-FR")} F` : d.inKindCategory || "Nature"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 04 · CLOSING ARCHITECTURAL BAND                                   */}
      {/* ================================================================= */}
      <Reveal className="pt-8">
        <section className="relative overflow-hidden rounded-3xl bg-[#0E0E10] px-7 py-14 text-white sm:px-14 sm:py-16">
          <div className="absolute inset-x-0 top-0 h-1 bg-[#E11D48]" />
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E11D48]">
                04 · {t("PASSER À L'ACTION", "TAKE ACTION")}
              </p>
              <h2 className="font-display text-3xl font-semibold leading-tight sm:text-5xl">
                {t(
                  "Construisons ensemble les prochaines actions solidaires.",
                  "Let's build our next solidarity missions together."
                )}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Magnetic strength={0.2}>
                <Link
                  href="/faire-un-don"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-7 py-3.5 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
                >
                  {t("Faire un don", "Donate Now")}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Magnetic>
              <Magnetic strength={0.2}>
                <Link
                  href="/benevolat"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#0E0E10]"
                >
                  {t("Devenir bénévole", "Become a Volunteer")}
                </Link>
              </Magnetic>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
