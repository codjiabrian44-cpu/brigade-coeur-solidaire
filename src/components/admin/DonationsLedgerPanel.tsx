"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import type { OverviewData } from "./types";

export function DonationsLedgerPanel({
  data,
  showSponsorships = true,
}: {
  data: OverviewData;
  showSponsorships?: boolean;
}) {
  const [filter, setFilter] = useState<"ALL" | "MTN_MOMO" | "CELTIIS" | "IN_KIND">("ALL");

  const filtered = data.donations.filter((d) => {
    if (filter === "ALL") return true;
    if (filter === "IN_KIND") return d.type === "IN_KIND";
    return d.paymentMethod === filter;
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline pb-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
              MTN ({data.settings.mtnNumber}) · CELTIIS ({data.settings.celtiisNumber})
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold">
              Dépôts Mobile Money &amp; Dons en Nature ({filtered.length})
            </h2>
          </div>
          <a
            href="/api/admin/export?type=donations"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
          >
            <Download className="h-3.5 w-3.5" /> Exporter CSV
          </a>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: "ALL", label: "Tous" },
            { id: "MTN_MOMO", label: "MTN MoMo" },
            { id: "CELTIIS", label: "Celtiis Cash" },
            { id: "IN_KIND", label: "Dons en nature" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                filter === tab.id
                  ? "border-[#0E0E10] bg-[#0E0E10] text-white dark:border-white dark:bg-white dark:text-[#0E0E10]"
                  : "hairline text-neutral-600 hover:border-[#E11D48] dark:text-neutral-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="mt-5 text-xs text-neutral-500">Aucun don dans cette vue pour l&apos;instant.</p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b hairline font-mono text-[10px] uppercase text-neutral-400">
                  <th className="py-2 pr-3">Reçu</th>
                  <th className="py-2 pr-3">Donateur</th>
                  <th className="py-2 pr-3">Canal</th>
                  <th className="py-2 pr-3">Montant / Localisation</th>
                  <th className="py-2 pr-3">Statut</th>
                  <th className="py-2">Attestation</th>
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {filtered.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-[#E11D48]">
                      {d.receiptNumber}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{d.donorName}</p>
                      <p className="font-mono text-[10px] text-neutral-500">
                        {d.donorPhone || d.donorEmail || "—"}
                      </p>
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px]">{d.paymentMethod}</td>
                    <td className="py-3 pr-3 font-semibold">
                      {d.type === "CASH"
                        ? `${d.amount.toLocaleString("fr-FR")} FCFA`
                        : `${d.inKindCategory || "Nature"} · ${d.donorLocation || ""}`}
                    </td>
                    <td className="py-3 pr-3 font-mono text-[10px]">{d.status}</td>
                    <td className="py-3">
                      <a
                        href={`/api/donations/${d.id}/receipt`}
                        className="font-mono font-semibold text-[#E11D48] hover:underline"
                      >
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

      {showSponsorships && (
        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h3 className="font-display text-lg font-semibold">
            Engagements de Parrainage ({data.sponsorships.length})
          </h3>
          {data.sponsorships.length === 0 ? (
            <p className="mt-3 text-xs text-neutral-500">Aucun parrainage enregistré.</p>
          ) : (
            <div className="mt-3 divide-y hairline text-xs">
              {data.sponsorships.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span>
                    <strong className="font-mono text-[#E11D48]">{s.reference}</strong> ·{" "}
                    <strong>{s.sponsorName}</strong> ({s.program})
                  </span>
                  <span className="font-mono font-bold">
                    {s.monthlyAmount.toLocaleString("fr-FR")} FCFA / mois
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
