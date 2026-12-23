"use client";

import React, { useState } from "react";
import { Handshake, HeartHandshake, ScrollText, Plus, Trash2 } from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";
import { NotesPanel } from "@/components/admin/NotesPanel";

export default function PartnershipsRolePage() {
  const ws = useAdminWorkspace("PARTNERSHIPS");
  const [section, setSection] = useState("crm");
  const [form, setForm] = useState({
    name: "",
    type: "ORPHELINAT",
    contactName: "",
    contactPhone: "",
    location: "",
    status: "PROSPECT",
    needs: "",
  });

  const sections: WorkspaceNavItem[] = [
    { id: "crm", label: "CRM Orphelinats & Sponsors", icon: Handshake, badge: ws.data?.partners.length },
    { id: "sponsorships", label: "Parrainages Mensuels", icon: HeartHandshake, badge: ws.data?.sponsorships.length },
    { id: "notes", label: "Notes & Prospections", icon: ScrollText },
  ];

  const createPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/partners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({
        name: "",
        type: "ORPHELINAT",
        contactName: "",
        contactPhone: "",
        location: "",
        status: "PROSPECT",
        needs: "",
      });
      await ws.refresh();
    }
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/partners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await ws.refresh();
  };

  const removePartner = async (id: string) => {
    await fetch(`/api/partners?id=${id}`, { method: "DELETE" });
    await ws.refresh();
  };

  const monthlyTotal = ws.data
    ? ws.data.sponsorships.reduce((s, p) => s + p.monthlyAmount, 0)
    : 0;

  return (
    <RoleWorkspaceShell
      targetRole="PARTNERSHIPS"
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
                label: "Structures répertoriées",
                value: String(ws.data.partners.length),
                accent: true,
                sub: "Orphelinats, associations, sponsors",
              },
              {
                label: "Partenaires actifs",
                value: String(ws.data.partners.filter((p) => p.status === "ACTIF").length),
                sub: "Collaborations vérifiées",
              },
              {
                label: "Parrainages actifs",
                value: String(ws.data.sponsorships.length),
                sub: "Engagements récurrents",
              },
              {
                label: "Engagement mensuel",
                value: `${monthlyTotal.toLocaleString("fr-FR")} FCFA`,
                sub: "Parrainages enregistrés",
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "crm" && (
        <div className="space-y-6">
          <form
            onSubmit={createPartner}
            className="space-y-4 rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]"
          >
            <h2 className="flex items-center gap-1.5 font-display text-xl font-semibold">
              <Plus className="h-4 w-4 text-[#E11D48]" /> Ajouter une structure partenaire ou un sponsor
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                required
                placeholder="Nom de la structure *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
              />
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="rounded-xl border hairline bg-white px-3.5 py-2.5 text-xs dark:bg-[#0C0C0E]"
              >
                <option value="ORPHELINAT">Orphelinat / Centre d&apos;enfants</option>
                <option value="CENTRE_SOCIAL">Centre social / Familles &amp; Personnes vulnérables</option>
                <option value="ASSOCIATION">Association alliée</option>
                <option value="SPONSOR">Entreprise / Sponsor / Mécène</option>
                <option value="INSTITUTION">Institution / Collectivité</option>
              </select>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="rounded-xl border hairline bg-white px-3.5 py-2.5 text-xs dark:bg-[#0C0C0E]"
              >
                <option value="PROSPECT">En prospection</option>
                <option value="ACTIF">Partenaire actif</option>
                <option value="ARCHIVE">Archivé</option>
              </select>
              <input
                placeholder="Nom du référent"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
              />
              <input
                placeholder="Téléphone"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 font-mono text-xs"
              />
              <input
                placeholder="Localisation (ex. Abomey-Calavi)"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
              />
            </div>
            <input
              placeholder="Besoins identifiés / Nature du partenariat"
              value={form.needs}
              onChange={(e) => setForm({ ...form, needs: e.target.value })}
              className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
            />
            <button
              type="submit"
              className="rounded-full bg-[#0E0E10] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
            >
              Enregistrer dans le CRM
            </button>
          </form>

          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h3 className="font-display text-xl font-semibold">
              Annuaire Partenaires ({ws.data.partners.length})
            </h3>
            <div className="mt-4 divide-y hairline text-xs">
              {ws.data.partners.map((p) => (
                <div key={p.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                  <div className="max-w-xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{p.name}</span>
                      <span className="rounded border hairline px-2 py-0.5 font-mono text-[10px] text-[#E11D48]">
                        {p.type}
                      </span>
                    </div>
                    <p className="mt-1 text-neutral-500">
                      {p.location || "—"} {p.contactName ? `· Réf. ${p.contactName}` : ""}{" "}
                      {p.contactPhone ? `(${p.contactPhone})` : ""}
                    </p>
                    {p.needs && (
                      <p className="mt-1 text-neutral-600 dark:text-neutral-300">{p.needs}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={p.status}
                      onChange={(e) => updateStatus(p.id, e.target.value)}
                      className="rounded-lg border hairline bg-white px-2.5 py-1.5 text-xs dark:bg-[#0C0C0E]"
                    >
                      <option value="PROSPECT">Prospect</option>
                      <option value="ACTIF">Actif</option>
                      <option value="ARCHIVE">Archivé</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removePartner(p.id)}
                      className="rounded-lg border hairline p-1.5 text-red-500 hover:border-red-500"
                      title="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {ws.data && section === "sponsorships" && (
        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h2 className="font-display text-xl font-semibold">
            Engagements de Parrainage ({ws.data.sponsorships.length})
          </h2>
          {ws.data.sponsorships.length === 0 ? (
            <p className="mt-4 text-xs text-neutral-500">Aucun parrainage enregistré pour le moment.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                    <th className="py-2 pr-3">Référence</th>
                    <th className="py-2 pr-3">Parrain</th>
                    <th className="py-2 pr-3">Programme</th>
                    <th className="py-2 pr-3">Montant / mois</th>
                    <th className="py-2">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y hairline">
                  {ws.data.sponsorships.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 pr-3 font-mono font-bold text-[#E11D48]">{s.reference}</td>
                      <td className="py-3 pr-3">
                        <p className="font-semibold">{s.sponsorName}</p>
                        <p className="font-mono text-[10px] text-neutral-500">{s.sponsorEmail}</p>
                      </td>
                      <td className="py-3 pr-3">{s.program}</td>
                      <td className="py-3 pr-3 font-mono font-bold">
                        {s.monthlyAmount.toLocaleString("fr-FR")} F
                      </td>
                      <td className="py-3 font-mono text-[10px]">{s.status}</td>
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
          defaultCategory="PARTENARIAT"
          filterCategories={["PARTENARIAT"]}
          heading="Note de Prospection ou Partenariat"
          subtitle="Suivi des visites d'orphelinats, attestations d'autorisation et demandes de mécénat."
          onRefresh={ws.refresh}
        />
      )}
    </RoleWorkspaceShell>
  );
}
