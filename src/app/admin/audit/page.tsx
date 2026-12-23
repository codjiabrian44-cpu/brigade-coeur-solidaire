"use client";

import React, { useState } from "react";
import { Scale, ShieldCheck, Download, Search } from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";
import { DonationsLedgerPanel } from "@/components/admin/DonationsLedgerPanel";
import { ExpensesPanel } from "@/components/admin/ExpensesPanel";
import { NotesPanel } from "@/components/admin/NotesPanel";

export default function AuditorRolePage() {
  const ws = useAdminWorkspace("AUDITOR");
  const [section, setSection] = useState("reconciliation");
  const [query, setQuery] = useState("");

  const sections: WorkspaceNavItem[] = [
    { id: "reconciliation", label: "Rapprochement Financier", icon: Scale },
    { id: "logs", label: "Journal d'Audit Intégral", icon: ShieldCheck, badge: ws.data?.auditLogs.length },
    { id: "reports", label: "Rapports & Exports CSV", icon: Download },
  ];

  const filteredLogs = ws.data
    ? ws.data.auditLogs.filter((l) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          l.action.toLowerCase().includes(q) ||
          l.userEmail.toLowerCase().includes(q) ||
          l.entity.toLowerCase().includes(q) ||
          (l.details || "").toLowerCase().includes(q)
        );
      })
    : [];

  return (
    <RoleWorkspaceShell
      targetRole="AUDITOR"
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
                label: "Entrées Dons MTN/Celtiis",
                value: `${ws.data.stats.totalCashDonated.toLocaleString("fr-FR")} FCFA`,
                sub: "Lecture seule vérifiée",
              },
              {
                label: "Entrées Cotisations 500 F",
                value: `${ws.data.stats.totalWeeklyContributions.toLocaleString("fr-FR")} FCFA`,
                sub: `${ws.data.members.length} membres suivis`,
              },
              {
                label: "Sorties Approuvées",
                value: `${ws.data.stats.totalApprovedExpenses.toLocaleString("fr-FR")} FCFA`,
                sub: "Double signature contrôlée",
              },
              {
                label: "Solde Net Contrôlé",
                value: `${ws.data.stats.netBalance.toLocaleString("fr-FR")} FCFA`,
                accent: true,
                sub: "Entrées − Sorties",
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "reconciliation" && (
        <div className="space-y-6">
          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
              CONTRÔLE INDÉPENDANT · LECTURE SEULE SUR LES FLUX
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Équation de Rapprochement Comptable
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border hairline bg-[#FAF9F6] p-4 dark:bg-[#0C0C0E]">
                <p className="font-mono text-[10px] uppercase text-neutral-400">
                  Total Entrées (Dons + 500 F)
                </p>
                <p className="mt-1.5 font-display text-2xl font-semibold">
                  {(
                    ws.data.stats.totalCashDonated + ws.data.stats.totalWeeklyContributions
                  ).toLocaleString("fr-FR")}{" "}
                  FCFA
                </p>
              </div>
              <div className="rounded-xl border hairline bg-[#FAF9F6] p-4 dark:bg-[#0C0C0E]">
                <p className="font-mono text-[10px] uppercase text-neutral-400">
                  Dépenses Validées / En attente
                </p>
                <p className="mt-1.5 font-display text-2xl font-semibold">
                  {ws.data.stats.totalApprovedExpenses.toLocaleString("fr-FR")} F
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
                  {ws.data.expenses.filter((e) => e.status === "PENDING").length} en attente de co-signature
                </p>
              </div>
              <div className="rounded-xl border hairline bg-[#FAF9F6] p-4 dark:bg-[#0C0C0E]">
                <p className="font-mono text-[10px] uppercase text-neutral-400">
                  Écart / Balance Théorique
                </p>
                <p className="mt-1.5 font-display text-2xl font-semibold text-[#E11D48]">
                  {ws.data.stats.netBalance.toLocaleString("fr-FR")} FCFA
                </p>
              </div>
            </div>
          </div>

          <ExpensesPanel
            data={ws.data}
            canCreate={false}
            canApprove={false}
            onRefresh={ws.refresh}
          />

          <DonationsLedgerPanel data={ws.data} showSponsorships={false} />
        </div>
      )}

      {ws.data && section === "logs" && (
        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold">
                Journal d&apos;Audit Intégral ({filteredLogs.length})
              </h2>
              <p className="text-xs text-neutral-500">
                Toutes les mutations administratives horodatées et liées au compte auteur.
              </p>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrer par action ou email..."
                className="rounded-full border hairline bg-transparent py-1.5 pl-8 pr-4 text-xs focus:border-[#E11D48] focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4 max-h-[540px] divide-y hairline overflow-y-auto text-xs">
            {filteredLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-mono text-[11px] font-bold text-[#E11D48]">
                    {log.action}
                  </span>{" "}
                  <span className="font-mono text-[10px] text-neutral-400">· {log.entity}</span>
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

      {ws.data && section === "reports" && (
        <div className="space-y-6">
          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="font-display text-xl font-semibold">
              Centre d&apos;Exports Comptables &amp; Conformité
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Téléchargez les extractions CSV brutes pour vos vérifications trimestrielles ou votre
              rapport à l&apos;Assemblée Générale.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { type: "donations", label: "Registre complet des Dons (MTN, Celtiis, Nature)" },
                { type: "contributions", label: "Registre nominatif Cotisations 500 F / sem." },
                { type: "expenses", label: "Grand Livre des Dépenses & Validations" },
                { type: "volunteers", label: "Liste des Candidatures & Bénévoles" },
              ].map((ex) => (
                <a
                  key={ex.type}
                  href={`/api/admin/export?type=${ex.type}`}
                  className="flex items-center justify-between gap-3 rounded-xl border hairline bg-[#FAF9F6] p-4 text-xs font-semibold transition hover:border-[#E11D48] hover:text-[#E11D48] dark:bg-[#0C0C0E]"
                >
                  <span>{ex.label}</span>
                  <Download className="h-4 w-4 shrink-0" />
                </a>
              ))}
            </div>
          </div>

          <NotesPanel
            data={ws.data}
            defaultCategory="AUDIT"
            filterCategories={["AUDIT"]}
            heading="Consigner une Observation d'Audit"
            subtitle="Recommandations indépendantes, points de vigilance et certification des comptes pré-AG / post-AG."
            onRefresh={ws.refresh}
          />
        </div>
      )}
    </RoleWorkspaceShell>
  );
}
