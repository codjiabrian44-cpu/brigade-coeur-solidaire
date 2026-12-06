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
  Activity,
  MessageSquare,
  Lock,
  Coins,
  Pencil,
} from "lucide-react";

interface ActionRecord {
  id: string;
  titleFr: string;
  summaryFr: string;
  storyFr: string;
  category: string;
  location: string;
  beneficiariesCount: number;
  goodsDistributedFr: string;
}

interface MemberWithContrib {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  memberType: string;
  pole: string | null;
  weeklyCommitment: boolean;
  totalPaid: number;
  weeksPaid: number;
  pendingContributions: { id: string; weekLabel: string; amount: number }[];
  contributions: { id: string; weekLabel: string; amount: number; status: string; paidAt: string }[];
}

interface OverviewData {
  session: { userId: string; email: string; name: string; role: string };
  stats: {
    totalCashDonated: number;
    totalWeeklyContributions: number;
    donationsCount: number;
    volunteersCount: number;
    membersCount: number;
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
  actions: ActionRecord[];
  articles: { id: string; titleFr: string; category: string; authorName: string }[];
  events: { id: string; titleFr: string; date: string; location: string; _count: { registrations: number } }[];
  comments: { id: string; authorName: string; content: string; approved: boolean; article: { titleFr: string } }[];
  messages: { id: string; name: string; email: string; subject: string; message: string; createdAt: string }[];
  auditLogs: { id: string; userEmail: string; action: string; entity: string; details: string | null; createdAt: string }[];
  users: { id: string; name: string; email: string; role: string; active: boolean }[];
  sponsorships: { id: string; reference: string; sponsorName: string; sponsorEmail: string; program: string; monthlyAmount: number; status: string }[];
  members: MemberWithContrib[];
}

export default function AdminPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<
    "overview" | "contributions" | "donations" | "volunteers" | "cms" | "moderation" | "security"
  >("overview");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // CMS forms
  const [newArticle, setNewArticle] = useState({ titleFr: "", excerptFr: "", contentFr: "", category: "VIE_ASSOCIATIVE" });
  const [newAction, setNewAction] = useState({
    titleFr: "",
    summaryFr: "",
    location: "Adovié, Bénin",
    category: "ALIMENTAIRE",
    beneficiariesCount: 25,
    goodsDistributedFr: "Vivres, fournitures scolaires, produits d'hygiène",
  });
  const [editingAction, setEditingAction] = useState<ActionRecord | null>(null);
  const [newEvent, setNewEvent] = useState({ titleFr: "", descriptionFr: "", location: "Abomey-Calavi", date: "2027-01-15" });
  const [notice, setNotice] = useState("");

  const fetchOverview = useCallback(async (setDefaultTab = false) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        const json: OverviewData = await res.json();
        setData(json);
        if (setDefaultTab) {
          if (json.session.role === "TREASURER" || json.session.role === "FINANCE") {
            setTab("contributions");
          } else if (json.session.role === "ADMINISTRATION") {
            setTab("cms");
          } else {
            setTab("overview");
          }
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
      setLoginError(err.error || "Erreur de connexion");
    } else {
      await fetchOverview(true);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
  };

  const recordWeekly500 = async (memberId: string, fullName: string) => {
    setNotice("");
    const res = await fetch("/api/contributions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId, amount: 500, paymentMethod: "MOBILE_MONEY" }),
    });
    if (res.ok) {
      setNotice(`Cotisation de 500 FCFA enregistrée pour ${fullName}.`);
      await fetchOverview(false);
    }
  };

