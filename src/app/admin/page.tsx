"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Lock,
  LayoutDashboard,
  Sliders,
  Coins,
  Heart,
  FileText,
  Package,
  Users,
  MessageSquare,
  ShieldCheck,
  Download,
  Plus,
  Trash2,
} from "lucide-react";
import type { OverviewData } from "@/components/admin/types";
import { AdminShell, NavSection } from "@/components/admin/AdminShell";
import { SiteSettingsEditor } from "@/components/admin/SiteSettingsEditor";
import { TreasurerContributionsPanel } from "@/components/admin/TreasurerPanel";
import { ActionsCmsPanel, InKindPickupsPanel } from "@/components/admin/AdministrationPanel";

export default function AdminPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState("home");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [newArticle, setNewArticle] = useState({ titleFr: "", excerptFr: "", contentFr: "", category: "VIE_ASSOCIATIVE" });
  const [newEvent, setNewEvent] = useState({ titleFr: "", descriptionFr: "", location: "Abomey-Calavi", date: "2027-01-15" });

  const fetchOverview = useCallback(async (resetSection = false) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        const json: OverviewData = await res.json();
        setData(json);
        if (resetSection) {
          const r = json.session.role;
          if (r === "TREASURER" || r === "FINANCE") setSection("contributions");
          else if (r === "ADMINISTRATION") setSection("actions");
          else if (r === "COMMUNICATION") setSection("editorial");
          else setSection("home");
        }
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview(true);
  }, [fetchOverview]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      setLoginError(err.error || "Identifiants invalides.");
    } else {
      await fetchOverview(true);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
  };

  const updateVolunteerStatus = async (id: string, status: string) => {
    await fetch("/api/volunteers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await fetchOverview(false);
  };

  const createArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newArticle),
    });
    if (res.ok) {
      setNewArticle({ titleFr: "", excerptFr: "", contentFr: "", category: "VIE_ASSOCIATIVE" });
      await fetchOverview(false);
    }
  };

  const createEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEvent),
    });
    if (res.ok) {
      setNewEvent({ titleFr: "", descriptionFr: "", location: "Abomey-Calavi", date: "2027-01-15" });
      await fetchOverview(false);
    }
  };

  const deleteItem = async (endpoint: string, id: string) => {
    await fetch(`${endpoint}?id=${id}`, { method: "DELETE" });
    await fetchOverview(false);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center font-mono text-xs text-neutral-500">
        Chargement du portail privé...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border hairline bg-white p-8 dark:bg-[#141417]">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#E11D48]" />
            <h1 className="font-display text-2xl font-semibold">Portail Bureau Dirigeant</h1>
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Accès strictement réservé aux membres du Bureau Exécutif. Chaque rôle dispose de son propre espace.
          </p>

          <form onSubmit={login} className="mt-6 space-y-4">
            <div>
              <label className="font-mono text-[10px] uppercase text-neutral-500">Email</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm" />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase text-neutral-500">Mot de passe</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm" />
            </div>
            {loginError && <p className="text-xs font-semibold text-[#E11D48]">{loginError}</p>}
            <button type="submit" className="w-full rounded-full bg-[#E11D48] py-3 text-xs font-semibold text-white hover:bg-[#BE123C]">
              Accéder à mon espace
            </button>
          </form>

          {process.env.NODE_ENV !== "production" && (
            <div className="mt-6 rounded-2xl border hairline bg-[#FAF9F6] p-4 text-[11px] text-neutral-600 dark:bg-[#0C0C0E] dark:text-neutral-300">
              <p className="font-mono text-[10px] font-bold uppercase text-[#E11D48]">
                Comptes locaux par rôle (mdp : Solidarite2026!) :
              </p>
              <ul className="mt-2 space-y-1">
                <li>• president@brigadecoeursolidaire.org — <strong>Président (AFFO Abdul-Shafik)</strong></li>
                <li>• innovation@brigadecoeursolidaire.org — <strong>Innovation (Brian CODJIA)</strong></li>
                <li>• tresorier@brigadecoeursolidaire.org — <strong>Trésorier (500 F / Dons)</strong></li>
                <li>• administration@brigadecoeursolidaire.org — <strong>Administration (Actions / Nature)</strong></li>
                <li>• communication@brigadecoeursolidaire.org — <strong>Communication (AWUTEY Chadia)</strong></li>
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  const role = data.session.role;

  // Build DISTINCT sidebar & workspace per role
  const roleConfig: Record<string, { label: string; title: string; sections: NavSection[] }> = {
    PRESIDENT: {
      label: "PRÉSIDENCE",
      title: "Bureau Présidentiel",
      sections: [
        { id: "home", label: "Pilotage Exécutif", icon: LayoutDashboard },
        { id: "settings", label: "Chiffres & Numéros Mobile", icon: Sliders },
        { id: "contributions", label: "Cotisations 500 F / sem.", icon: Coins, badge: data.members.length },
        { id: "donations", label: "Dons & Parrainages", icon: Heart, badge: data.donations.length },
        { id: "actions", label: "Actions Communautaires", icon: FileText, badge: data.actions.length },
        { id: "volunteers", label: "Bénévoles", icon: Users, badge: data.volunteers.length },
        { id: "security", label: "RBAC & Journal d'Audit", icon: ShieldCheck },
      ],
    },
    INNOVATION: {
      label: "PÔLE INNOVATION",
      title: "Console Technique & Système",
      sections: [
        { id: "home", label: "État de la Plateforme", icon: LayoutDashboard },
        { id: "settings", label: "Chiffres & Numéros Mobile", icon: Sliders },
        { id: "security", label: "Comptes RBAC & Audit", icon: ShieldCheck },
        { id: "actions", label: "Actions Communautaires", icon: FileText },
        { id: "contributions", label: "Cotisations 500 F", icon: Coins },
        { id: "donations", label: "Dons & Exports", icon: Heart },
      ],
    },
    TREASURER: {
      label: "TRÉSORERIE",
      title: "Espace Trésorier",
      sections: [
        { id: "contributions", label: "Cotisations 500 F / sem.", icon: Coins, badge: data.members.length },
        { id: "donations", label: "Dépôts MTN / Moov / Celtiis", icon: Heart, badge: data.donations.length },
        { id: "settings", label: "Numéros de dépôt officiels", icon: Sliders },
      ],
    },
    FINANCE: {
      label: "FINANCES",
      title: "Espace Finances",
      sections: [
        { id: "contributions", label: "Cotisations 500 F / sem.", icon: Coins, badge: data.members.length },
        { id: "donations", label: "Dépôts MTN / Moov / Celtiis", icon: Heart, badge: data.donations.length },
        { id: "settings", label: "Numéros de dépôt officiels", icon: Sliders },
      ],
    },
    ADMINISTRATION: {
      label: "PÔLE ADMINISTRATION",
      title: "Espace Administration",
      sections: [
        { id: "actions", label: "Actions Communautaires", icon: FileText, badge: data.actions.length },
        { id: "settings", label: "Chiffres Officiels (Enfants)", icon: Sliders },
        { id: "pickups", label: "Collecte Dons en Nature", icon: Package },
        { id: "volunteers", label: "Candidatures Bénévoles", icon: Users, badge: data.volunteers.length },
        { id: "editorial", label: "Actualités & Événements", icon: MessageSquare },
      ],
    },
    COMMUNICATION: {
      label: "PÔLE COMMUNICATION",
      title: "Espace Communication",
      sections: [
        { id: "editorial", label: "Articles & Événements", icon: FileText },
        { id: "messages", label: "Messages & Commentaires", icon: MessageSquare },
      ],
    },
  };

  const currentRoleCfg = roleConfig[role] || roleConfig.ADMINISTRATION;

  return (
    <AdminShell
      roleLabel={currentRoleCfg.label}
      workspaceTitle={currentRoleCfg.title}
      userName={data.session.name}
      userEmail={data.session.email}
      sections={currentRoleCfg.sections}
      activeSection={section}
      onSelectSection={setSection}
      onLogout={logout}
    >
      {/* EXECUTIVE / SYSTEM HOME */}
      {section === "home" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Enfants accompagnés (live)", value: `~${data.settings.childrenSupported}` },
              { label: "Cotisations 500 F encaissées", value: `${data.stats.totalWeeklyContributions.toLocaleString("fr-FR")} F` },
              { label: "Dons Mobile Money", value: `${data.stats.totalCashDonated.toLocaleString("fr-FR")} F` },
              { label: "Actions publiées", value: String(data.stats.actionsCount) },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border hairline bg-white p-5 dark:bg-[#141417]">
                <p className="font-mono text-[10px] uppercase text-neutral-400">{k.label}</p>
                <p className="mt-2 font-display text-3xl font-semibold text-[#E11D48]">{k.value}</p>
              </div>
            ))}
          </div>
          <SiteSettingsEditor
            settings={data.settings}
            canEditMetrics={true}
            canEditNumbers={true}
            onSaved={() => fetchOverview(false)}
          />
        </div>
      )}

      {/* SETTINGS (Role-scoped fields!) */}
      {section === "settings" && (
        <SiteSettingsEditor
          settings={data.settings}
          canEditMetrics={["PRESIDENT", "INNOVATION", "ADMINISTRATION"].includes(role)}
          canEditNumbers={["PRESIDENT", "INNOVATION", "TREASURER", "FINANCE"].includes(role)}
          onSaved={() => fetchOverview(false)}
        />
      )}

      {/* TREASURER: 500 FCFA WEEKLY CONTRIBUTIONS */}
      {section === "contributions" && (
        <TreasurerContributionsPanel data={data} onRefresh={() => fetchOverview(false)} />
      )}

      {/* TREASURER / PRESIDENT: DONATIONS & SPONSORSHIPS */}
      {section === "donations" && (
        <div className="space-y-6">
          <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">
                Dépôts Mobile Money (MTN, Moov, Celtiis) & Reçus PDF
              </h2>
              <a
                href="/api/admin/export?type=donations"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
              >
                <Download className="h-3.5 w-3.5" /> Exporter CSV
              </a>
            </div>
            {data.donations.length === 0 ? (
              <p className="mt-4 text-xs text-neutral-500">Aucun dépôt enregistré pour l&apos;instant.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                      <th className="py-2 pr-3">Reçu</th>
                      <th className="py-2 pr-3">Donateur</th>
                      <th className="py-2 pr-3">Réseau / Type</th>
                      <th className="py-2 pr-3">Montant / Lieu</th>
                      <th className="py-2">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y hairline">
                    {data.donations.map((d) => (
                      <tr key={d.id}>
                        <td className="py-3 pr-3 font-mono font-bold text-[#E11D48]">{d.receiptNumber}</td>
                        <td className="py-3 pr-3">
                          <p className="font-semibold">{d.donorName}</p>
                          <p className="text-neutral-500">{d.donorPhone || d.donorEmail || ""}</p>
                        </td>
                        <td className="py-3 pr-3 font-mono text-[11px]">{d.paymentMethod}</td>
                        <td className="py-3 pr-3 font-semibold">
                          {d.type === "CASH"
                            ? `${d.amount.toLocaleString("fr-FR")} F`
                            : d.donorLocation || "En nature"}
                        </td>
                        <td className="py-3">
                          <a href={`/api/donations/${d.id}/receipt`} className="font-mono font-semibold text-[#E11D48]">
                            PDF ↓
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h3 className="font-display text-lg font-semibold">Parrainages mensuels ({data.sponsorships.length})</h3>
            {data.sponsorships.length === 0 ? (
              <p className="mt-3 text-xs text-neutral-500">Aucun parrainage enregistré.</p>
            ) : (
              <div className="mt-3 divide-y hairline text-xs">
                {data.sponsorships.map((s) => (
                  <div key={s.id} className="flex items-center justify-between py-3">
                    <span><strong>{s.reference}</strong> · {s.sponsorName} ({s.program})</span>
                    <span className="font-mono font-bold text-[#E11D48]">{s.monthlyAmount.toLocaleString("fr-FR")} F/m</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADMINISTRATION: ACTIONS CMS */}
      {section === "actions" && (
        <ActionsCmsPanel data={data} onRefresh={() => fetchOverview(false)} />
      )}

      {/* ADMINISTRATION: IN-KIND PICKUPS WITH PHONE + LOCATION */}
      {section === "pickups" && <InKindPickupsPanel data={data} />}

      {/* VOLUNTEERS */}
      {section === "volunteers" && (
        <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h2 className="font-display text-xl font-semibold">Candidatures bénévoles ({data.volunteers.length})</h2>
          {data.volunteers.length === 0 ? (
            <p className="mt-4 text-xs text-neutral-500">Aucune candidature pour l&apos;instant.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                    <th className="py-2 pr-3">Nom & Contact</th>
                    <th className="py-2 pr-3">Pôle</th>
                    <th className="py-2">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y hairline">
                  {data.volunteers.map((v) => (
                    <tr key={v.id}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold">{v.fullName}</p>
                        <p className="text-neutral-500">{v.phone} · {v.email}</p>
                      </td>
                      <td className="py-3 pr-3 font-mono">{v.pole}</td>
                      <td className="py-3">
                        <select
                          value={v.status}
                          onChange={(e) => updateVolunteerStatus(v.id, e.target.value)}
                          className="rounded-lg border hairline bg-white px-2.5 py-1 text-xs dark:bg-[#0C0C0E]"
                        >
                          <option value="PENDING">En attente</option>
                          <option value="APPROVED">Validé</option>
                          <option value="ACTIVE">Actif</option>
                          <option value="ARCHIVED">Archivé</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* EDITORIAL: ARTICLES & EVENTS */}
      {section === "editorial" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={createArticle} className="space-y-3 rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold">
              <Plus className="h-4 w-4 text-[#E11D48]" /> Nouvel Article
            </h3>
            <input required placeholder="Titre" value={newArticle.titleFr} onChange={(e) => setNewArticle({ ...newArticle, titleFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <input required placeholder="Résumé" value={newArticle.excerptFr} onChange={(e) => setNewArticle({ ...newArticle, excerptFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <textarea required rows={3} placeholder="Contenu" value={newArticle.contentFr} onChange={(e) => setNewArticle({ ...newArticle, contentFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-full bg-[#0E0E10] py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]">Publier</button>
            <div className="divide-y hairline border-t hairline pt-2 text-xs">
              {data.articles.map((a) => (
                <div key={a.id} className="flex items-center justify-between py-2">
                  <span className="truncate pr-2">{a.titleFr}</span>
                  <button type="button" onClick={() => deleteItem("/api/articles", a.id)} className="text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          </form>

          <form onSubmit={createEvent} className="space-y-3 rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold">
              <Plus className="h-4 w-4 text-[#E11D48]" /> Nouvel Événement
            </h3>
            <input required placeholder="Titre" value={newEvent.titleFr} onChange={(e) => setNewEvent({ ...newEvent, titleFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <input required type="date" value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <textarea required rows={3} placeholder="Description" value={newEvent.descriptionFr} onChange={(e) => setNewEvent({ ...newEvent, descriptionFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-full bg-[#0E0E10] py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]">Créer</button>
            <div className="divide-y hairline border-t hairline pt-2 text-xs">
              {data.events.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between py-2">
                  <span className="truncate pr-2">{ev.titleFr}</span>
                  <button type="button" onClick={() => deleteItem("/api/events", ev.id)} className="text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          </form>
        </div>
      )}

      {/* MESSAGES */}
      {section === "messages" && (
        <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h2 className="font-display text-xl font-semibold">Messages reçus ({data.messages.length})</h2>
          <div className="mt-4 space-y-3 text-xs">
            {data.messages.length === 0 ? (
              <p className="text-neutral-500">Aucun message reçu.</p>
            ) : (
              data.messages.map((m) => (
                <div key={m.id} className="rounded-xl border hairline p-4">
                  <p className="font-semibold">{m.subject} — {m.name} ({m.email})</p>
                  <p className="mt-1 text-neutral-600 dark:text-neutral-400">{m.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SECURITY: RBAC & AUDIT */}
      {section === "security" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="font-display text-lg font-semibold">Comptes Bureau & Rôles (RBAC)</h2>
            <div className="mt-4 divide-y hairline text-xs">
              {data.users.map((u) => (
                <div key={u.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-neutral-500">{u.email}</p>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[#E11D48]">{u.role}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="font-display text-lg font-semibold">Journal d&apos;activité (Audit)</h2>
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto text-xs">
              {data.auditLogs.map((log) => (
                <div key={log.id} className="rounded-xl border hairline px-3 py-2">
                  <p className="font-mono text-[11px] font-bold text-[#E11D48]">{log.action} · {log.entity}</p>
                  <p className="text-neutral-500">{log.userEmail} {log.details ? `— ${log.details}` : ""}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
