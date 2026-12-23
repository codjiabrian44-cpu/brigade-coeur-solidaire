"use client";

import React, { useState } from "react";
import { Users, Coins, ScrollText } from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";
import { VolunteersPanel } from "@/components/admin/VolunteersPanel";
import { NotesPanel } from "@/components/admin/NotesPanel";

export default function VolunteerManagerRolePage() {
  const ws = useAdminWorkspace("VOLUNTEER_MANAGER");
  const [section, setSection] = useState("pipeline");

  const pendingVol = ws.data
    ? ws.data.volunteers.filter((v) => v.status === "PENDING").length
    : 0;
  const activeVol = ws.data
    ? ws.data.volunteers.filter((v) => v.status === "ACTIVE" || v.status === "APPROVED").length
    : 0;

  const sections: WorkspaceNavItem[] = [
    { id: "pipeline", label: "Pipeline Candidatures", icon: Users, badge: ws.data?.volunteers.length },
    { id: "engagement", label: "Suivi 500 F (Lecture)", icon: Coins, badge: ws.data?.members.length },
    { id: "notes", label: "Notes Intégration", icon: ScrollText },
  ];

  return (
    <RoleWorkspaceShell
      targetRole="VOLUNTEER_MANAGER"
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
                label: "Candidatures en attente",
                value: String(pendingVol),
                accent: true,
                sub: "À contacter & valider",
              },
              {
                label: "Bénévoles validés / actifs",
                value: String(activeVol),
                sub: "Pipeline recrutement",
              },
              {
                label: "Membres engagés 500 F",
                value: String(ws.data.members.length),
                sub: "Registre cotisations",
              },
              {
                label: "Total cotisations (vue)",
                value: `${ws.data.stats.totalWeeklyContributions.toLocaleString("fr-FR")} FCFA`,
                sub: "Consultation lecture seule",
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "pipeline" && (
        <VolunteersPanel data={ws.data} canEdit={true} onRefresh={ws.refresh} />
      )}

      {ws.data && section === "engagement" && (
        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
            LECTURE SEULE · ASSIDUITÉ DES MEMBRES BÉNÉVOLES
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold">
            Engagement Hebdomadaire 500 FCFA ({ws.data.members.length} membres)
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            L&apos;encaissement est géré exclusivement par le Trésorier Général (séparation des
            pouvoirs). Cette vue permet de suivre la mobilisation et d&apos;accompagner les membres.
          </p>

          {ws.data.members.length === 0 ? (
            <p className="mt-5 text-xs text-neutral-500">
              Aucun membre encore inscrit au suivi hebdomadaire.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                    <th className="py-2 pr-3">Membre</th>
                    <th className="py-2 pr-3">Pôle</th>
                    <th className="py-2 pr-3">Semaines réglées</th>
                    <th className="py-2">Total contribué</th>
                  </tr>
                </thead>
                <tbody className="divide-y hairline">
                  {ws.data.members.map((m) => (
                    <tr key={m.id}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold">{m.fullName}</p>
                        <p className="font-mono text-[10px] text-neutral-500">
                          {m.phone || m.email}
                        </p>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px]">{m.pole || "Général"}</td>
                      <td className="py-3 pr-3 font-mono">{m.weeksPaid} sem.</td>
                      <td className="py-3 font-mono font-bold text-[#E11D48]">
                        {m.totalPaid.toLocaleString("fr-FR")} FCFA
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {ws.data && section === "notes" && (
        <NotesPanel
          data={ws.data}
          defaultCategory="COORDINATION"
          heading="Note d'Intégration & Mobilisation"
          subtitle="Suivi des accueils de nouveaux bénévoles, répartitions par pôle et plannings de présence."
          onRefresh={ws.refresh}
        />
      )}
    </RoleWorkspaceShell>
  );
}
