"use client";

import React, { useState } from "react";
import { Coins, Heart, Receipt, Sliders } from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";
import { TreasurerContributionsPanel } from "@/components/admin/TreasurerPanel";
import { DonationsLedgerPanel } from "@/components/admin/DonationsLedgerPanel";
import { ExpensesPanel } from "@/components/admin/ExpensesPanel";
import { SiteSettingsEditor } from "@/components/admin/SiteSettingsEditor";

export default function TreasurerRolePage() {
  const ws = useAdminWorkspace("TREASURER");
  const [section, setSection] = useState("contributions");

  const sections: WorkspaceNavItem[] = [
    { id: "contributions", label: "Cotisations 500 F / sem.", icon: Coins, badge: ws.data?.members.length },
    { id: "donations", label: "Dépôts MTN & Celtiis", icon: Heart, badge: ws.data?.donations.length },
    { id: "expenses", label: "Saisie des Dépenses", icon: Receipt, badge: ws.data?.expenses.length },
    { id: "numbers", label: "Numéros de Dépôt Officiels", icon: Sliders },
  ];

  return (
    <RoleWorkspaceShell
      targetRole="TREASURER"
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
                label: "Cotisations 500 F encaissées",
                value: `${ws.data.stats.totalWeeklyContributions.toLocaleString("fr-FR")} FCFA`,
                accent: true,
                sub: `${ws.data.members.length} membres suivis`,
              },
              {
                label: "Dons MTN & Celtiis",
                value: `${ws.data.stats.totalCashDonated.toLocaleString("fr-FR")} FCFA`,
                sub: `${ws.data.stats.donationsCount} dons enregistrés`,
              },
              {
                label: "Dépenses approuvées",
                value: `${ws.data.stats.totalApprovedExpenses.toLocaleString("fr-FR")} FCFA`,
                sub: "Validées par double signature",
              },
              {
                label: "Solde disponible",
                value: `${ws.data.stats.netBalance.toLocaleString("fr-FR")} FCFA`,
                sub: `MTN ${ws.data.settings.mtnNumber}`,
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "contributions" && (
        <TreasurerContributionsPanel data={ws.data} onRefresh={ws.refresh} />
      )}

      {ws.data && section === "donations" && (
        <DonationsLedgerPanel data={ws.data} showSponsorships={true} />
      )}

      {ws.data && section === "expenses" && (
        <ExpensesPanel
          data={ws.data}
          canCreate={true}
          canApprove={false}
          onRefresh={ws.refresh}
        />
      )}

      {ws.data && section === "numbers" && (
        <SiteSettingsEditor
          settings={ws.data.settings}
          canEditMetrics={false}
          canEditNumbers={true}
          onSaved={ws.refresh}
        />
      )}
    </RoleWorkspaceShell>
  );
}
