"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  UserPlus,
  Pencil,
  ArrowUpRight,
  CheckCircle2,
  X,
  Shield,
  Trash2,
} from "lucide-react";
import { ROLES_CATALOG, getRoleDef } from "@/lib/rbac";
import type { OverviewData, UserRecord } from "./types";

export function CtoUsersPanel({
  data,
  roleHref,
  onRefresh,
}: {
  data: OverviewData;
  roleHref: (slug: string) => string;
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<
    (UserRecord & { newPassword: string }) | null
  >(null);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "TREASURER",
    title: "",
    phone: "",
    password: "",
  });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const startEdit = (u: UserRecord) => {
    setNotice("");
    setError("");
    setEditing({ ...u, newPassword: "" });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          name: editing.name,
          email: editing.email,
          role: editing.role,
          title: editing.title || "",
          phone: editing.phone || "",
          active: editing.active,
          ...(editing.newPassword.trim() ? { password: editing.newPassword.trim() } : {}),
        }),
      });
      if (res.ok) {
        setNotice(`Poste attribué / mis à jour pour ${editing.name}.`);
        setEditing(null);
        await onRefresh();
      } else {
        const err = await res.json();
        setError(err.error || "Erreur lors de la mise à jour.");
      }
    } finally {
      setSaving(false);
    }
  };

  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      if (res.ok) {
        setNotice(`Nouveau compte créé pour ${newUser.name}.`);
        setNewUser({
          name: "",
          email: "",
          role: "TREASURER",
          title: "",
          phone: "",
          password: "",
        });
        setCreating(false);
        await onRefresh();
      } else {
        const err = await res.json();
        setError(err.error || "Impossible de créer le compte.");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async (id: string, name: string) => {
    if (id === data.session.userId) return;
    const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice(`Compte « ${name} » supprimé.`);
      await onRefresh();
    }
  };

  const isPlaceholder = (name: string) =>
    name.toLowerCase().includes("poste à pourvoir") ||
    name.toLowerCase().includes("à attribuer");

  return (
    <div className="space-y-6">
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#E11D48]/30 bg-[#E11D48]/10 px-4 py-3 text-xs font-semibold text-[#E11D48]">
          {error}
        </div>
      )}

      {/* Inline Assignment Editor Drawer */}
      {editing && (
        <form
          onSubmit={saveEdit}
          className="space-y-5 rounded-2xl border-2 border-[#E11D48] bg-white p-6 dark:bg-[#141417]"
        >
          <div className="flex items-center justify-between border-b hairline pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#E11D48]">
                ATTRIBUTION NOMINATIVE &amp; DROITS RBAC
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold">
                Modifier : {editing.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border hairline p-1.5 hover:border-[#E11D48]"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] uppercase text-neutral-500">
                Nom &amp; Prénom réels *
              </label>
              <input
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="Ex. KOUASSI Jean-Luc"
                className="mt-1 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-neutral-500">
                Email de connexion *
              </label>
              <input
                required
                type="email"
                value={editing.email}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                className="mt-1 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-neutral-500">
                Rôle attribué (10 rôles officiels) *
              </label>
              <select
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                className="mt-1 w-full rounded-xl border hairline bg-white px-3.5 py-2.5 text-sm dark:bg-[#0C0C0E]"
              >
                {ROLES_CATALOG.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.index} — {r.titleFr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-neutral-500">
                Intitulé affiché
              </label>
              <input
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Ex. Trésorier Général"
                className="mt-1 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-neutral-500">
                Téléphone (MTN / Celtiis / WhatsApp)
              </label>
              <input
                value={editing.phone || ""}
                onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                placeholder="+229 01 ..."
                className="mt-1 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 font-mono text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-neutral-500">
                Nouveau mot de passe (optionnel)
              </label>
              <input
                type="password"
                value={editing.newPassword}
                onChange={(e) => setEditing({ ...editing, newPassword: e.target.value })}
                placeholder="Laisser vide pour ne pas changer"
                className="mt-1 w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t hairline pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                className="h-4 w-4 accent-[#E11D48]"
              />
              Compte actif (autorisé à se connecter)
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border hairline px-5 py-2 text-xs font-semibold"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#E11D48] px-6 py-2 text-xs font-semibold text-white hover:bg-[#BE123C] disabled:opacity-50"
              >
                {saving ? "Enregistrement..." : "Valider l'attribution"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* 10-Role Organigramme Cards */}
      <div className="min-w-0 rounded-2xl border hairline bg-white p-5 sm:p-8 dark:bg-[#141417]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b hairline pb-5">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
              CONSOLES DES 10 RÔLES DU BUREAU EXÉCUTIF
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Organigramme &amp; Attribution des Comptes
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Cliquez sur « Attribuer / Modifier » dès qu&apos;un membre rejoint un poste pour
              renseigner son nom, son email et son mot de passe sans toucher au code.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full bg-[#0E0E10] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10] dark:hover:bg-[#E11D48] dark:hover:text-white"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Ajouter un compte
          </button>
        </div>

        {creating && (
          <form
            onSubmit={createAccount}
            className="mt-6 space-y-4 rounded-2xl border hairline bg-[#FAF9F6] p-5 dark:bg-[#0C0C0E]"
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#E11D48]">
              CRÉER UN COMPTE ADDITIONNEL (EX. ADJOINT DE PÔLE)
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                required
                placeholder="Nom complet *"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="rounded-xl border hairline bg-white px-3.5 py-2 text-xs dark:bg-[#141417]"
              />
              <input
                required
                type="email"
                placeholder="Email *"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="rounded-xl border hairline bg-white px-3.5 py-2 text-xs dark:bg-[#141417]"
              />
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="rounded-xl border hairline bg-white px-3.5 py-2 text-xs dark:bg-[#141417]"
              >
                {ROLES_CATALOG.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.index} — {r.shortLabel}
                  </option>
                ))}
              </select>
              <input
                placeholder="Intitulé du poste"
                value={newUser.title}
                onChange={(e) => setNewUser({ ...newUser, title: e.target.value })}
                className="rounded-xl border hairline bg-white px-3.5 py-2 text-xs dark:bg-[#141417]"
              />
              <input
                placeholder="Téléphone"
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                className="rounded-xl border hairline bg-white px-3.5 py-2 text-xs dark:bg-[#141417]"
              />
              <input
                required
                type="password"
                minLength={6}
                placeholder="Mot de passe (min 6 car.) *"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="rounded-xl border hairline bg-white px-3.5 py-2 text-xs dark:bg-[#141417]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="rounded-full border hairline px-4 py-2 text-xs font-semibold"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#E11D48] px-5 py-2 text-xs font-semibold text-white"
              >
                Créer le compte
              </button>
            </div>
          </form>
        )}

        {/* Matrix Grid of All 10 Official Roles + Assigned Accounts */}
        <div className="mt-6 grid min-w-0 gap-4 md:grid-cols-2">
          {ROLES_CATALOG.map((roleDef) => {
            const roleUsers = data.users.filter(
              (u) => getRoleDef(u.role).code === roleDef.code
            );
            return (
              <div
                key={roleDef.code}
                className="flex min-w-0 flex-col justify-between rounded-2xl border hairline bg-[#FAF9F6] p-4 transition hover:border-[#0E0E10]/30 sm:p-5 dark:bg-[#0C0C0E] dark:hover:border-white/25"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 font-mono text-xs font-bold text-[#E11D48]">
                        {roleDef.index}
                      </span>
                      <span className="truncate font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                        {roleDef.poleFr}
                      </span>
                    </div>
                    <Link
                      href={roleHref(roleDef.slug)}
                      className="inline-flex items-center gap-1 rounded-full border hairline bg-white px-2.5 py-1 font-mono text-[10px] font-semibold transition hover:border-[#E11D48] hover:text-[#E11D48] dark:bg-[#141417]"
                    >
                      Ouvrir <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-semibold leading-snug">
                    {roleDef.titleFr}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] text-neutral-400">
                    Route dédiée : /{roleDef.slug} · {roleDef.permissions.length} droits RBAC
                  </p>

                  <div className="mt-4 space-y-2 border-t hairline pt-3">
                    {roleUsers.length === 0 ? (
                      <p className="text-xs italic text-neutral-500">
                        Aucun compte lié à ce rôle.
                      </p>
                    ) : (
                      roleUsers.map((u) => {
                        const vacant = isPlaceholder(u.name);
                        return (
                          <div
                            key={u.id}
                            className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border hairline bg-white px-3 py-2.5 sm:flex-nowrap dark:bg-[#141417]"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`h-2 w-2 shrink-0 rounded-full ${
                                    !u.active
                                      ? "bg-neutral-400"
                                      : vacant
                                        ? "bg-amber-500"
                                        : "bg-emerald-500"
                                  }`}
                                />
                                <p className="truncate text-xs font-semibold">
                                  {u.name}
                                </p>
                              </div>
                              <p className="mt-0.5 truncate font-mono text-[10px] text-neutral-500">
                                {u.email} {u.phone ? `· ${u.phone}` : ""}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => startEdit(u)}
                                className="inline-flex items-center gap-1 rounded-lg border hairline px-2.5 py-1 text-[11px] font-semibold transition hover:border-[#E11D48] hover:text-[#E11D48]"
                              >
                                <Pencil className="h-3 w-3" />
                                {vacant ? "Attribuer" : "Modifier"}
                              </button>
                              {u.id !== data.session.userId && roleUsers.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => deleteAccount(u.id, u.name)}
                                  className="rounded-lg border hairline p-1 text-red-500 hover:border-red-500"
                                  title="Supprimer ce compte"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 font-mono text-[10px] text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    {roleUsers.some((u) => !isPlaceholder(u.name))
                      ? "Poste nominatif attribué"
                      : "Prêt à attribuer"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
