"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Award, Download, LogOut, CheckCircle2, Lock, Heart, Calendar } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionIndex } from "@/components/MotionPrimitives";

interface MemberDashboard {
  member: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    memberType: string;
    pole: string | null;
    createdAt: string;
  };
  donations: {
    id: string;
    receiptNumber: string;
    type: string;
    amount: number;
    createdAt: string;
  }[];
  sponsorships: {
    id: string;
    reference: string;
    program: string;
    monthlyAmount: number;
    status: string;
  }[];
  eventRegistrations: {
    id: string;
    event: { titleFr: string; date: string; location: string };
  }[];
  volunteerStatus: string | null;
  contributions: {
    id: string;
    weekLabel: string;
    amount: number;
    paymentMethod: string;
    status: string;
    paidAt: string;
  }[];
  totalWeeklyPaid: number;
  weeksPaidCount: number;
  badges: {
    id: string;
    titleFr: string;
    titleEn: string;
    descFr: string;
    descEn: string;
    unlocked: boolean;
  }[];
}

export default function MemberSpacePage() {
  const { t } = useI18n();
  const [data, setData] = useState<MemberDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    memberType: "VOLUNTEER",
    pole: "TERRAIN",
    weeklyCommitment: true,
  });
  const [error, setError] = useState("");
  const [contribNotice, setContribNotice] = useState("");

  const declareWeeklyPayment = async () => {
    setContribNotice("");
    const res = await fetch("/api/contributions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 500, paymentMethod: "MOBILE_MONEY" }),
    });
    if (res.ok) {
      setContribNotice("Versement de 500 FCFA déclaré ! En attente de validation par le Trésorier.");
      await loadProfile();
    }
  };

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/member/me");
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
    loadProfile();
  }, [loadProfile]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const endpoint = mode === "login" ? "/api/member/login" : "/api/member/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const out = await res.json();
    if (!res.ok) {
      setError(out.error || "Erreur d'authentification.");
    } else {
      await loadProfile();
    }
  };

  const logout = async () => {
    await fetch("/api/member/logout", { method: "POST" });
    setData(null);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center font-mono text-xs text-neutral-500">
        {t("Chargement de votre espace membre...", "Loading member space...")}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <SectionIndex index="01" label={t("ESPACE MEMBRE", "MEMBER SPACE")} />
        <div className="mt-6 rounded-3xl border hairline bg-white p-7 sm:p-8 dark:bg-[#141417]">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#E11D48]" />
            <h1 className="font-display text-2xl font-semibold">
              {mode === "login"
                ? t("Connexion Membre", "Member Sign In")
                : t("Créer mon compte", "Create Member Account")}
            </h1>
          </div>
          <p className="mt-1.5 text-xs text-neutral-500">
            {t(
              "Suivez votre engagement, vos reçus, vos badges et téléchargez votre certificat officiel de bénévolat.",
              "Track your impact, receipts, badges, and download your official volunteer certificate."
            )}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border hairline p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`rounded-lg py-2 transition ${
                mode === "login"
                  ? "bg-[#0E0E10] text-white dark:bg-white dark:text-[#0E0E10]"
                  : "text-neutral-500"
              }`}
            >
              {t("Connexion", "Sign In")}
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`rounded-lg py-2 transition ${
                mode === "register"
                  ? "bg-[#0E0E10] text-white dark:bg-white dark:text-[#0E0E10]"
                  : "text-neutral-500"
              }`}
            >
              {t("Inscription", "Register")}
            </button>
          </div>

          <form onSubmit={handleAuth} className="mt-5 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="font-mono text-[10px] uppercase text-neutral-500">
                    {t("Nom complet *", "Full Name *")}
                  </label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-mono text-[10px] uppercase text-neutral-500">Profil</label>
                    <select
                      value={form.memberType}
                      onChange={(e) => setForm({ ...form, memberType: e.target.value })}
                      className="mt-1 w-full rounded-xl border hairline bg-white px-3 py-2.5 text-xs dark:bg-[#0C0C0E]"
                    >
                      <option value="VOLUNTEER">Bénévole</option>
                      <option value="DONOR">Donateur / Parrain</option>
                      <option value="BOTH">Les deux</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-neutral-500">Pôle</label>
                    <select
                      value={form.pole}
                      onChange={(e) => setForm({ ...form, pole: e.target.value })}
                      className="mt-1 w-full rounded-xl border hairline bg-white px-3 py-2.5 text-xs dark:bg-[#0C0C0E]"
                    >
                      <option value="TERRAIN">Terrain</option>
                      <option value="COMMUNICATION">Communication</option>
                      <option value="FINANCES">Finances</option>
                      <option value="INNOVATION">Innovation</option>
                    </select>
                  </div>
                </div>
                <label className="flex items-start gap-2.5 rounded-xl bg-[#FFF1F2] p-3 text-xs text-neutral-800 dark:bg-[#E11D48]/10 dark:text-neutral-200">
                  <input
                    type="checkbox"
                    required
                    checked={form.weeklyCommitment}
                    onChange={(e) => setForm({ ...form, weeklyCommitment: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-[#E11D48]"
                  />
                  <span>
                    {t(
                      "Je m'engage à verser la cotisation solidaire hebdomadaire de 500 FCFA chaque semaine (suivie par le Trésorier).",
                      "I commit to contributing the 500 XOF weekly solidarity due (tracked by the Treasurer)."
                    )}
                  </span>
                </label>
              </>
            )}

            <div>
              <label className="font-mono text-[10px] uppercase text-neutral-500">Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase text-neutral-500">
                {t("Mot de passe (min. 6 caractères) *", "Password (min. 6 chars) *")}
              </label>
              <input
                required
                type="password"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="mt-1 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-medium text-[#E11D48]">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-full bg-[#E11D48] py-3 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
            >
              {mode === "login" ? t("Se connecter", "Sign In") : t("Créer mon espace", "Create Account")}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 rounded-3xl bg-[#0E0E10] p-7 text-white sm:flex-row sm:items-center sm:p-9">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E11D48]">
            {data.member.memberType} {data.member.pole ? `· PÔLE ${data.member.pole}` : ""}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold">{data.member.fullName}</h1>
          <p className="mt-1 text-xs text-neutral-400">{data.member.email}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="/api/member/certificate"
            className="inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#BE123C]"
          >
            <Download className="h-3.5 w-3.5" />
            {t("Certificat d'engagement PDF", "Engagement Certificate PDF")}
          </a>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold hover:bg-white hover:text-[#0E0E10]"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t("Déconnexion", "Sign Out")}
          </button>
        </div>
      </div>

      {/* Weekly 500 FCFA Contribution Tracker */}
      <section className="mt-10 rounded-3xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E11D48]">
              {t("COTISATION HEBDOMADAIRE OBLIGATOIRE · 500 FCFA / SEMAINE", "WEEKLY SOLIDARITY DUE · 500 XOF / WEEK")}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              {(data.totalWeeklyPaid || 0).toLocaleString("fr-FR")} FCFA{" "}
              <span className="text-sm font-normal text-neutral-500">
                ({data.weeksPaidCount || 0} {t("semaines validées", "weeks validated")})
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={declareWeeklyPayment}
            className="inline-flex items-center justify-center rounded-full bg-[#E11D48] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
          >
            {t("+ Déclarer mes 500 FCFA de la semaine", "+ Declare 500 XOF for this week")}
          </button>
        </div>
        {contribNotice && (
          <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
            {contribNotice}
          </p>
        )}
        {(data.contributions || []).length > 0 && (
          <div className="mt-5 divide-y hairline border-t hairline text-xs">
            {data.contributions.slice(0, 8).map((c) => (
              <div key={c.id} className="flex items-center justify-between py-2.5">
                <span className="font-mono font-semibold">{c.weekLabel}</span>
                <span>{c.amount.toLocaleString("fr-FR")} FCFA</span>
                <span className={`font-mono text-[10px] font-semibold uppercase ${c.status === "PAID" ? "text-emerald-600" : "text-amber-600"}`}>
                  {c.status === "PAID" ? t("Validé", "Validated") : t("En attente", "Pending")}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recognition Badges */}
      <section className="mt-12">
        <SectionIndex index="01" label={t("BADGES DE RECONNAISSANCE", "RECOGNITION BADGES")} />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-5 ${
                b.unlocked
                  ? "border-[#E11D48]/50 bg-white dark:bg-[#141417]"
                  : "hairline bg-white/50 opacity-55 dark:bg-[#141417]/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <Award className={`h-5 w-5 ${b.unlocked ? "text-[#E11D48]" : "text-neutral-400"}`} />
                <span className="font-mono text-[10px] uppercase">
                  {b.unlocked ? t("Débloqué", "Unlocked") : t("Verrouillé", "Locked")}
                </span>
              </div>
              <h2 className="mt-4 font-display text-base font-semibold">
                {t(b.titleFr, b.titleEn)}
              </h2>
              <p className="mt-1 text-xs text-neutral-500">{t(b.descFr, b.descEn)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Participation History */}
      <section className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-neutral-400">
              <Heart className="h-3.5 w-3.5 text-[#E11D48]" />
              {t("HISTORIQUE DE VOS DONS & PARRAINAGES", "YOUR DONATIONS & SPONSORSHIPS")}
            </p>
            <Link href="/faire-un-don" className="font-mono text-[10px] font-semibold text-[#E11D48] hover:underline">
              + {t("Donner", "Donate")}
            </Link>
          </div>
          {data.donations.length === 0 && data.sponsorships.length === 0 ? (
            <p className="mt-4 text-xs text-neutral-500">
              {t("Aucune contribution liée à cet email pour l'instant.", "No contributions linked to this email yet.")}
            </p>
          ) : (
            <div className="mt-4 divide-y hairline text-xs">
              {data.donations.map((d) => (
                <div key={d.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-mono font-semibold text-[#E11D48]">{d.receiptNumber}</p>
                    <p className="text-neutral-500">{d.type === "CASH" ? `${d.amount.toLocaleString("fr-FR")} FCFA` : "Don en nature"}</p>
                  </div>
                  <a href={`/api/donations/${d.id}/receipt`} className="font-mono text-[11px] font-semibold hover:text-[#E11D48]">
                    PDF ↓
                  </a>
                </div>
              ))}
              {data.sponsorships.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-mono font-semibold">{s.reference} · {s.program}</p>
                    <p className="text-neutral-500">{s.monthlyAmount.toLocaleString("fr-FR")} FCFA / mois</p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-600">
                    <CheckCircle2 className="h-3 w-3" /> {s.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-neutral-400">
              <Calendar className="h-3.5 w-3.5 text-[#E11D48]" />
              {t("ÉVÉNEMENTS & STATUT BÉNÉVOLE", "EVENTS & VOLUNTEER STATUS")}
            </p>
            <Link href="/benevolat" className="font-mono text-[10px] font-semibold text-[#E11D48] hover:underline">
              {t("Bénévolat", "Volunteer")} ↗
            </Link>
          </div>
          {data.volunteerStatus && (
            <p className="mt-4 rounded-xl bg-[#FFF1F2] px-4 py-2.5 text-xs font-medium text-[#E11D48] dark:bg-[#E11D48]/10">
              {t("Statut candidature bénévole :", "Volunteer application status:")}{" "}
              <strong>{data.volunteerStatus}</strong>
            </p>
          )}
          {data.eventRegistrations.length === 0 ? (
            <p className="mt-4 text-xs text-neutral-500">
              {t("Aucune inscription à un événement pour le moment.", "No event registrations yet.")}
            </p>
          ) : (
            <div className="mt-4 divide-y hairline text-xs">
              {data.eventRegistrations.map((r) => (
                <div key={r.id} className="py-3">
                  <p className="font-semibold">{r.event.titleFr}</p>
                  <p className="text-neutral-500">{r.event.location}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
