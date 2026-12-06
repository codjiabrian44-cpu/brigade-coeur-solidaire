"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Sun, Moon, ArrowUpRight, ShieldCheck, User, ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { Magnetic } from "@/components/MotionPrimitives";
import { BrandLogoMark } from "@/components/BrandLogo";

export function Navbar() {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [authMenu, setAuthMenu] = useState(false);

  const navItems = [
    { href: "/", label: t("Accueil", "Home") },
    { href: "/qui-sommes-nous", label: t("À propos", "About") },
    { href: "/actions", label: t("Actions", "Actions") },
    { href: "/parrainage", label: t("Parrainage", "Sponsor") },
    { href: "/benevolat", label: t("Bénévolat", "Volunteer") },
    { href: "/actualites", label: t("Actualités", "News") },
    { href: "/transparence", label: t("Transparence", "Transparency") },
    { href: "/contact", label: t("Contact", "Contact") },
  ];

  return (
    <header className="sticky top-0 z-50 border-b hairline bg-[#FAF9F6]/85 backdrop-blur-xl dark:bg-[#0C0C0E]/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 focus:outline-none">
          <BrandLogoMark className="h-9 w-9 shrink-0" />
          <div className="leading-none">
            <span className="block font-display text-sm font-semibold tracking-tight text-[#0E0E10] dark:text-white">
              Brigade Cœur Solidaire
            </span>
            <span className="mt-0.5 hidden font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-500 sm:block">
              ADOVIÉ · BÉNIN
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Navigation principale">
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "text-[#E11D48]"
                    : "text-neutral-600 hover:text-[#0E0E10] dark:text-neutral-300 dark:hover:text-white"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-3.5 h-[2px] bg-[#E11D48]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Direct Login Dropdown (Member & Admin) */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setAuthMenu((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border hairline px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-[#0E0E10] dark:text-neutral-200 dark:hover:border-white"
            >
              <User className="h-3.5 w-3.5 text-[#E11D48]" />
              <span>{t("Connexion", "Sign In")}</span>
              <ChevronDown className={`h-3 w-3 transition-transform ${authMenu ? "rotate-180" : ""}`} />
            </button>
            {authMenu && (
              <div
                className="absolute right-0 mt-2 w-64 rounded-2xl border hairline bg-white p-2 shadow-xl dark:bg-[#141417]"
                onMouseLeave={() => setAuthMenu(false)}
              >
                <Link
                  href="/espace-membre"
                  onClick={() => setAuthMenu(false)}
                  className="flex items-start gap-2.5 rounded-xl p-2.5 transition hover:bg-neutral-100 dark:hover:bg-white/10"
                >
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                  <div>
                    <p className="text-xs font-semibold">{t("Espace Membre / Bénévole", "Member / Volunteer Space")}</p>
                    <p className="text-[10px] text-neutral-500">
                      {t("Cotisations 500 F, badges & certificat", "500 XOF dues, badges & certificate")}
                    </p>
                  </div>
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setAuthMenu(false)}
                  className="mt-1 flex items-start gap-2.5 rounded-xl p-2.5 transition hover:bg-neutral-100 dark:hover:bg-white/10"
                >
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0E0E10] dark:text-white" />
                  <div>
                    <p className="text-xs font-semibold">{t("Espace Bureau & Admin", "Board & Admin Back-office")}</p>
                    <p className="text-[10px] text-neutral-500">
                      {t("Président, Innovation, Trésorier, Admin", "President, Innovation, Treasurer, Admin")}
                    </p>
                  </div>
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t("Changer de langue", "Switch language")}
            className="rounded-lg border hairline px-2.5 py-1.5 font-mono text-[11px] font-medium text-neutral-700 transition hover:border-[#0E0E10] dark:text-neutral-200 dark:hover:border-white"
          >
            {locale.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t("Mode sombre / clair", "Toggle dark mode")}
            className="flex h-8 w-8 items-center justify-center rounded-lg border hairline text-neutral-700 transition hover:border-[#0E0E10] dark:text-neutral-200 dark:hover:border-white"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <Magnetic strength={0.18}>
            <Link
              href="/faire-un-don"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#E11D48] px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#BE123C] sm:px-4 sm:py-2 sm:text-xs"
            >
              <span>{t("Faire un don", "Donate")}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Magnetic>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={t("Menu", "Menu")}
            className="flex h-8 w-8 items-center justify-center rounded-lg border hairline text-neutral-800 xl:hidden dark:text-neutral-100"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t hairline bg-[#FAF9F6] px-4 py-5 xl:hidden dark:bg-[#0C0C0E]">
          <div className="grid grid-cols-1 gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-neutral-900/5 dark:hover:bg-white/10"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-40" />
              </Link>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t hairline pt-4 font-mono text-[11px]">
            <Link href="/espace-membre" onClick={() => setOpen(false)} className="rounded-lg border hairline px-3 py-2 text-center">
              {t("Espace Membre", "Member Space")}
            </Link>
            <Link href="/evenements" onClick={() => setOpen(false)} className="rounded-lg border hairline px-3 py-2 text-center">
              {t("Événements", "Events")}
            </Link>
            <Link href="/partenaires" onClick={() => setOpen(false)} className="rounded-lg border hairline px-3 py-2 text-center">
              {t("Partenaires", "Partners")}
            </Link>
            <Link href="/galerie" onClick={() => setOpen(false)} className="rounded-lg border hairline px-3 py-2 text-center">
              {t("Médias", "Media")}
            </Link>
            <Link href="/faq" onClick={() => setOpen(false)} className="rounded-lg border hairline px-3 py-2 text-center">
              FAQ
            </Link>
            <Link href="/admin" onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0E0E10] px-3 py-2 text-white dark:bg-white dark:text-[#0E0E10]">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
