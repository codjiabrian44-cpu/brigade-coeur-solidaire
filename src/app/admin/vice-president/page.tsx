"use client";

import React, { useState } from "react";
import { Compass, FileCheck2, Users, Handshake, ScrollText } from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";
import { ExpensesPanel } from "@/components/admin/ExpensesPanel";
import { VolunteersPanel } from "@/components/admin/VolunteersPanel";
import { NotesPanel } from "@/components/admin/NotesPanel";
import { SiteSettingsEditor } from "@/components/admin/SiteSettingsEditor";

export default function VicePresidentRolePage() {
  const ws = useAdminWorkspace("VICE_PRESIDENT");
  const [section, setSection] = useState("coordination");

  const pendingExpenses = ws.data
    ? ws.data.expenses.filter((e) => e.status === "PENDING").length
    : 0;

  const sections: WorkspaceNavItem[] = [
    { id: "coordination", label: "Pilotage Trimestriel", icon: Compass },
    { id: "approvals", label: "Suppléance Dépenses", icon: FileCheck2, badge: pendingExpenses },
    { id: "volunteers", label: "Supervision Bénévoles", icon: Users, badge: ws.data?.volunteers.length },
    { id: "partners", label: "Structures & Partenaires", icon: Handshake, badge: ws.data?.partners.length },
    { id: "notes", label: "Notes de Coordination", icon: ScrollText },
  ];

  return (
    <RoleWorkspaceShell
      targetRole="VICE_PRESIDENT"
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
                label: "Cap trimestriel",
                value: "1 mission / trim.",
                accent: true,
                sub: "Toutes couches vulnérables",
              },
              {
                label: "Structures suivies",
                value: String(ws.data.partners.length),
                sub: "Orphelinats & associations alliées",
              },
              {
                label: "Articles en stock",
                value: String(ws.data.inventory.length),
                sub: "Suivi terrain & logistique",
              },
              {
                label: "Dépenses en attente",
                value: String(pendingExpenses),
                sub: "Co-signature en suppléance",
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "coordination" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
                SYNTHÈSE OPÉRATIONNELLE
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold">
                État de préparation des pôles
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                <li className="flex justify-between border-b hairline pb-2">
                  <span className="text-neutral-500">Actions publiées sur le site</span>
                  <strong className="font-mono">{ws.data.stats.actionsCount}</strong>
                </li>
                <li className="flex justify-between border-b hairline pb-2">
                  <span className="text-neutral-500">Dons en nature en attente de collecte</span>
                  <strong className="font-mono text-[#E11D48]">{ws.data.stats.inKindPendingCount}</strong>
                </li>
                <li className="flex justify-between border-b hairline pb-2">
                  <span className="text-neutral-500">Événements programmés</span>
                  <strong className="font-mono">{ws.data.stats.eventsCount}</strong>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-500">Membres inscrits aux 500 F / sem.</span>
                  <strong className="font-mono">{ws.data.stats.membersCount}</strong>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
                PROCHAINE DESCENTE SOLIDAIRE (TOUTES COUCHES VULNÉRABLES)
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold">
                Structures actives ({ws.data.partners.length})
              </h3>
              <div className="mt-4 space-y-2.5 text-xs">
                {ws.data.partners.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border hairline bg-[#FAF9F6] p-3 dark:bg-[#0C0C0E]"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{p.name}</p>
                      <span className="font-mono text-[10px] text-[#E11D48]">{p.status}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-neutral-500">{p.needs || p.location}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <SiteSettingsEditor
            settings={ws.data.settings}
            canEditMetrics={true}
            canEditNumbers={false}
            onSaved={ws.refresh}
          />
        </div>
      )}

      {ws.data && section === "approvals" && (
        <ExpensesPanel
          data={ws.data}
          canCreate={false}
          canApprove={true}
          onRefresh={ws.refresh}
        />
      )}

      {ws.data && section === "volunteers" && (
        <VolunteersPanel data={ws.data} canEdit={true} onRefresh={ws.refresh} />
      )}

      {ws.data && section === "partners" && (
        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h2 className="font-display text-xl font-semibold">
            Structures partenaires &amp; bénéficiaires ({ws.data.partners.length})
          </h2>
          <div className="mt-4 divide-y hairline text-xs">
            {ws.data.partners.map((p) => (
              <div key={p.id} className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">
                    {p.name}{" "}
                    <span className="ml-1 font-mono text-[10px] text-neutral-400">({p.type})</span>
                  </p>
                  <span className="rounded-full border hairline px-2.5 py-0.5 font-mono text-[10px] text-[#E11D48]">
                    {p.status}
                  </span>
                </div>
                <p className="mt-1 text-neutral-500">
                  {p.location || "—"} {p.contactPhone ? `· ${p.contactPhone}` : ""}
                </p>
                {p.needs && <p className="mt-1 text-neutral-600 dark:text-neutral-300">{p.needs}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {ws.data && section === "notes" && (
        <NotesPanel
          data={ws.data}
          defaultCategory="COORDINATION"
          heading="Note de Coordination Inter-Pôles"
          subtitle="Suivi des échéances, préparation des collectes trimestrielles et points de blocage."
          onRefresh={ws.refresh}
        />
      )}
    </RoleWorkspaceShell>
  );
}
