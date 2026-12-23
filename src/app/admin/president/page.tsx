"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FileCheck2,
  ScrollText,
  Sliders,
  Users,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { ROLES_CATALOG } from "@/lib/rbac";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";
import { ExpensesPanel } from "@/components/admin/ExpensesPanel";
import { NotesPanel } from "@/components/admin/NotesPanel";
import { SiteSettingsEditor } from "@/components/admin/SiteSettingsEditor";
import { CtoUsersPanel } from "@/components/admin/CtoUsersPanel";

export default function PresidentRolePage() {
  const ws = useAdminWorkspace("PRESIDENT");
  const [section, setSection] = useState("overview");

  const pendingExpenses = ws.data
    ? ws.data.expenses.filter((e) => e.status === "PENDING").length
    : 0;

  const sections: WorkspaceNavItem[] = [
    { id: "overview", label: "Pilotage Exécutif", icon: LayoutDashboard },
    { id: "approvals", label: "Double Signature Dépenses", icon: FileCheck2, badge: pendingExpenses },
    { id: "directives", label: "Directives du Bureau", icon: ScrollText, badge: ws.data?.notes.length },
    { id: "settings", label: "Chiffres & Numéros Officiels", icon: Sliders },
    { id: "team", label: "Organigramme 10 Rôles", icon: Users, badge: ws.data?.users.length },
    { id: "audit", label: "Supervision Audit", icon: ShieldCheck },
  ];

  return (
    <RoleWorkspaceShell
      targetRole="PRESIDENT"
      data={ws.data}
      loading={ws.loading}
      accessDenied={ws.accessDenied}
      canSwitchRoles={ws.canSwitchRoles}
      roleHref={ws.roleHref}
      loginHref={ws.loginHref}
      sections={sections}
      activeSection={section}
      onSelectSection={setSection}
      onLogout={ws.logout}
      kpis={
        ws.data
          ? [
              {
                label: "Enfants accompagnés",
                value: `~${ws.data.settings.childrenSupported}`,
                accent: true,
                sub: "Orphelinat La Cité des Anges",
              },
              {
                label: "Trésorerie nette",
                value: `${ws.data.stats.netBalance.toLocaleString("fr-FR")} FCFA`,
                sub: "Dons + Cotisations − Dépenses",
              },
              {
                label: "Dépenses à co-signer",
                value: String(pendingExpenses),
                sub: "Double signature Président/Trésorier",
              },
              {
                label: "Candidatures bénévoles",
                value: String(ws.data.stats.volunteersCount),
                sub: `${ws.data.stats.partnersCount} structures partenaires`,
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "overview" && (
        <div className="space-y-6">
          <div className="rounded-2xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
              VISION EXÉCUTIVE · TOUTES COUCHES VULNÉRABLES
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Accès rapide aux 10 Pôles de la Brigade
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              En tant que Président, vous pouvez ouvrir chaque pôle pour suivre l&apos;avancement des
              opérations en temps réel.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ROLES_CATALOG.filter((r) => r.code !== "PRESIDENT").map((r) => (
                <Link
                  key={r.code}
                  href={ws.roleHref(r.slug)}
                  className="group flex flex-col justify-between rounded-xl border hairline bg-[#FAF9F6] p-4 transition hover:border-[#E11D48] dark:bg-[#0C0C0E]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#E11D48]">
                      {r.index} / 10
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition group-hover:text-[#E11D48]" />
                  </div>
                  <p className="mt-2 font-display text-sm font-semibold">{r.shortLabel}</p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">{r.poleFr}</p>
                </Link>
              ))}
            </div>
          </div>

          <ExpensesPanel
            data={ws.data}
            canCreate={true}
            canApprove={true}
            onRefresh={ws.refresh}
          />
        </div>
      )}

      {ws.data && section === "approvals" && (
        <ExpensesPanel
          data={ws.data}
          canCreate={true}
          canApprove={true}
          onRefresh={ws.refresh}
        />
      )}

      {ws.data && section === "directives" && (
        <NotesPanel
          data={ws.data}
          defaultCategory="DIRECTIVE"
          heading="Publier une Directive Présidentielle"
          subtitle="Orientations stratégiques, préparation de l'Assemblée Générale Constitutive et décisions du Bureau."
          onRefresh={ws.refresh}
        />
      )}

      {ws.data && section === "settings" && (
        <SiteSettingsEditor
          settings={ws.data.settings}
          canEditMetrics={true}
          canEditNumbers={true}
          onSaved={ws.refresh}
        />
      )}

      {ws.data && section === "team" && (
        <CtoUsersPanel data={ws.data} roleHref={ws.roleHref} onRefresh={ws.refresh} />
      )}

      {ws.data && section === "audit" && (
        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h2 className="font-display text-xl font-semibold">
            Journal d&apos;activité du Bureau ({ws.data.auditLogs.length})
          </h2>
          <div className="mt-4 max-h-[480px] divide-y hairline overflow-y-auto text-xs">
            {ws.data.auditLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-mono font-bold text-[#E11D48]">{log.action}</span> ·{" "}
                  <span className="font-mono text-[10px] text-neutral-400">{log.entity}</span>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    {log.userEmail} {log.details ? `— ${log.details}` : ""}
                  </p>
                </div>
                <span className="font-mono text-[10px] text-neutral-400">
                  {new Date(log.createdAt).toLocaleString("fr-FR")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </RoleWorkspaceShell>
  );
}
