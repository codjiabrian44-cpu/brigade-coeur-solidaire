"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LogOut,
  ShieldAlert,
  ArrowUpRight,
  Layers,
  ChevronDown,
  Lock,
  ArrowLeft,
} from "lucide-react";
import { AdminRole, ROLES_CATALOG, getRoleDef } from "@/lib/rbac";
import type { OverviewData } from "./types";

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export interface WorkspaceKpi {
  label: string;
  value: string;
  accent?: boolean;
  sub?: string;
}

export function RoleWorkspaceShell({
  targetRole,
  data,
  loading,
  accessDenied,
  canSwitchRoles,
  roleHref,
  loginHref,
  sections,
  activeSection,
  onSelectSection,
  onLogout,
  kpis,
  children,
}: {
  targetRole: AdminRole;
  data: OverviewData | null;
  loading: boolean;
  accessDenied: boolean;
  canSwitchRoles: boolean;
  roleHref: (slug: string) => string;
  loginHref: string;
  sections: WorkspaceNavItem[];
  activeSection: string;
  onSelectSection: (id: string) => void;
  onLogout: () => void;
  kpis?: WorkspaceKpi[];
  children: React.ReactNode;
}) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const targetDef = getRoleDef(targetRole);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-7xl flex-col items-center justify-center px-4 py-24">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#E11D48] border-t-transparent" />
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-500">
          Vérification des droits · {targetDef.index}/10 {targetDef.shortLabel}
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="rounded-2xl border hairline bg-white p-8 dark:bg-[#141417]">
          <Lock className="mx-auto h-6 w-6 text-[#E11D48]" />
          <h1 className="mt-3 font-display text-2xl font-semibold">Session requise</h1>
          <p className="mt-2 text-xs text-neutral-500">
            Connectez-vous au portail privé du Bureau Exécutif pour accéder à cet espace.
          </p>
          <Link
            href={loginHref}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0E0E10] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
          >
            Aller à la connexion
          </Link>
        </div>
      </div>
    );
  }

  const userDef = getRoleDef(data.session.role);
  const isSupervisingOtherRole = userDef.code !== targetDef.code;

  if (accessDenied) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24">
        <div className="rounded-2xl border hairline bg-white p-8 dark:bg-[#141417]">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#E11D48]">
            <ShieldAlert className="h-4 w-4" />
            ACCÈS RESTREINT · RBAC 403
          </div>
          <h1 className="mt-3 font-display text-2xl font-semibold">
            Espace réservé : {targetDef.titleFr}
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Votre compte (<strong>{data.session.name}</strong> — {userDef.titleFr}) ne dispose pas des droits
            nécessaires pour ouvrir cet espace. Chaque pôle dispose de sa propre interface dédiée.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={roleHref(userDef.slug)}
              className="inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Revenir à mon espace ({userDef.shortLabel})
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-full border hairline px-5 py-2.5 text-xs font-semibold transition hover:border-[#0E0E10] dark:hover:border-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip border-t hairline bg-[#FAF9F6] dark:bg-[#0C0C0E]">
      {/* Architectural Top Executive Strip */}
      <div className="border-b hairline bg-white/80 backdrop-blur-md dark:bg-[#141417]/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center rounded-md border hairline bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#E11D48] dark:bg-[#0C0C0E]">
              {targetDef.index} / 10
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
              {targetDef.poleFr}
            </span>
            {isSupervisingOtherRole && (
              <span className="hidden items-center gap-1.5 rounded-full bg-[#0E0E10] px-2.5 py-0.5 font-mono text-[10px] text-white sm:inline-flex dark:bg-white dark:text-[#0E0E10]">
                Supervision {userDef.shortLabel}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canSwitchRoles && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSwitcherOpen((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-full border hairline bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-semibold transition hover:border-[#E11D48] dark:bg-[#0C0C0E]"
                >
                  <Layers className="h-3.5 w-3.5 text-[#E11D48]" />
                  <span>10 Espaces</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${switcherOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {switcherOpen && (
                  <div className="absolute left-0 z-40 mt-2 w-72 rounded-2xl border hairline bg-white p-2 shadow-xl sm:left-auto sm:right-0 dark:bg-[#141417]">
                    <p className="px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                      Basculer vers un espace rôle
                    </p>
                    <div className="max-h-80 space-y-0.5 overflow-y-auto">
                      {ROLES_CATALOG.map((r) => {
                        const isCurrent = r.code === targetDef.code;
                        return (
                          <Link
                            key={r.code}
                            href={roleHref(r.slug)}
                            onClick={() => setSwitcherOpen(false)}
                            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition ${
                              isCurrent
                                ? "bg-[#0E0E10] font-semibold text-white dark:bg-white dark:text-[#0E0E10]"
                                : "hover:bg-[#FAF9F6] dark:hover:bg-white/5"
                            }`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <span
                                className={`font-mono text-[10px] ${
                                  isCurrent ? "text-[#E11D48]" : "text-neutral-400"
                                }`}
                              >
                                {r.index}
                              </span>
                              <span className="truncate">{r.shortLabel}</span>
                            </span>
                            <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="hidden items-center gap-2 border-l hairline pl-3 text-right md:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <div>
                <p className="text-xs font-semibold leading-none">{data.session.name}</p>
                <p className="mt-0.5 font-mono text-[10px] text-neutral-500">{userDef.shortLabel}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full border hairline px-3.5 py-1.5 text-xs font-semibold transition hover:border-[#E11D48] hover:text-[#E11D48]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Workspace Header */}
      <div className="border-b hairline bg-white dark:bg-[#141417]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E11D48]">
                ESPACE DÉDIÉ N° {targetDef.index} · {targetDef.poleFr}
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {targetDef.titleFr}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                {targetDef.summaryFr}
              </p>
            </div>
            {isSupervisingOtherRole && (
              <Link
                href={roleHref(userDef.slug)}
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border hairline px-4 py-2 text-xs font-semibold transition hover:border-[#E11D48] hover:text-[#E11D48] lg:self-end"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Retour console {userDef.shortLabel}
              </Link>
            )}
          </div>

          {/* Crisp Hairline KPI Ribbon */}
          {kpis && kpis.length > 0 && (
            <div
              className={`mt-8 grid divide-y hairline rounded-2xl border hairline bg-[#FAF9F6] sm:divide-x sm:divide-y-0 dark:bg-[#0C0C0E] ${
                kpis.length === 3
                  ? "sm:grid-cols-3"
                  : kpis.length === 2
                    ? "sm:grid-cols-2"
                    : "sm:grid-cols-2 lg:grid-cols-4"
              }`}
            >
              {kpis.map((kpi) => (
                <div key={kpi.label} className="p-4 sm:p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    {kpi.label}
                  </p>
                  <p
                    className={`mt-2 font-display text-2xl font-semibold tracking-normal tabular-nums sm:text-3xl ${
                      kpi.accent ? "text-[#E11D48]" : ""
                    }`}
                  >
                    {kpi.value}
                  </p>
                  {kpi.sub && (
                    <p className="mt-1 font-mono text-[10px] text-neutral-400">{kpi.sub}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main 2-Column Editorial Workspace */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Mobile Section Switcher */}
        <div className="mb-6 flex flex-wrap gap-2 lg:hidden">
          {sections.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(sec.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-[#0E0E10] bg-[#0E0E10] text-white dark:border-white dark:bg-white dark:text-[#0E0E10]"
                    : "hairline bg-white text-neutral-700 dark:bg-[#141417] dark:text-neutral-300"
                }`}
              >
                <sec.icon className="h-3.5 w-3.5 shrink-0" />
                <span>{sec.label}</span>
                {sec.badge !== undefined && (
                  <span className="font-mono text-[10px] opacity-75">({sec.badge})</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Architectural Rail */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-2xl border hairline bg-white p-3 dark:bg-[#141417]">
                <p className="px-3 pb-2 pt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                  Modules du poste
                </p>
                <nav className="space-y-1" aria-label="Navigation du rôle">
                  {sections.map((sec) => {
                    const active = activeSection === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => onSelectSection(sec.id)}
                        className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                          active
                            ? "bg-[#0E0E10] text-white dark:bg-white dark:text-[#0E0E10]"
                            : "text-neutral-700 hover:bg-[#FAF9F6] dark:text-neutral-300 dark:hover:bg-white/5"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <sec.icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? "text-[#E11D48]" : "text-neutral-400 group-hover:text-[#E11D48]"
                            }`}
                          />
                          <span className="truncate">{sec.label}</span>
                        </span>
                        {sec.badge !== undefined && (
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                              active
                                ? "bg-white/15 text-white dark:bg-black/15 dark:text-[#0E0E10]"
                                : "bg-neutral-100 text-neutral-600 dark:bg-white/10 dark:text-neutral-400"
                            }`}
                          >
                            {sec.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Compact 10-Role Directory for CTO & President */}
              {canSwitchRoles && (
                <div className="rounded-2xl border hairline bg-white p-4 dark:bg-[#141417]">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                    Index des 10 rôles
                  </p>
                  <div className="mt-3 space-y-1">
                    {ROLES_CATALOG.map((r) => {
                      const active = r.code === targetDef.code;
                      return (
                        <Link
                          key={r.code}
                          href={roleHref(r.slug)}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] transition ${
                            active
                              ? "border-l-2 border-[#E11D48] bg-[#FAF9F6] font-semibold text-[#0E0E10] dark:bg-white/5 dark:text-white"
                              : "text-neutral-500 hover:text-[#0E0E10] dark:hover:text-white"
                          }`}
                        >
                          <span className="truncate">
                            <span className="mr-2 font-mono text-[10px] text-neutral-400">
                              {r.index}
                            </span>
                            {r.shortLabel}
                          </span>
                          <ArrowUpRight className="h-3 w-3 shrink-0 opacity-50" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Focused Canvas */}
          <section className="min-w-0 space-y-6 lg:col-span-9">{children}</section>
        </div>
      </div>
    </div>
  );
}
