"use client";

import React, { useState } from "react";
import { Plus, Check, X, Download, Trash2 } from "lucide-react";
import type { OverviewData } from "./types";

const CATEGORIES = [
  "VIVRES",
  "VETEMENTS",
  "FOURNITURES",
  "HYGIENE",
  "TRANSPORT",
  "COMMUNICATION",
  "ADMINISTRATION",
];

export function ExpensesPanel({
  data,
  canCreate,
  canApprove,
  onRefresh,
}: {
  data: OverviewData;
  canCreate: boolean;
  canApprove: boolean;
  onRefresh: () => Promise<void>;
}) {
  const [form, setForm] = useState({
    title: "",
    category: "VIVRES",
    amount: "",
    beneficiary: "Orphelinat La Cité des Anges",
    receiptRef: "",
    notes: "",
  });
  const [notice, setNotice] = useState("");

  const createExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: Number(form.amount) }),
    });
    if (res.ok) {
      setForm({
        title: "",
        category: "VIVRES",
        amount: "",
        beneficiary: "Orphelinat La Cité des Anges",
        receiptRef: "",
        notes: "",
      });
      setNotice("Dépense enregistrée dans le grand livre (soumise à double signature).");
      await onRefresh();
    }
  };

  const setStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    await fetch("/api/expenses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await onRefresh();
  };

  const deleteExpense = async (id: string) => {
    await fetch(`/api/expenses?id=${id}`, { method: "DELETE" });
    await onRefresh();
  };

  const pendingCount = data.expenses.filter((e) => e.status === "PENDING").length;

  return (
    <div className="space-y-6">
      {canCreate && (
        <form
          onSubmit={createExpense}
          className="space-y-4 rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]"
        >
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
              SAISIE DES DÉPENSES &amp; JUSTIFICATIFS
            </p>
            <h3 className="mt-1 flex items-center gap-2 font-display text-xl font-semibold">
              <Plus className="h-4 w-4 text-[#E11D48]" /> Enregistrer une dépense
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Conformément au Règlement Intérieur pré-AG, les décaissements sont soumis à validation
              par double signature (Président / Vice-Présidente / CTO).
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              required
              placeholder="Libellé de la dépense *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-xl border hairline bg-white px-3.5 py-2.5 text-xs dark:bg-[#0C0C0E]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              required
              type="number"
              min={100}
              placeholder="Montant (FCFA) *"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 font-mono text-xs"
            />
            <input
              placeholder="Bénéficiaire / Fournisseur"
              value={form.beneficiary}
              onChange={(e) => setForm({ ...form, beneficiary: e.target.value })}
              className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
            />
            <input
              placeholder="Référence facture / reçu"
              value={form.receiptRef}
              onChange={(e) => setForm({ ...form, receiptRef: e.target.value })}
              className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 font-mono text-xs"
            />
            <input
              placeholder="Remarque / justificatif"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
            />
          </div>
          {notice && (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {notice}
            </p>
          )}
          <button
            type="submit"
            className="rounded-full bg-[#0E0E10] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
          >
            Soumettre la dépense
          </button>
        </form>
      )}

      <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold">
              Registre des Dépenses ({data.expenses.length})
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Approuvées :{" "}
              <strong className="text-[#E11D48]">
                {data.stats.totalApprovedExpenses.toLocaleString("fr-FR")} FCFA
              </strong>{" "}
              · En attente de double signature : <strong>{pendingCount}</strong>
            </p>
          </div>
          <a
            href="/api/admin/export?type=expenses"
            className="inline-flex items-center gap-1.5 rounded-full border hairline px-4 py-2 text-xs font-semibold transition hover:border-[#E11D48] hover:text-[#E11D48]"
          >
            <Download className="h-3.5 w-3.5" /> Exporter CSV
          </a>
        </div>

        {data.expenses.length === 0 ? (
          <p className="mt-5 text-xs text-neutral-500">
            Aucune dépense enregistrée pour le moment.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                  <th className="py-2.5 pr-3">Libellé &amp; Bénéficiaire</th>
                  <th className="py-2.5 pr-3">Catégorie</th>
                  <th className="py-2.5 pr-3">Montant</th>
                  <th className="py-2.5 pr-3">Statut</th>
                  {canApprove && <th className="py-2.5">Double Signature</th>}
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {data.expenses.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{ex.title}</p>
                      <p className="text-[11px] text-neutral-500">
                        {ex.beneficiary || "—"} {ex.receiptRef ? `· Réf ${ex.receiptRef}` : ""}
                      </p>
                      <p className="font-mono text-[10px] text-neutral-400">
                        Saisi par {ex.recordedBy}
                        {ex.approvedBy ? ` · Validé par ${ex.approvedBy}` : ""}
                      </p>
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px]">{ex.category}</td>
                    <td className="py-3 pr-3 font-mono font-bold">
                      {ex.amount.toLocaleString("fr-FR")} F
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                          ex.status === "APPROVED"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : ex.status === "REJECTED"
                              ? "bg-red-500/15 text-red-600 dark:text-red-400"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {ex.status === "APPROVED"
                          ? "APPROUVÉE"
                          : ex.status === "REJECTED"
                            ? "REJETÉE"
                            : "EN ATTENTE"}
                      </span>
                    </td>
                    {canApprove && (
                      <td className="py-3">
                        <div className="flex items-center gap-1.5">
                          {ex.status !== "APPROVED" && (
                            <button
                              type="button"
                              onClick={() => setStatus(ex.id, "APPROVED")}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                            >
                              <Check className="h-3 w-3" /> Approuver
                            </button>
                          )}
                          {ex.status !== "REJECTED" && (
                            <button
                              type="button"
                              onClick={() => setStatus(ex.id, "REJECTED")}
                              className="inline-flex items-center gap-1 rounded-full border hairline px-2.5 py-1 text-[11px] font-semibold text-red-500 hover:border-red-500"
                            >
                              <X className="h-3 w-3" /> Rejeter
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteExpense(ex.id)}
                            className="rounded-lg border hairline p-1 text-neutral-400 hover:text-red-500"
                            title="Supprimer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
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
