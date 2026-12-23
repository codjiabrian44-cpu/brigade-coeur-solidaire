"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import type { OverviewData } from "./types";

export function VolunteersPanel({
  data,
  canEdit = true,
  onRefresh,
}: {
  data: OverviewData;
  canEdit?: boolean;
  onRefresh: () => Promise<void>;
}) {
  const [statusFilter, setStatusFilter] = useState("ALL");

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/volunteers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await onRefresh();
  };

  const filtered = data.volunteers.filter((v) =>
    statusFilter === "ALL" ? true : v.status === statusFilter
  );

  const byPole = data.volunteers.reduce<Record<string, number>>((acc, v) => {
    acc[v.pole] = (acc[v.pole] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {Object.keys(byPole).length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(byPole).map(([pole, count]) => (
            <div
              key={pole}
              className="rounded-xl border hairline bg-white p-4 dark:bg-[#141417]"
            >
              <p className="font-mono text-[10px] uppercase text-neutral-400">{pole}</p>
              <p className="mt-1 font-display text-2xl font-semibold">{count}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold">
              Candidatures &amp; Base Bénévoles ({filtered.length})
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Pipeline d&apos;intégration : En attente → Validé → Actif (engagement 500 FCFA / semaine).
            </p>
          </div>
          <a
            href="/api/admin/export?type=volunteers"
            className="inline-flex items-center gap-1.5 rounded-full border hairline px-4 py-2 text-xs font-semibold transition hover:border-[#E11D48] hover:text-[#E11D48]"
          >
            <Download className="h-3.5 w-3.5" /> Exporter CSV
          </a>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: "ALL", label: "Tous" },
            { id: "PENDING", label: "En attente" },
            { id: "APPROVED", label: "Validés" },
            { id: "ACTIVE", label: "Actifs" },
            { id: "ARCHIVED", label: "Archivés" },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                statusFilter === s.id
                  ? "border-[#0E0E10] bg-[#0E0E10] text-white dark:border-white dark:bg-white dark:text-[#0E0E10]"
                  : "hairline text-neutral-600 dark:text-neutral-300"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="mt-5 text-xs text-neutral-500">
            Aucune candidature dans ce statut pour l&apos;instant.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                  <th className="py-2 pr-3">Candidat</th>
                  <th className="py-2 pr-3">Pôle souhaité</th>
                  <th className="py-2 pr-3">Compétences</th>
                  <th className="py-2">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {filtered.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{v.fullName}</p>
                      <p className="font-mono text-[10px] text-neutral-500">
                        {v.phone} · {v.email}
                      </p>
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px]">{v.pole}</td>
                    <td className="max-w-xs py-3 pr-3 text-neutral-600 dark:text-neutral-400">
                      {v.skills}
                    </td>
                    <td className="py-3">
                      {canEdit ? (
                        <select
                          value={v.status}
                          onChange={(e) => updateStatus(v.id, e.target.value)}
                          className="rounded-lg border hairline bg-white px-2.5 py-1.5 text-xs dark:bg-[#0C0C0E]"
                        >
                          <option value="PENDING">En attente</option>
                          <option value="APPROVED">Validé</option>
                          <option value="ACTIVE">Actif</option>
                          <option value="ARCHIVED">Archivé</option>
                        </select>
                      ) : (
                        <span className="font-mono text-[11px]">{v.status}</span>
                      )}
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
