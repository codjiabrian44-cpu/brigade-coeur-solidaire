"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  ShieldCheck,
  LogOut,
  Download,
  Plus,
  Trash2,
  Check,
  Users,
  Heart,
  FileText,
  Calendar,
  Activity,
  MessageSquare,
  Lock,
} from "lucide-react";

interface OverviewData {
  session: { userId: string; email: string; name: string; role: string };
  stats: {
    totalCashDonated: number;
    donationsCount: number;
    volunteersCount: number;
    actionsCount: number;
    articlesCount: number;
    eventsCount: number;
    subscribersCount: number;
    unreadMessages: number;
  };
  donations: {
    id: string;
    receiptNumber: string;
    donorName: string;
    donorEmail: string;
    type: string;
    amount: number;
    paymentMethod: string;
    status: string;
    createdAt: string;
  }[];
  volunteers: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    pole: string;
    skills: string;
    status: string;
    createdAt: string;
  }[];
  actions: { id: string; titleFr: string; category: string; location: string; beneficiariesCount: number }[];
  articles: { id: string; titleFr: string; category: string; authorName: string }[];
  events: { id: string; titleFr: string; date: string; location: string; _count: { registrations: number } }[];
  comments: { id: string; authorName: string; content: string; approved: boolean; article: { titleFr: string } }[];
  messages: { id: string; name: string; email: string; subject: string; message: string; createdAt: string }[];
  auditLogs: { id: string; userEmail: string; action: string; entity: string; details: string | null; createdAt: string }[];
  users: { id: string; name: string; email: string; role: string; active: boolean }[];
  sponsorships: { id: string; reference: string; sponsorName: string; sponsorEmail: string; program: string; monthlyAmount: number; status: string }[];
  members: { id: string; fullName: string; email: string; memberType: string; pole: string | null }[];
}

