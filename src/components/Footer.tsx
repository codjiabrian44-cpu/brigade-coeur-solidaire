"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SOCIAL_LINKS } from "@/lib/site-data";

export function Footer() {
  const { locale, t } = useI18n();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, locale }),
    });
    if (res.ok) {
      setDone(true);
      setEmail("");
    }
  };

  return (
    <footer className="mt-24 border-t hairline bg-white dark:bg-[#101012]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E11D48] font-display text-xs font-bold text-white">
                BC
              </span>
              <span className="font-display text-base font-semibold tracking-tight">
                Brigade Cœur Solidaire
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {t(
                "Association humanitaire naissante basée au Bénin. Premier don officiel réalisé le 22 novembre 2026 à l'Orphelinat La Cité des Anges (Adovié) pour environ 25 enfants.",
                "Nascent humanitarian association based in Benin. Inaugural donation delivered Nov 22, 2026 at La Cité des Anges Orphanage (Adovié) for around 25 children."
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 font-mono text-[11px] font-semibold uppercase tracking-wider">
              <a
                href={SOCIAL_LINKS.tiktok}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border hairline px-3.5 py-1.5 transition hover:border-[#E11D48] hover:text-[#E11D48]"
              >
                TikTok <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border hairline px-3.5 py-1.5 transition hover:border-[#E11D48] hover:text-[#E11D48]"
              >
                Facebook <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
                {t("Navigation", "Navigation")}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-300">
                <li><Link href="/qui-sommes-nous" className="hover:text-[#E11D48]">{t("Qui sommes-nous", "About Us")}</Link></li>
                <li><Link href="/actions" className="hover:text-[#E11D48]">{t("Nos actions", "Our Actions")}</Link></li>
                <li><Link href="/partenaires" className="hover:text-[#E11D48]">{t("Partenaires", "Partners")}</Link></li>
                <li><Link href="/transparence" className="hover:text-[#E11D48]">{t("Transparence", "Transparency")}</Link></li>
                <li><Link href="/galerie" className="hover:text-[#E11D48]">{t("Médias & Presse", "Media & Press")}</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
                {t("Agir", "Act")}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-300">
                <li><Link href="/faire-un-don" className="hover:text-[#E11D48]">{t("Faire un don", "Donate")}</Link></li>
                <li><Link href="/parrainage" className="hover:text-[#E11D48]">{t("Parrainage", "Sponsorship")}</Link></li>
                <li><Link href="/benevolat" className="hover:text-[#E11D48]">{t("Bénévolat", "Volunteer")}</Link></li>
                <li><Link href="/espace-membre" className="hover:text-[#E11D48]">{t("Espace Membre", "Member Space")}</Link></li>
                <li><Link href="/evenements" className="hover:text-[#E11D48]">{t("Événements", "Events")}</Link></li>
                <li><Link href="/faq" className="hover:text-[#E11D48]">FAQ</Link></li>
                <li><Link href="/admin" className="inline-flex items-center gap-1 font-medium text-[#0E0E10] dark:text-white">Back-office <ArrowUpRight className="h-3 w-3" /></Link></li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
              {t("Lettre d'information", "Newsletter")}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              {t(
                "Soyez informé(e) de nos prochaines collectes et bilans officiels.",
                "Get notified about upcoming drives and official reports."
              )}
            </p>
            <form onSubmit={subscribe} className="mt-4 flex items-center border-b border-neutral-900/25 pb-2 dark:border-white/25">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@domaine.com"
                className="w-full bg-transparent text-xs focus:outline-none"
              />
              <button
                type="submit"
                aria-label={t("S'inscrire", "Subscribe")}
                className="ml-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E11D48] hover:underline"
              >
                {done ? <Check className="h-4 w-4" /> : "OK →"}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t hairline pt-6 font-mono text-[11px] text-neutral-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} BRIGADE CŒUR SOLIDAIRE · BÉNIN</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/mentions-legales" className="hover:text-[#E11D48]">{t("Mentions légales", "Legal")}</Link>
            <Link href="/politique-confidentialite" className="hover:text-[#E11D48]">{t("Confidentialité", "Privacy")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
