"use client";

import React, { useState } from "react";
import { Download, Plus, Check } from "lucide-react";
import type { OverviewData } from "./types";

export function TreasurerContributionsPanel({
  data,
  onRefresh,
}: {
  data: OverviewData;
  onRefresh: () => Promise<void>;
}) {
  const [newMember, setNewMember] = useState({ fullName: "", phone: "", pole: "TERRAIN" });
  const [notice, setNotice] = useState("");

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    const res = await fetch("/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newMember),
    });
    if (res.ok) {
      setNewMember({ fullName: "", phone: "", pole: "TERRAIN" });
      setNotice("Membre ajouté au registre des cotisations (500 FCFA / semaine).");
      await onRefresh();
    }
  };

  const record500 = async (memberId: string, fullName: string) => {
    const res = await fetch("/api/contributions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId, amount: 500, paymentMethod: "MOBILE_MONEY" }),
    });
    if (res.ok) {
      setNotice(`+500 FCFA enregistrés pour ${fullName}.`);
      await onRefresh();
    }
  };

  const validatePending = async (id: string) => {
    await fetch("/api/contributions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "PAID" }),
    });
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Add Volunteer to 500 FCFA Weekly Ledger */}
      <form
        onSubmit={addMember}
        className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]"
      >
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E11D48]">
          AJOUTER UN MEMBRE BÉNÉVOLE AU SUIVI (500 FCFA / SEMAINE)
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            required
            placeholder="Nom complet *"
            value={newMember.fullName}
            onChange={(e) => setNewMember({ ...newMember, fullName: e.target.value })}
            className="rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs"
          />
          <input
            placeholder="Téléphone"
            value={newMember.phone}
            onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
            className="rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs"
          />
          <select
            value={newMember.pole}
            onChange={(e) => setNewMember({ ...newMember, pole: e.target.value })}
            className="rounded-xl border hairline bg-white px-3 py-2 text-xs dark:bg-[#0C0C0E]"
          >
            <option value="TERRAIN">Pôle Terrain</option>
            <option value="COMMUNICATION">Pôle Communication</option>
            <option value="ADMINISTRATION">Pôle Administration</option>
            <option value="FINANCES">Pôle Finances</option>
            <option value="INNOVATION">Pôle Innovation</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </div>
        {notice && <p className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">{notice}</p>}
      </form>

      {/* Ledger Table */}
      <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold">
              Registre des Cotisations Hebdomadaires (500 F / sem.)
            </h2>
            <p className="text-xs text-neutral-500">
              Total encaissé :{" "}
              <strong className="text-[#E11D48]">
                {data.stats.totalWeeklyContributions.toLocaleString("fr-FR")} FCFA
              </strong>
            </p>
          </div>
          <a
            href="/api/admin/export?type=contributions"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
          >
            <Download className="h-3.5 w-3.5" /> Exporter CSV / Excel
          </a>
        </div>

        {data.members.length === 0 ? (
          <p className="mt-5 text-xs text-neutral-500">
            Ajoutez vos membres bénévoles ci-dessus pour suivre qui a payé et combien chacun a versé.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                  <th className="py-2 pr-3">Membre & Pôle</th>
                  <th className="py-2 pr-3">Semaines payées</th>
                  <th className="py-2 pr-3">Total versé</th>
                  <th className="py-2">Encaissement</th>
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {data.members.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{m.fullName}</p>
                      <p className="text-neutral-500">{m.phone || m.email} · {m.pole || "Bénévole"}</p>
                    </td>
                    <td className="py-3 pr-3 font-mono font-semibold">{m.weeksPaid} sem.</td>
                    <td className="py-3 pr-3 font-mono font-bold text-[#E11D48]">
                      {m.totalPaid.toLocaleString("fr-FR")} FCFA
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => record500(m.id, m.fullName)}
                          className="rounded-full bg-[#E11D48] px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#BE123C]"
                        >
                          + Encaisser 500 F
                        </button>
                        {m.pendingContributions.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => validatePending(p.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white"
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
    </div>
  );
}
