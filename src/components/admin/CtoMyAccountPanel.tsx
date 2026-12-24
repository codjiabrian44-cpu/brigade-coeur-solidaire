"use client";

import React, { useState, useEffect } from "react";
import { KeyRound, Mail, CheckCircle2, ShieldCheck, Save } from "lucide-react";
import type { OverviewData } from "./types";

export function CtoMyAccountPanel({
  data,
  onRefresh,
}: {
  data: OverviewData;
  onRefresh: () => Promise<void>;
}) {
  const me = data.users.find((u) => u.id === data.session.userId);

  const [name, setName] = useState(me?.name || data.session.name);
  const [email, setEmail] = useState(me?.email || data.session.email);
  const [phone, setPhone] = useState(me?.phone || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingMe, setSavingMe] = useState(false);
  const [meNotice, setMeNotice] = useState("");
  const [meError, setMeError] = useState("");

  // Quick bulk email & password editor for all 10 roles
  const [roleDrafts, setRoleDrafts] = useState<
    Record<string, { email: string; password: string }>
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [bulkNotice, setBulkNotice] = useState("");
  const [bulkError, setBulkError] = useState("");

  useEffect(() => {
    if (me) {
      setName(me.name);
      setEmail(me.email);
      setPhone(me.phone || "");
    }
    const next: Record<string, { email: string; password: string }> = {};
    for (const u of data.users) {
      next[u.id] = { email: u.email, password: "" };
    }
    setRoleDrafts(next);
  }, [me, data.users]);

  const saveMyAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setMeNotice("");
    setMeError("");
    if (newPassword && newPassword.length < 6) {
      setMeError("Le nouveau mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setMeError("La confirmation du mot de passe ne correspond pas.");
      return;
    }
    setSavingMe(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: data.session.userId,
          name,
          email,
          phone,
          ...(newPassword.trim() ? { password: newPassword.trim() } : {}),
        }),
      });
      if (res.ok) {
        setNewPassword("");
        setConfirmPassword("");
        setMeNotice(
          newPassword
            ? "Votre email et votre mot de passe CTO ont été mis à jour immédiatement (session rafraîchie) !"
            : "Vos informations CTO ont été mises à jour immédiatement !"
        );
        await onRefresh();
      } else {
        const err = await res.json();
        setMeError(err.error || "Erreur lors de la mise à jour.");
      }
    } finally {
      setSavingMe(false);
    }
  };

  const saveSingleRoleCreds = async (userId: string, userName: string) => {
    const draft = roleDrafts[userId];
    if (!draft) return;
    setBulkNotice("");
    setBulkError("");
    if (draft.password && draft.password.trim().length < 6) {
      setBulkError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    setSavingId(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: userId,
          email: draft.email,
          ...(draft.password.trim() ? { password: draft.password.trim() } : {}),
        }),
      });
      if (res.ok) {
        setBulkNotice(
          `Identifiants enregistrés pour ${userName} (${draft.email})${
            draft.password.trim() ? " + nouveau mot de passe appliqué" : ""
          }.`
        );
        await onRefresh();
      } else {
        const err = await res.json();
        setBulkError(err.error || "Impossible de mettre à jour cet email (déjà utilisé ?).");
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Own CTO Account (Email + Password) */}
      <form
        onSubmit={saveMyAccount}
        className="space-y-5 rounded-2xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline pb-4">
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
              <KeyRound className="h-3.5 w-3.5" /> MON COMPTE CTO · IDENTIFIANTS PERSONNELS
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Modifier mon Email &amp; mon Mot de Passe
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Votre session reste active automatiquement après le changement, et vos nouveaux
              identifiants sont protégés contre tout redéploiement futur.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border hairline bg-[#FAF9F6] px-3 py-1 font-mono text-[10px] text-emerald-600 dark:bg-[#0C0C0E] dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Session protégée
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              Mon Nom affiché *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              Mon Email de connexion CTO *
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="mon-email@gmail.com"
              className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              Mon Téléphone
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+229 01 ..."
              className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 font-mono text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 border-t hairline pt-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              Nouveau mot de passe (min. 6 caractères)
            </label>
            <input
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Laisser vide pour garder l'actuel"
              className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              Confirmer le nouveau mot de passe
            </label>
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Retapez le nouveau mot de passe"
              className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
        </div>

        {meNotice && (
          <p className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {meNotice}
          </p>
        )}
        {meError && <p className="text-xs font-semibold text-[#E11D48]">{meError}</p>}

        <button
          type="submit"
          disabled={savingMe}
          className="inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#BE123C] disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {savingMe ? "Mise à jour..." : "Enregistrer mon email & mot de passe"}
        </button>
      </form>

      {/* 2. Fast Table to Change ALL 10 Bureau Emails & Passwords in 1 Place */}
      <div className="rounded-2xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]">
        <div className="border-b hairline pb-4">
          <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
            <Mail className="h-3.5 w-3.5" /> GESTION CENTRALISÉE DES EMAILS DU BUREAU
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold">
            Changer rapidement les emails &amp; mots de passe des 10 comptes
          </h3>
          <p className="mt-1 text-xs text-neutral-500">
            Remplacez ici les emails provisoires (@brigadecoeursolidaire.org) par les vraies
            adresses Gmail / personnelles de chaque responsable dès que vous le souhaitez.
          </p>
        </div>

        {bulkNotice && (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {bulkNotice}
          </p>
        )}
        {bulkError && (
          <p className="mt-4 rounded-xl border border-[#E11D48]/30 bg-[#E11D48]/10 px-4 py-2.5 text-xs font-semibold text-[#E11D48]">
            {bulkError}
          </p>
        )}

        <div className="mt-5 space-y-3">
          {data.users.map((u) => {
            const draft = roleDrafts[u.id] || { email: u.email, password: "" };
            return (
              <div
                key={u.id}
                className="grid items-center gap-3 rounded-xl border hairline bg-[#FAF9F6] p-3.5 lg:grid-cols-12 dark:bg-[#0C0C0E]"
              >
                <div className="lg:col-span-3">
                  <p className="truncate text-xs font-semibold">{u.name}</p>
                  <p className="font-mono text-[10px] text-[#E11D48]">{u.role}</p>
                </div>
                <div className="lg:col-span-4">
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) =>
                      setRoleDrafts({
                        ...roleDrafts,
                        [u.id]: { ...draft, email: e.target.value },
                      })
                    }
                    placeholder="Nouvel email"
                    className="w-full rounded-lg border hairline bg-white px-3 py-2 text-xs focus:border-[#E11D48] focus:outline-none dark:bg-[#141417]"
                  />
                </div>
                <div className="lg:col-span-3">
                  <input
                    type="password"
                    value={draft.password}
                    onChange={(e) =>
                      setRoleDrafts({
                        ...roleDrafts,
                        [u.id]: { ...draft, password: e.target.value },
                      })
                    }
                    placeholder="Nouveau mdp (optionnel)"
                    className="w-full rounded-lg border hairline bg-white px-3 py-2 text-xs focus:border-[#E11D48] focus:outline-none dark:bg-[#141417]"
                  />
                </div>
                <div className="lg:col-span-2">
                  <button
                    type="button"
                    disabled={savingId === u.id}
                    onClick={() => saveSingleRoleCreds(u.id, u.name)}
                    className="w-full rounded-full bg-[#0E0E10] px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-[#E11D48] disabled:opacity-50 dark:bg-white dark:text-[#0E0E10] dark:hover:bg-[#E11D48] dark:hover:text-white"
                  >
                    {savingId === u.id ? "..." : "Appliquer"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
