"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Sliders,
  ShieldCheck,
  Terminal,
  Download,
  ArrowUpRight,
  Lock,
  KeyRound,
} from "lucide-react";
import { ROLES_CATALOG } from "@/lib/rbac";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";
import { CtoUsersPanel } from "@/components/admin/CtoUsersPanel";
import { CtoMyAccountPanel } from "@/components/admin/CtoMyAccountPanel";
import { SiteSettingsEditor } from "@/components/admin/SiteSettingsEditor";

export default function CtoRolePage() {
  const ws = useAdminWorkspace("CTO");
  const [section, setSection] = useState("roles");

  const assignedCount = ws.data
    ? ws.data.users.filter(
        (u) =>
          !u.name.toLowerCase().includes("poste à attribuer") &&
          !u.name.toLowerCase().includes("poste à pourvoir")
      ).length
    : 0;

  const sections: WorkspaceNavItem[] = [
    { id: "roles", label: "Attribution des 10 Rôles", icon: Users, badge: ws.data?.users.length },
    { id: "credentials", label: "Mon Compte & Emails", icon: KeyRound },
    { id: "settings", label: "Chiffres & MTN / Celtiis", icon: Sliders },
    { id: "architecture", label: "Matrice RBAC & Infra", icon: Terminal, badge: 10 },
    { id: "audit", label: "Sécurité & Exports", icon: ShieldCheck, badge: ws.data?.auditLogs.length },
  ];

  return (
    <RoleWorkspaceShell
      targetRole="CTO"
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
                label: "Postes attribués",
                value: `${assignedCount} / 10`,
                accent: true,
                sub: "Renommage en direct sans code",
              },
              {
                label: "Enfants accompagnés",
                value: `~${ws.data.settings.childrenSupported}`,
                sub: "Affiché sur la page d'accueil",
              },
              {
                label: "Solde net vérifié",
                value: `${ws.data.stats.netBalance.toLocaleString("fr-FR")} FCFA`,
                sub: "Dons + 500 F − Dépenses",
              },
              {
                label: "Événements d'audit",
                value: String(ws.data.auditLogs.length),
                sub: "Traçabilité complète RBAC",
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "roles" && (
        <CtoUsersPanel data={ws.data} roleHref={ws.roleHref} onRefresh={ws.refresh} />
      )}

      {ws.data && section === "credentials" && (
        <CtoMyAccountPanel data={ws.data} onRefresh={ws.refresh} />
      )}

      {ws.data && section === "settings" && (
        <SiteSettingsEditor
          settings={ws.data.settings}
          canEditMetrics={true}
          canEditNumbers={true}
          onSaved={ws.refresh}
        />
      )}

      {ws.data && section === "architecture" && (
        <div className="space-y-6">
          <div className="rounded-2xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
              ARCHITECTURE DE DÉPLOIEMENT &amp; SÉCURITÉ
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Isolation du Portail Privé &amp; Variables d&apos;Environnement
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border hairline bg-[#FAF9F6] p-4 dark:bg-[#0C0C0E]">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-neutral-500">
                  <Lock className="h-3.5 w-3.5 text-[#E11D48]" /> URL Secrète Active
                </p>
                <p className="mt-2 font-mono text-xs font-bold">/portail-bureau-bcs</p>
                <p className="mt-1 text-[11px] text-neutral-500">
                  Route /admin bloquée en 404 + X-Robots-Tag: noindex.
                </p>
              </div>
              <div className="rounded-xl border hairline bg-[#FAF9F6] p-4 dark:bg-[#0C0C0E]">
                <p className="font-mono text-[10px] uppercase text-neutral-500">
                  Sous-domaine Production
                </p>
                <p className="mt-2 font-mono text-xs font-bold">ADMIN_HOST</p>
                <p className="mt-1 text-[11px] text-neutral-500">
                  Ex. bureau.brigadecoeursolidaire.org mappe /cto, /tresorier...
                </p>
              </div>
              <div className="rounded-xl border hairline bg-[#FAF9F6] p-4 dark:bg-[#0C0C0E]">
                <p className="font-mono text-[10px] uppercase text-neutral-500">
                  Canaux Officiels Dons
                </p>
                <p className="mt-2 font-mono text-xs font-bold">
                  MTN {ws.data.settings.mtnNumber}
                </p>
                <p className="font-mono text-xs font-bold text-[#E11D48]">
                  Celtiis {ws.data.settings.celtiisNumber}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h3 className="font-display text-xl font-semibold">
              Matrice des Permissions des 10 Rôles
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                    <th className="py-2 pr-3">N°</th>
                    <th className="py-2 pr-3">Rôle &amp; Pôle</th>
                    <th className="py-2 pr-3">Permissions RBAC</th>
                    <th className="py-2">Espace</th>
                  </tr>
                </thead>
                <tbody className="divide-y hairline">
                  {ROLES_CATALOG.map((r) => (
                    <tr key={r.code}>
                      <td className="py-3 pr-3 font-mono font-bold text-[#E11D48]">{r.index}</td>
                      <td className="py-3 pr-3">
                        <p className="font-semibold">{r.titleFr}</p>
                        <p className="font-mono text-[10px] text-neutral-400">{r.code}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex flex-wrap gap-1">
                          {r.permissions.slice(0, 6).map((p) => (
                            <span
                              key={p}
                              className="rounded border hairline px-1.5 py-0.5 font-mono text-[9px] text-neutral-600 dark:text-neutral-300"
                            >
                              {p}
                            </span>
                          ))}
                          {r.permissions.length > 6 && (
                            <span className="font-mono text-[10px] text-[#E11D48]">
                              +{r.permissions.length - 6}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <Link
                          href={ws.roleHref(r.slug)}
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#E11D48] hover:underline"
                        >
                          /{r.slug} <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {ws.data && section === "audit" && (
        <div className="space-y-6">
          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="font-display text-xl font-semibold">Exports Système (CSV / Excel)</h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {[
                { type: "donations", label: "Dons MTN / Celtiis & Nature" },
                { type: "contributions", label: "Cotisations 500 F / sem." },
                { type: "expenses", label: "Dépenses & Justificatifs" },
                { type: "volunteers", label: "Candidatures Bénévoles" },
              ].map((ex) => (
                <a
                  key={ex.type}
                  href={`/api/admin/export?type=${ex.type}`}
                  className="inline-flex items-center gap-1.5 rounded-full border hairline bg-[#FAF9F6] px-4 py-2 text-xs font-semibold transition hover:border-[#E11D48] hover:text-[#E11D48] dark:bg-[#0C0C0E]"
                >
                  <Download className="h-3.5 w-3.5" /> {ex.label}
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h3 className="font-display text-xl font-semibold">
              Journal d&apos;Audit &amp; Sécurité ({ws.data.auditLogs.length})
            </h3>
            <div className="mt-4 max-h-[460px] divide-y hairline overflow-y-auto text-xs">
              {ws.data.auditLogs.map((log) => (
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
        </div>
      )}
    </RoleWorkspaceShell>
  );
}
