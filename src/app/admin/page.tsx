"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, ShieldCheck } from "lucide-react";
import { ROLES_CATALOG, getRoleDef } from "@/lib/rbac";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";

const DEV_ACCOUNTS: Record<string, { email: string; holder: string }> = {
  CTO: { email: "cto@brigadecoeursolidaire.org", holder: "Brian CODJIA" },
  PRESIDENT: { email: "president@brigadecoeursolidaire.org", holder: "AFFO Abdul-Shafik" },
  VICE_PRESIDENT: { email: "vice-presidente@brigadecoeursolidaire.org", holder: "AWUTEY Kafuy" },
  TREASURER: { email: "tresorier@brigadecoeursolidaire.org", holder: "Poste à attribuer" },
  ADMINISTRATION: { email: "administration@brigadecoeursolidaire.org", holder: "Poste à attribuer" },
  COMMUNICATION: { email: "communication@brigadecoeursolidaire.org", holder: "AWUTEY Chadia" },
  FIELD_LOGISTICS: { email: "terrain@brigadecoeursolidaire.org", holder: "Poste à attribuer" },
  PARTNERSHIPS: { email: "partenariats@brigadecoeursolidaire.org", holder: "Poste à attribuer" },
  VOLUNTEER_MANAGER: { email: "benevoles@brigadecoeursolidaire.org", holder: "Poste à attribuer" },
  AUDITOR: { email: "audit@brigadecoeursolidaire.org", holder: "Poste à attribuer" },
};

export default function AdminLoginGatewayPage() {
  const router = useRouter();
  const { data, loading, roleHref } = useAdminWorkspace();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && data) {
      const def = getRoleDef(data.session.role);
      router.replace(roleHref(def.slug));
    }
  }, [loading, data, router, roleHref]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.error || "Identifiants invalides.");
        return;
      }
      const json = await res.json();
      const def = getRoleDef(json.user.role);
      router.replace(roleHref(def.slug));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || data) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 py-24 text-center">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#E11D48] border-t-transparent" />
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-500">
          Redirection vers votre espace dédié...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] border-t hairline bg-[#FAF9F6] py-12 dark:bg-[#0C0C0E] sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Editorial Governance Presentation */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border hairline bg-white px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48] dark:bg-[#141417]">
              <ShieldCheck className="h-3.5 w-3.5" />
              ACCÈS PRIVÉ · BUREAU EXÉCUTIF (10 RÔLES)
            </div>
            <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              Portail de Gouvernance{" "}
              <span className="text-[#E11D48]">Brigade Cœur Solidaire</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Cet espace est strictement réservé aux membres habilités du Bureau Exécutif. Dès la
              connexion, chaque responsable est dirigé automatiquement vers sa propre interface
              métier selon son rôle RBAC. Les visiteurs et donateurs publics n&apos;ont aucun compte
              à créer.
            </p>

            {/* Architectural Index of the 10 Dedicated Role Workspaces */}
            <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
              <div className="flex items-center justify-between border-b hairline pb-3">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  ARCHITECTURE DES 10 ESPACES DÉDIÉS
                </p>
                <span className="font-mono text-[10px] text-[#E11D48]">
                  Phase pré-AG Constitutive
                </span>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {ROLES_CATALOG.map((r) => (
                  <div
                    key={r.code}
                    className="flex items-center justify-between rounded-xl border hairline bg-[#FAF9F6] px-3 py-2 text-xs dark:bg-[#0C0C0E]"
                  >
                    <span className="truncate">
                      <span className="mr-2 font-mono text-[10px] font-bold text-[#E11D48]">
                        {r.index}
                      </span>
                      <span className="font-medium">{r.shortLabel}</span>
                    </span>
                    <span className="font-mono text-[10px] text-neutral-400">/{r.slug}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Crisp Tactile Login Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border hairline bg-[#FAF9F6] dark:bg-[#0C0C0E]">
                  <Lock className="h-4 w-4 text-[#E11D48]" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold">Connexion Bureau</h2>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                    Session chiffrée HttpOnly
                  </p>
                </div>
              </div>

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    Email officiel du rôle
                  </label>
                  <input
                    required
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="cto@brigadecoeursolidaire.org"
                    className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    Mot de passe
                  </label>
                  <input
                    required
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="rounded-xl border border-[#E11D48]/30 bg-[#E11D48]/10 px-3.5 py-2 text-xs font-semibold text-[#E11D48]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0E0E10] py-3 text-xs font-semibold text-white transition hover:bg-[#E11D48] disabled:opacity-50 dark:bg-white dark:text-[#0E0E10] dark:hover:bg-[#E11D48] dark:hover:text-white"
                >
                  {submitting ? "Authentification..." : "Ouvrir mon espace rôle"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>

              {process.env.NODE_ENV !== "production" && (
                <div className="mt-6 border-t hairline pt-5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#E11D48]">
                    Pré-remplissage rapide (dev · mdp : Solidarite2026!)
                  </p>
                  <div className="mt-2.5 grid max-h-56 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                    {ROLES_CATALOG.map((r) => {
                      const acc = DEV_ACCOUNTS[r.code];
                      return (
                        <button
                          key={r.code}
                          type="button"
                          onClick={() => {
                            setEmail(acc.email);
                            setPassword("Solidarite2026!");
                          }}
                          className="rounded-lg border hairline bg-[#FAF9F6] px-2.5 py-1.5 text-left transition hover:border-[#E11D48] dark:bg-[#0C0C0E]"
                        >
                          <p className="truncate text-[11px] font-semibold">
                            <span className="mr-1 font-mono text-[10px] text-[#E11D48]">
                              {r.index}
                            </span>
                            {r.shortLabel}
                          </p>
                          <p className="truncate font-mono text-[9px] text-neutral-500">
                            {acc.holder}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