export default function AdminPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"overview" | "donations" | "volunteers" | "community" | "cms" | "moderation" | "security">("overview");
  const [email, setEmail] = useState("president@brigadecoeursolidaire.org");
  const [password, setPassword] = useState("Solidarite2026!");
  const [loginError, setLoginError] = useState("");

  // CMS quick forms
  const [newArticle, setNewArticle] = useState({ titleFr: "", excerptFr: "", contentFr: "", category: "VIE_ASSOCIATIVE" });
  const [newAction, setNewAction] = useState({ titleFr: "", summaryFr: "", location: "Adovié, Bénin", category: "ALIMENTAIRE", beneficiariesCount: 50, amountCollected: 150000 });
  const [newEvent, setNewEvent] = useState({ titleFr: "", descriptionFr: "", location: "Womey, Abomey-Calavi", date: "2027-02-15" });
  const [cmsNotice, setCmsNotice] = useState("");

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        setData(await res.json());
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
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
      setLoginError(err.error || "Erreur de connexion");
    } else {
      await fetchOverview();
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
    await fetchOverview();
  };

  const moderateComment = async (id: string, approved: boolean) => {
    await fetch("/api/comments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approved }),
    });
    await fetchOverview();
  };

  const deleteItem = async (endpoint: string, id: string) => {
    await fetch(`${endpoint}?id=${id}`, { method: "DELETE" });
    await fetchOverview();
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
      setCmsNotice("Article publié avec succès !");
      await fetchOverview();
    }
  };

  const createAction = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAction),
    });
    if (res.ok) {
      setNewAction({ titleFr: "", summaryFr: "", location: "Adovié, Bénin", category: "ALIMENTAIRE", beneficiariesCount: 50, amountCollected: 150000 });
      setCmsNotice("Action ajoutée avec succès !");
      await fetchOverview();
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
      setNewEvent({ titleFr: "", descriptionFr: "", location: "Womey, Abomey-Calavi", date: "2027-02-15" });
      setCmsNotice("Événement créé avec succès !");
      await fetchOverview();
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center text-sm text-stone-500">
        Chargement de l&apos;espace administrateur...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]">
          <div className="flex items-center gap-2 text-[#0E0E10] dark:text-emerald-200">
            <Lock className="h-6 w-6 text-[#E11D48]" />
            <h1 className="font-display text-2xl font-bold">Back-Office Admin</h1>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Accès réservé au bureau dirigeant et aux responsables de pôles (RBAC).
          </p>

          <form onSubmit={login} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold uppercase text-stone-500">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-stone-500">Mot de passe</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
              />
            </div>
            {loginError && <p className="text-xs font-semibold text-red-600">{loginError}</p>}
            <button
              type="submit"
              className="w-full rounded-full bg-[#0E0E10] py-3 text-sm font-bold text-white hover:bg-[#222226]"
            >
              Se connecter
            </button>
          </form>

          <div className="mt-6 rounded-2xl bg-[#FAF7F2] p-4 text-[11px] text-stone-600 dark:bg-emerald-950/50 dark:text-stone-300">
            <p className="font-bold text-[#0E0E10] dark:text-emerald-300">Comptes de démonstration (mdp : Solidarite2026!) :</p>
            <ul className="mt-1.5 space-y-1">
              <li>• president@brigadecoeursolidaire.org (PRESIDENT)</li>
              <li>• innovation@brigadecoeursolidaire.org (INNOVATION)</li>
              <li>• communication@brigadecoeursolidaire.org (COMMUNICATION)</li>
              <li>• vice-presidente@brigadecoeursolidaire.org (FINANCE)</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-[#0E0E10] p-6 text-white sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#E8A838]" />
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold">
              Rôle : {data.session.role}
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold">
            Tableau de bord — {data.session.name}
          </h1>
          <p className="text-xs text-emerald-100">{data.session.email}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 self-start rounded-full bg-white/15 px-4 py-2 text-xs font-bold hover:bg-white/25 sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { key: "overview", label: "Vue d'ensemble" },
          { key: "donations", label: `Dons (${data.stats.donationsCount})` },
          { key: "volunteers", label: `Bénévoles (${data.stats.volunteersCount})` },
          { key: "community", label: `Parrainages & Membres (${(data.sponsorships?.length || 0) + (data.members?.length || 0)})` },
          { key: "cms", label: "CMS (Actions, Articles, Événements)" },
          { key: "moderation", label: `Modération & Messages (${data.comments.length + data.messages.length})` },
          { key: "security", label: "Rôles RBAC & Journal d'activité" },
        ].map((tItem) => (
          <button
            key={tItem.key}
            type="button"
            onClick={() => setTab(tItem.key as typeof tab)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === tItem.key
                ? "bg-[#E11D48] text-white"
                : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-emerald-800 dark:bg-[#13201C] dark:text-stone-200"
            }`}
          >
            {tItem.label}
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Heart, label: "Total dons financiers", value: `${data.stats.totalCashDonated.toLocaleString("fr-FR")} FCFA` },
            { icon: Users, label: "Candidatures bénévoles", value: String(data.stats.volunteersCount) },
            { icon: FileText, label: "Actions & Articles", value: `${data.stats.actionsCount} / ${data.stats.articlesCount}` },
            { icon: Calendar, label: "Événements & Abonnés", value: `${data.stats.eventsCount} / ${data.stats.subscribersCount}` },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-2xl border border-stone-200 bg-white p-5 card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]"
            >
              <k.icon className="h-6 w-6 text-[#E11D48]" />
              <p className="mt-3 text-xs text-stone-500">{k.label}</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#0E0E10] dark:text-emerald-100">
                {k.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TAB: DONATIONS */}
      {tab === "donations" && (
        <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#0E0E10] dark:text-emerald-100">
              Suivi des dons & Reçus PDF
            </h2>
            <a
              href="/api/admin/export?type=donations"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-bold text-white hover:bg-[#222226]"
            >
              <Download className="h-3.5 w-3.5" />
              Exporter Excel / CSV
            </a>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500 dark:border-emerald-900">
                  <th className="py-2 pr-3">Reçu</th>
                  <th className="py-2 pr-3">Donateur</th>
                  <th className="py-2 pr-3">Type / Méthode</th>
                  <th className="py-2 pr-3">Montant</th>
                  <th className="py-2">Attestation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-emerald-900/40">
                {data.donations.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-[#E11D48]">{d.receiptNumber}</td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{d.donorName}</p>
                      <p className="text-stone-500">{d.donorEmail}</p>
                    </td>
                    <td className="py-3 pr-3">{d.type} • {d.paymentMethod}</td>
                    <td className="py-3 pr-3 font-bold">
                      {d.type === "CASH" ? `${d.amount.toLocaleString("fr-FR")} FCFA` : "En nature"}
                    </td>
                    <td className="py-3">
                      <a
                        href={`/api/donations/${d.id}/receipt`}
                        className="inline-flex items-center gap-1 font-bold text-[#0E0E10] hover:underline dark:text-emerald-300"
                      >
                        <Download className="h-3.5 w-3.5" /> PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: VOLUNTEERS */}
      {tab === "volunteers" && (
        <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#0E0E10] dark:text-emerald-100">
              Base des bénévoles & candidatures
            </h2>
            <a
              href="/api/admin/export?type=volunteers"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-bold text-white hover:bg-[#222226]"
            >
              <Download className="h-3.5 w-3.5" />
              Exporter Excel / CSV
            </a>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500 dark:border-emerald-900">
                  <th className="py-2 pr-3">Nom & Contact</th>
                  <th className="py-2 pr-3">Pôle</th>
                  <th className="py-2 pr-3">Compétences</th>
                  <th className="py-2">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-emerald-900/40">
                {data.volunteers.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{v.fullName}</p>
                      <p className="text-stone-500">{v.email} • {v.phone}</p>
                    </td>
                    <td className="py-3 pr-3 font-semibold">{v.pole}</td>
                    <td className="py-3 pr-3 text-stone-600 dark:text-stone-300">{v.skills}</td>
                    <td className="py-3">
                      <select
                        value={v.status}
                        onChange={(e) => updateVolunteerStatus(v.id, e.target.value)}
                        className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-bold dark:border-emerald-800 dark:bg-[#0D1613]"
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
        </div>
      )}

      {/* TAB: COMMUNITY (PARRAINAGES & MEMBRES) */}
      {tab === "community" && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-emerald-900/60 dark:bg-[#13201C]">
            <h2 className="font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
              Engagements de parrainage ({data.sponsorships?.length || 0})
            </h2>
            <div className="mt-4 space-y-2 text-xs">
              {(data.sponsorships || []).length === 0 ? (
                <p className="text-stone-500">Aucun parrainage enregistré pour le moment.</p>
              ) : (
                data.sponsorships.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-xl bg-[#FAF7F2] px-4 py-3 dark:bg-emerald-950/40">
                    <div>
                      <p className="font-mono font-bold text-[#E11D48]">{s.reference} · {s.program}</p>
                      <p className="font-semibold">{s.sponsorName} ({s.sponsorEmail})</p>
                    </div>
                    <span className="font-mono font-bold">{s.monthlyAmount.toLocaleString("fr-FR")} F/m</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-emerald-900/60 dark:bg-[#13201C]">
            <h2 className="font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
              Comptes membres inscrits ({data.members?.length || 0})
            </h2>
            <div className="mt-4 space-y-2 text-xs">
              {(data.members || []).length === 0 ? (
                <p className="text-stone-500">Aucun membre inscrit pour le moment.</p>
              ) : (
                data.members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-xl bg-[#FAF7F2] px-4 py-3 dark:bg-emerald-950/40">
                    <div>
                      <p className="font-semibold">{m.fullName}</p>
                      <p className="text-stone-500">{m.email}</p>
                    </div>
                    <span className="font-mono text-[10px] uppercase">{m.memberType} {m.pole ? `· ${m.pole}` : ""}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: CMS */}
      {tab === "cms" && (
        <div className="mt-8 space-y-6">
          {cmsNotice && (
            <p className="rounded-xl bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-800">
              {cmsNotice}
            </p>
          )}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Add Article */}
            <form onSubmit={createArticle} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-emerald-900/60 dark:bg-[#13201C]">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
                <Plus className="h-4 w-4 text-[#E11D48]" /> Nouvel Article
              </h3>
              <input required placeholder="Titre" value={newArticle.titleFr} onChange={(e) => setNewArticle({ ...newArticle, titleFr: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 text-xs dark:border-emerald-800" />
              <input required placeholder="Résumé court" value={newArticle.excerptFr} onChange={(e) => setNewArticle({ ...newArticle, excerptFr: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 text-xs dark:border-emerald-800" />
              <textarea required rows={3} placeholder="Contenu de l'article" value={newArticle.contentFr} onChange={(e) => setNewArticle({ ...newArticle, contentFr: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 text-xs dark:border-emerald-800" />
              <button type="submit" className="w-full rounded-full bg-[#0E0E10] py-2 text-xs font-bold text-white">Publier l&apos;article</button>
              <div className="space-y-1.5 pt-3 border-t border-stone-100 dark:border-emerald-900/40">
                {data.articles.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-xs">
                    <span className="truncate pr-2">{a.titleFr}</span>
                    <button type="button" onClick={() => deleteItem("/api/articles", a.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </form>

            {/* Add Action */}
            <form onSubmit={createAction} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-emerald-900/60 dark:bg-[#13201C]">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
                <Plus className="h-4 w-4 text-[#E11D48]" /> Nouvelle Action
              </h3>
              <input required placeholder="Titre de l'action" value={newAction.titleFr} onChange={(e) => setNewAction({ ...newAction, titleFr: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 text-xs dark:border-emerald-800" />
              <input required placeholder="Lieu (ex: Adovié)" value={newAction.location} onChange={(e) => setNewAction({ ...newAction, location: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 text-xs dark:border-emerald-800" />
              <textarea required rows={3} placeholder="Description" value={newAction.summaryFr} onChange={(e) => setNewAction({ ...newAction, summaryFr: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 text-xs dark:border-emerald-800" />
              <button type="submit" className="w-full rounded-full bg-[#0E0E10] py-2 text-xs font-bold text-white">Ajouter l&apos;action</button>
              <div className="space-y-1.5 pt-3 border-t border-stone-100 dark:border-emerald-900/40">
                {data.actions.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-xs">
                    <span className="truncate pr-2">{a.titleFr}</span>
                    <button type="button" onClick={() => deleteItem("/api/actions", a.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </form>

            {/* Add Event */}
            <form onSubmit={createEvent} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-emerald-900/60 dark:bg-[#13201C]">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
                <Plus className="h-4 w-4 text-[#E11D48]" /> Nouvel Événement
              </h3>
              <input required placeholder="Titre" value={newEvent.titleFr} onChange={(e) => setNewEvent({ ...newEvent, titleFr: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 text-xs dark:border-emerald-800" />
              <input required type="date" value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 text-xs dark:border-emerald-800" />
              <textarea required rows={3} placeholder="Description" value={newEvent.descriptionFr} onChange={(e) => setNewEvent({ ...newEvent, descriptionFr: e.target.value })} className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 text-xs dark:border-emerald-800" />
              <button type="submit" className="w-full rounded-full bg-[#0E0E10] py-2 text-xs font-bold text-white">Créer l&apos;événement</button>
              <div className="space-y-1.5 pt-3 border-t border-stone-100 dark:border-emerald-900/40">
                {data.events.map((ev) => (
                  <div key={ev.id} className="flex items-center justify-between text-xs">
                    <span className="truncate pr-2">{ev.titleFr} ({ev._count.registrations} inscr.)</span>
                    <button type="button" onClick={() => deleteItem("/api/events", ev.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB: MODERATION & MESSAGES */}
      {tab === "moderation" && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-emerald-900/60 dark:bg-[#13201C]">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
              <MessageSquare className="h-5 w-5 text-[#E11D48]" /> Modération des commentaires
            </h2>
            <div className="mt-4 space-y-3">
              {data.comments.length === 0 ? (
                <p className="text-xs text-stone-500">Aucun commentaire pour le moment.</p>
              ) : (
                data.comments.map((c) => (
                  <div key={c.id} className="rounded-xl bg-[#FAF7F2] p-3 text-xs dark:bg-emerald-950/40">
                    <p className="font-bold">{c.authorName} — <span className="text-stone-500">{c.article.titleFr}</span></p>
                    <p className="mt-1">{c.content}</p>
                    <div className="mt-2 flex gap-2">
                      {!c.approved && (
                        <button type="button" onClick={() => moderateComment(c.id, true)} className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 font-bold text-white">
                          <Check className="h-3 w-3" /> Approuver
                        </button>
                      )}
                      <button type="button" onClick={() => deleteItem("/api/comments", c.id)} className="rounded-full bg-red-600/15 px-3 py-1 font-bold text-red-700">
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-emerald-900/60 dark:bg-[#13201C]">
            <h2 className="font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
              Messages de contact reçus
            </h2>
            <div className="mt-4 space-y-3">
              {data.messages.length === 0 ? (
                <p className="text-xs text-stone-500">Aucun message reçu.</p>
              ) : (
                data.messages.map((m) => (
                  <div key={m.id} className="rounded-xl bg-[#FAF7F2] p-3 text-xs dark:bg-emerald-950/40">
                    <p className="font-bold">{m.subject} — {m.name} ({m.email})</p>
                    <p className="mt-1 text-stone-600 dark:text-stone-300">{m.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: RBAC & AUDIT LOGS */}
      {tab === "security" && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-emerald-900/60 dark:bg-[#13201C]">
            <h2 className="font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
              Comptes & Rôles (RBAC)
            </h2>
            <div className="mt-4 space-y-2 text-xs">
              {data.users.map((u) => (
                <div key={u.id} className="flex items-center justify-between rounded-xl bg-[#FAF7F2] px-4 py-3 dark:bg-emerald-950/40">
                  <div>
                    <p className="font-bold">{u.name}</p>
                    <p className="text-stone-500">{u.email}</p>
                  </div>
                  <span className="rounded-full bg-[#0E0E10]/15 px-3 py-1 font-bold text-[#0E0E10] dark:text-emerald-200">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-emerald-900/60 dark:bg-[#13201C]">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
              <Activity className="h-5 w-5 text-[#E11D48]" /> Journal d&apos;activité (Audit Log)
            </h2>
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto text-xs">
              {data.auditLogs.map((log) => (
                <div key={log.id} className="rounded-xl bg-[#FAF7F2] px-3 py-2 dark:bg-emerald-950/40">
                  <p className="font-bold text-[#0E0E10] dark:text-emerald-200">
                    {log.action} • {log.entity}
                  </p>
                  <p className="text-stone-600 dark:text-stone-300">
                    {log.userEmail} {log.details ? `— ${log.details}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
