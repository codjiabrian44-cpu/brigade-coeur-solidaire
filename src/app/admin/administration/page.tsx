"use client";

import React, { useState } from "react";
import { FileText, Sliders, Scale, ScrollText, Download } from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";
import { ActionsCmsPanel } from "@/components/admin/AdministrationPanel";
import { SiteSettingsEditor } from "@/components/admin/SiteSettingsEditor";
import { NotesPanel } from "@/components/admin/NotesPanel";

const LEGAL_FILES = [
  {
    title: "Projet de Statuts (pré-AG Constitutive)",
    file: "/documents/statuts_brigade_coeur_solidaire.pdf",
    tag: "À voter en AG",
  },
  {
    title: "Modèle de PV Constitutif & Bureau (pré-AG)",
    file: "/documents/pv_bureau_executif_brigade_coeur_solidaire.pdf",
    tag: "Modèle vierge",
  },
  {
    title: "Projet de Règlement Intérieur (pré-AG)",
    file: "/documents/reglement_interieur_brigade_coeur_solidaire.pdf",
    tag: "10 rôles & 500 F",
  },
  {
    title: "Attestation Orphelinat La Cité des Anges",
    file: "/documents/attestation_orphelinat_22_nov_2026.pdf",
    tag: "Signé 22 Nov",
  },
];

export default function AdministrationRolePage() {
  const ws = useAdminWorkspace("ADMINISTRATION");
  const [section, setSection] = useState("actions");

  const sections: WorkspaceNavItem[] = [
    { id: "actions", label: "Actions Communautaires", icon: FileText, badge: ws.data?.actions.length },
    { id: "metrics", label: "Chiffres Publics (Enfants)", icon: Sliders },
    { id: "ag-juridique", label: "Dossier Pré-AG & Préfecture", icon: Scale },
    { id: "minutes", label: "Comptes-Rendus", icon: ScrollText },
  ];

  return (
    <RoleWorkspaceShell
      targetRole="ADMINISTRATION"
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
                label: "Actions publiées",
                value: String(ws.data.actions.length),
                accent: true,
                sub: "Visibles sur /nos-actions",
              },
              {
                label: "Enfants accompagnés",
                value: `~${ws.data.settings.childrenSupported}`,
                sub: "Modifiable en direct",
              },
              {
                label: "Statut juridique",
                value: "Pré-AG",
                sub: "Aucune AG tenue à ce jour",
              },
              {
                label: "Documents PDF officiels",
                value: String(ws.data.settings.officialDocsCount),
                sub: "Statuts, PV, RI, Attestations",
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "actions" && (
        <ActionsCmsPanel data={ws.data} onRefresh={ws.refresh} />
      )}

      {ws.data && section === "metrics" && (
        <SiteSettingsEditor
          settings={ws.data.settings}
          canEditMetrics={true}
          canEditNumbers={false}
          onSaved={ws.refresh}
        />
      )}

      {ws.data && section === "ag-juridique" && (
        <div className="space-y-6">
          <div className="rounded-2xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
              RÉGULARISATION LOI DU 1ER JUILLET 1901 — BÉNIN
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Dossier Préparatoire d&apos;Assemblée Générale Constitutive
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Aucune Assemblée Générale Constitutive n&apos;a encore été tenue. Ces documents sont
              prêts à être complétés et adoptés le jour de l&apos;AG avant dépôt à la Préfecture de
              l&apos;Atlantique (Allada) et au Journal Officiel.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {LEGAL_FILES.map((doc) => (
                <a
                  key={doc.file}
                  href={doc.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-xl border hairline bg-[#FAF9F6] p-4 transition hover:border-[#E11D48] dark:bg-[#0C0C0E]"
                >
                  <div>
                    <p className="text-xs font-semibold">{doc.title}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#E11D48]">{doc.tag}</p>
                  </div>
                  <Download className="h-4 w-4 shrink-0 text-neutral-500" />
                </a>
              ))}
            </div>

            <div className="mt-6 rounded-xl border hairline bg-[#FAF9F6] p-4 text-xs dark:bg-[#0C0C0E]">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                PIÈCES À RÉUNIR POUR LE DÉPÔT EN PRÉFECTURE
              </p>
              <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                <li>1. Tenir l&apos;AG Constitutive et faire signer la liste de présence</li>
                <li>2. Faire signer Statuts + Règlement Intérieur + PV (en 3 exemplaires)</li>
                <li>3. Réunir les CIP / CNI + casiers judiciaires du Président, SG et Trésorier</li>
                <li>4. Dresser le plan de localisation du siège social à Abomey-Calavi</li>
                <li>5. S&apos;acquitter de la quittance au Trésor Public (Publication JO)</li>
                <li>6. Obtenir le Récépissé définitif puis l&apos;IFU (DGI) et compte bancaire</li>
              </ul>
            </div>
          </div>

          <NotesPanel
            data={ws.data}
            defaultCategory="JURIDIQUE_AG"
            filterCategories={["JURIDIQUE_AG"]}
            heading="Suivi des démarches AG & Préfecture"
            subtitle="Consignez ici la date prévue de l'AG, les pièces réunies et les contacts administratifs."
            onRefresh={ws.refresh}
          />
        </div>
      )}

      {ws.data && section === "minutes" && (
        <NotesPanel
          data={ws.data}
          defaultCategory="COMPTE_RENDU"
          filterCategories={["COMPTE_RENDU", "DIRECTIVE", "COORDINATION"]}
          heading="Rédiger un Compte-Rendu de Réunion"
          subtitle="Procès-verbaux de réunions internes du Bureau Exécutif."
          onRefresh={ws.refresh}
        />
      )}
    </RoleWorkspaceShell>
  );
}