  const validatePendingContrib = async (id: string) => {
    await fetch("/api/contributions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "PAID" }),
    });
    setNotice("Cotisation hebdomadaire validée.");
    await fetchOverview(false);
  };

  const updateVolunteerStatus = async (id: string, status: string) => {
    await fetch("/api/volunteers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await fetchOverview(false);
  };

  const moderateComment = async (id: string, approved: boolean) => {
    await fetch("/api/comments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approved }),
    });
    await fetchOverview(false);
  };

  const deleteItem = async (endpoint: string, id: string) => {
    await fetch(`${endpoint}?id=${id}`, { method: "DELETE" });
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
      setNotice("Article publié avec succès !");
      await fetchOverview(false);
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
      setNewAction({
        titleFr: "",
        summaryFr: "",
        location: "Adovié, Bénin",
        category: "ALIMENTAIRE",
        beneficiariesCount: 25,
        goodsDistributedFr: "Vivres, fournitures scolaires, produits d'hygiène",
      });
      setNotice("Nouvelle action communautaire publiée !");
      await fetchOverview(false);
    }
  };

  const saveActionUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAction) return;
    const res = await fetch("/api/actions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingAction),
    });
    if (res.ok) {
      setEditingAction(null);
      setNotice("Action mise à jour avec succès !");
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
      setNotice("Événement créé !");
      await fetchOverview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center font-mono text-xs text-neutral-500">
        Chargement de l&apos;espace bureau dirigeant...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border hairline bg-white p-8 dark:bg-[#141417]">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#E11D48]" />
            <h1 className="font-display text-2xl font-semibold">Back-Office Bureau Dirigeant</h1>
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Dashboards dédiés par rôle : Président, Innovation, Trésorier (500 F/sem.) et Administration.
          </p>

          <form onSubmit={login} className="mt-6 space-y-4">
            <div>
              <label className="font-mono text-[10px] uppercase text-neutral-500">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase text-neutral-500">Mot de passe</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm"
              />
            </div>
            {loginError && <p className="text-xs font-semibold text-[#E11D48]">{loginError}</p>}
            <button
              type="submit"
              className="w-full rounded-full bg-[#E11D48] py-3 text-xs font-semibold text-white hover:bg-[#BE123C]"
            >
              Se connecter au Dashboard
            </button>
          </form>

          {process.env.NODE_ENV !== "production" && (
            <div className="mt-6 rounded-2xl border hairline bg-[#FAF9F6] p-4 text-[11px] text-neutral-600 dark:bg-[#0C0C0E] dark:text-neutral-300">
              <p className="font-mono text-[10px] font-bold uppercase text-[#E11D48]">
                Comptes locaux de test (masqués en production · mdp : Solidarite2026!) :
              </p>
              <ul className="mt-2 space-y-1">
                <li>• president@brigadecoeursolidaire.org — <strong>Président (AFFO Abdul-Shafik)</strong></li>
                <li>• innovation@brigadecoeursolidaire.org — <strong>Pôle Innovation (Brian CODJIA)</strong></li>
                <li>• tresorier@brigadecoeursolidaire.org — <strong>Trésorier (500 F/sem.)</strong></li>
                <li>• administration@brigadecoeursolidaire.org — <strong>Pôle Administration</strong></li>
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  const role = data.session.role;
  const roleBannerTitle =
    role === "PRESIDENT"
      ? "Dashboard Présidentiel — Pilotage Global"
      : role === "INNOVATION"
        ? "Dashboard Pôle Innovation — Supervision & Architecture"
        : role === "TREASURER" || role === "FINANCE"
          ? "Dashboard Trésorerie — Suivi des Cotisations (500 F/sem.) & Dons"
          : role === "ADMINISTRATION"
            ? "Dashboard Pôle Administration — Actions de la Communauté"
            : `Dashboard ${role}`;

  const canFinance = ["PRESIDENT", "INNOVATION", "TREASURER", "FINANCE"].includes(role);
  const canCms = ["PRESIDENT", "INNOVATION", "ADMINISTRATION", "COMMUNICATION", "TERRAIN"].includes(role);
  const canSecurity = ["PRESIDENT", "INNOVATION"].includes(role);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Role-Specific Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-[#0E0E10] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#E11D48]" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E11D48]">
              {role}
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">
            {roleBannerTitle}
          </h1>
          <p className="mt-0.5 text-xs text-neutral-400">
            {data.session.name} · {data.session.email}
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 px-4 py-2 text-xs font-semibold hover:bg-white hover:text-[#0E0E10] sm:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" />
          Déconnexion
        </button>
      </div>

      {/* Role-Filtered Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("overview")}
          className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
            tab === "overview" ? "bg-[#E11D48] text-white" : "border hairline bg-white dark:bg-[#141417]"
          }`}
        >
          Vue d&apos;ensemble
        </button>
        {(canFinance || role === "ADMINISTRATION") && (
          <button
            type="button"
            onClick={() => setTab("contributions")}
            className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
              tab === "contributions" ? "bg-[#E11D48] text-white" : "border hairline bg-white dark:bg-[#141417]"
            }`}
          >
            Cotisations 500 F ({data.members.length})
          </button>
        )}
        {canFinance && (
          <button
            type="button"
            onClick={() => setTab("donations")}
            className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
              tab === "donations" ? "bg-[#E11D48] text-white" : "border hairline bg-white dark:bg-[#141417]"
            }`}
          >
            Dons & Parrainages ({data.stats.donationsCount + data.sponsorships.length})
          </button>
        )}
        {canCms && (
          <button
            type="button"
            onClick={() => setTab("cms")}
            className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
              tab === "cms" ? "bg-[#E11D48] text-white" : "border hairline bg-white dark:bg-[#141417]"
            }`}
          >
            Actions & Communauté (CMS)
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab("volunteers")}
          className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
            tab === "volunteers" ? "bg-[#E11D48] text-white" : "border hairline bg-white dark:bg-[#141417]"
          }`}
        >
          Bénévoles ({data.stats.volunteersCount})
        </button>
        {canCms && (
          <button
            type="button"
            onClick={() => setTab("moderation")}
            className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
              tab === "moderation" ? "bg-[#E11D48] text-white" : "border hairline bg-white dark:bg-[#141417]"
            }`}
          >
            Messages & Commentaires
          </button>
        )}
        {canSecurity && (
          <button
            type="button"
            onClick={() => setTab("security")}
            className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
              tab === "security" ? "bg-[#E11D48] text-white" : "border hairline bg-white dark:bg-[#141417]"
            }`}
          >
            RBAC & Journal d&apos;activité
          </button>
        )}
      </div>

      {notice && (
        <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
          {notice}
        </p>
      )}

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Coins, label: "Cotisations 500 F collectées", value: `${data.stats.totalWeeklyContributions.toLocaleString("fr-FR")} FCFA` },
            { icon: Heart, label: "Dons financiers enregistrés", value: `${data.stats.totalCashDonated.toLocaleString("fr-FR")} FCFA` },
            { icon: Users, label: "Membres / Bénévoles", value: `${data.stats.membersCount} / ${data.stats.volunteersCount}` },
            { icon: FileText, label: "Actions & Articles publiés", value: `${data.stats.actionsCount} / ${data.stats.articlesCount}` },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border hairline bg-white p-5 dark:bg-[#141417]">
              <k.icon className="h-5 w-5 text-[#E11D48]" />
              <p className="mt-3 font-mono text-[10px] uppercase text-neutral-500">{k.label}</p>
              <p className="mt-1 font-display text-2xl font-semibold">{k.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* TAB: WEEKLY 500 FCFA CONTRIBUTIONS (TREASURER / PRESIDENT / INNOVATION) */}
      {tab === "contributions" && (
        <div className="mt-8 rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold">
                Suivi des cotisations hebdomadaires (500 FCFA / semaine)
              </h2>
              <p className="text-xs text-neutral-500">
                Total encaissé : <strong>{data.stats.totalWeeklyContributions.toLocaleString("fr-FR")} FCFA</strong>
              </p>
            </div>
            {canFinance && (
              <a
                href="/api/admin/export?type=contributions"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
              >
                <Download className="h-3.5 w-3.5" />
                Exporter Excel / CSV
              </a>
            )}
          </div>

          {data.members.length === 0 ? (
            <p className="mt-6 text-xs text-neutral-500">
              Aucun membre bénévole inscrit sur /espace-membre pour le moment. Dès qu&apos;un membre crée son compte, il apparaît ici avec son suivi hebdomadaire de 500 FCFA.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                    <th className="py-2 pr-3">Membre & Pôle</th>
                    <th className="py-2 pr-3">Engagement</th>
                    <th className="py-2 pr-3">Semaines payées</th>
                    <th className="py-2 pr-3">Total payé</th>
                    <th className="py-2">Action Trésorier</th>
                  </tr>
                </thead>
                <tbody className="divide-y hairline">
                  {data.members.map((m) => (
                    <tr key={m.id}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold">{m.fullName}</p>
                        <p className="text-neutral-500">{m.email} · {m.pole || m.memberType}</p>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[10px]">
                        {m.weeklyCommitment ? "500 F / sem. ✓" : "Non engagé"}
                      </td>
                      <td className="py-3 pr-3 font-mono font-semibold">{m.weeksPaid} sem.</td>
                      <td className="py-3 pr-3 font-mono font-bold text-[#E11D48]">
                        {m.totalPaid.toLocaleString("fr-FR")} FCFA
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-2">
                          {canFinance && (
                            <button
                              type="button"
                              onClick={() => recordWeekly500(m.id, m.fullName)}
                              className="rounded-full bg-[#E11D48] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#BE123C]"
                            >
                              + Encaisser 500 F
                            </button>
                          )}
                          {canFinance &&
                            m.pendingContributions.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => validatePendingContrib(p.id)}
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white"
                              >
                                <Check className="h-3 w-3" /> Valider {p.weekLabel}
                              </button>
                            ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: DONATIONS & SPONSORSHIPS */}
      {tab === "donations" && (
        <div className="mt-8 space-y-6">
          <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">Suivi des dons & Reçus PDF</h2>
              <a
                href="/api/admin/export?type=donations"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
              >
                <Download className="h-3.5 w-3.5" /> Exporter CSV
              </a>
            </div>
            {data.donations.length === 0 ? (
              <p className="mt-4 text-xs text-neutral-500">Aucun don enregistré via le site pour l&apos;instant.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b hairline text-neutral-400">
                      <th className="py-2 pr-3">Reçu</th>
                      <th className="py-2 pr-3">Donateur</th>
                      <th className="py-2 pr-3">Montant</th>
                      <th className="py-2">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y hairline">
                    {data.donations.map((d) => (
                      <tr key={d.id}>
                        <td className="py-3 pr-3 font-mono font-bold text-[#E11D48]">{d.receiptNumber}</td>
                        <td className="py-3 pr-3">{d.donorName} ({d.donorEmail})</td>
                        <td className="py-3 pr-3 font-semibold">{d.type === "CASH" ? `${d.amount.toLocaleString("fr-FR")} F` : "En nature"}</td>
                        <td className="py-3"><a href={`/api/donations/${d.id}/receipt`} className="font-mono font-semibold text-[#E11D48]">PDF ↓</a></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="font-display text-lg font-semibold">Parrainages mensuels ({data.sponsorships.length})</h2>
            {data.sponsorships.length === 0 ? (
              <p className="mt-3 text-xs text-neutral-500">Aucun parrainage enregistré pour l&apos;instant.</p>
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

      {/* TAB: CMS (ADMINISTRATION — CREATE & UPDATE COMMUNITY ACTIONS) */}
      {tab === "cms" && (
        <div className="mt-8 space-y-6">
          {/* Edit Action Modal/Panel */}
          {editingAction && (
            <form onSubmit={saveActionUpdate} className="space-y-3 rounded-3xl border-2 border-[#E11D48] bg-white p-6 dark:bg-[#141417]">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-[#E11D48]">
                  Mettre à jour l&apos;action communautaire
                </h3>
                <button type="button" onClick={() => setEditingAction(null)} className="text-xs underline">
                  Annuler
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input value={editingAction.titleFr} onChange={(e) => setEditingAction({ ...editingAction, titleFr: e.target.value })} placeholder="Titre" className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
                <input value={editingAction.location} onChange={(e) => setEditingAction({ ...editingAction, location: e.target.value })} placeholder="Lieu" className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
                <input type="number" value={editingAction.beneficiariesCount} onChange={(e) => setEditingAction({ ...editingAction, beneficiariesCount: Number(e.target.value) })} placeholder="Nb bénéficiaires" className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
                <input value={editingAction.goodsDistributedFr} onChange={(e) => setEditingAction({ ...editingAction, goodsDistributedFr: e.target.value })} placeholder="Nature des dons" className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              </div>
              <textarea rows={2} value={editingAction.summaryFr} onChange={(e) => setEditingAction({ ...editingAction, summaryFr: e.target.value })} placeholder="Résumé" className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <textarea rows={4} value={editingAction.storyFr} onChange={(e) => setEditingAction({ ...editingAction, storyFr: e.target.value })} placeholder="Récit complet" className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <button type="submit" className="rounded-full bg-[#E11D48] px-6 py-2.5 text-xs font-semibold text-white">
                Enregistrer la mise à jour
              </button>
            </form>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Actions CRUD */}
            <form onSubmit={createAction} className="space-y-3 rounded-2xl border hairline bg-white p-5 dark:bg-[#141417]">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold">
                <Plus className="h-4 w-4 text-[#E11D48]" /> Nouvelle Action Communautaire
              </h3>
              <input required placeholder="Titre de l'action" value={newAction.titleFr} onChange={(e) => setNewAction({ ...newAction, titleFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <input required placeholder="Lieu" value={newAction.location} onChange={(e) => setNewAction({ ...newAction, location: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <input required type="number" placeholder="Bénéficiaires" value={newAction.beneficiariesCount} onChange={(e) => setNewAction({ ...newAction, beneficiariesCount: Number(e.target.value) })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <textarea required rows={3} placeholder="Description de l'action" value={newAction.summaryFr} onChange={(e) => setNewAction({ ...newAction, summaryFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <button type="submit" className="w-full rounded-full bg-[#0E0E10] py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]">
                Publier l&apos;action
              </button>
              <div className="space-y-2 border-t hairline pt-3">
                {data.actions.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium">{a.titleFr}</span>
                    <div className="flex shrink-0 items-center gap-2">
                      <button type="button" onClick={() => setEditingAction(a)} title="Modifier" className="text-neutral-500 hover:text-[#E11D48]"><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => deleteItem("/api/actions", a.id)} title="Supprimer" className="text-red-500 hover:text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </form>

            {/* Articles */}
            <form onSubmit={createArticle} className="space-y-3 rounded-2xl border hairline bg-white p-5 dark:bg-[#141417]">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold">
                <Plus className="h-4 w-4 text-[#E11D48]" /> Nouvel Article
              </h3>
              <input required placeholder="Titre" value={newArticle.titleFr} onChange={(e) => setNewArticle({ ...newArticle, titleFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <input required placeholder="Résumé court" value={newArticle.excerptFr} onChange={(e) => setNewArticle({ ...newArticle, excerptFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <textarea required rows={3} placeholder="Contenu" value={newArticle.contentFr} onChange={(e) => setNewArticle({ ...newArticle, contentFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <button type="submit" className="w-full rounded-full bg-[#0E0E10] py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]">
                Publier l&apos;article
              </button>
              <div className="space-y-1.5 border-t hairline pt-3">
                {data.articles.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-xs">
                    <span className="truncate pr-2">{a.titleFr}</span>
                    <button type="button" onClick={() => deleteItem("/api/articles", a.id)} className="text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </form>

            {/* Events */}
            <form onSubmit={createEvent} className="space-y-3 rounded-2xl border hairline bg-white p-5 dark:bg-[#141417]">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold">
                <Plus className="h-4 w-4 text-[#E11D48]" /> Nouvel Événement
              </h3>
              <input required placeholder="Titre" value={newEvent.titleFr} onChange={(e) => setNewEvent({ ...newEvent, titleFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <input required type="date" value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <textarea required rows={3} placeholder="Description" value={newEvent.descriptionFr} onChange={(e) => setNewEvent({ ...newEvent, descriptionFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
              <button type="submit" className="w-full rounded-full bg-[#0E0E10] py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]">
                Créer l&apos;événement
              </button>
              <div className="space-y-1.5 border-t hairline pt-3">
                {data.events.map((ev) => (
                  <div key={ev.id} className="flex items-center justify-between text-xs">
                    <span className="truncate pr-2">{ev.titleFr}</span>
                    <button type="button" onClick={() => deleteItem("/api/events", ev.id)} className="text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB: VOLUNTEERS */}
      {tab === "volunteers" && (
        <div className="mt-8 rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold">Candidatures bénévoles</h2>
            {canFinance && (
              <a href="/api/admin/export?type=volunteers" className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-[#0E0E10]">
                <Download className="h-3.5 w-3.5" /> Exporter CSV
              </a>
            )}
          </div>
          {data.volunteers.length === 0 ? (
            <p className="mt-4 text-xs text-neutral-500">Aucune candidature enregistrée pour l&apos;instant.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b hairline text-neutral-400">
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
                        <p className="text-neutral-500">{v.email} · {v.phone}</p>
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

      {/* TAB: MODERATION & MESSAGES */}
      {tab === "moderation" && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <MessageSquare className="h-4 w-4 text-[#E11D48]" /> Commentaires
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              {data.comments.length === 0 ? (
                <p className="text-neutral-500">Aucun commentaire.</p>
              ) : (
                data.comments.map((c) => (
                  <div key={c.id} className="rounded-xl border hairline p-3">
                    <p className="font-semibold">{c.authorName} — {c.article.titleFr}</p>
                    <p className="mt-1">{c.content}</p>
                    <div className="mt-2 flex gap-2">
                      {!c.approved && (
                        <button type="button" onClick={() => moderateComment(c.id, true)} className="rounded-full bg-emerald-600 px-3 py-1 font-semibold text-white">Approuver</button>
                      )}
                      <button type="button" onClick={() => deleteItem("/api/comments", c.id)} className="rounded-full bg-red-600/15 px-3 py-1 font-semibold text-red-600">Supprimer</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="font-display text-lg font-semibold">Messages de contact</h2>
            <div className="mt-4 space-y-3 text-xs">
              {data.messages.length === 0 ? (
                <p className="text-neutral-500">Aucun message reçu.</p>
              ) : (
                data.messages.map((m) => (
                  <div key={m.id} className="rounded-xl border hairline p-3">
                    <p className="font-semibold">{m.subject} — {m.name} ({m.email})</p>
                    <p className="mt-1 text-neutral-600 dark:text-neutral-400">{m.message}</p>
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
          <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="font-display text-lg font-semibold">Comptes & Rôles RBAC</h2>
            <div className="mt-4 space-y-2 text-xs">
              {data.users.map((u) => (
                <div key={u.id} className="flex items-center justify-between rounded-xl border hairline px-4 py-3">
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
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Activity className="h-4 w-4 text-[#E11D48]" /> Journal d&apos;activité (Audit)
            </h2>
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto text-xs">
              {data.auditLogs.map((log) => (
                <div key={log.id} className="rounded-xl border hairline px-3 py-2">
                  <p className="font-mono text-[11px] font-bold text-[#E11D48]">{log.action} · {log.entity}</p>
                  <p className="text-neutral-600 dark:text-neutral-400">{log.userEmail} {log.details ? `— ${log.details}` : ""}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
