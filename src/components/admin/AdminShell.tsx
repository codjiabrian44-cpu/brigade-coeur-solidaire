"use client";

import React from "react";
import { LogOut, ShieldCheck } from "lucide-react";

export interface NavSection {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export function AdminShell({
  roleLabel,
  workspaceTitle,
  userName,
  userEmail,
  sections,
  activeSection,
  onSelectSection,
  onLogout,
  children,
}: {
  roleLabel: string;
  workspaceTitle: string;
  userName: string;
  userEmail: string;
  sections: NavSection[];
  activeSection: string;
  onSelectSection: (id: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Dedicated Role Sidebar */}
        <aside className="flex flex-col justify-between rounded-3xl bg-[#0E0E10] p-6 text-white lg:col-span-3 lg:min-h-[680px]">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#E11D48]" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#E11D48]">
                {roleLabel}
              </span>
            </div>
            <h1 className="mt-2 font-display text-xl font-semibold leading-snug">
              {workspaceTitle}
            </h1>
            <p className="mt-1 text-xs text-neutral-400">{userName}</p>
            <p className="truncate font-mono text-[10px] text-neutral-500">{userEmail}</p>

            <nav className="mt-8 space-y-1.5" aria-label="Menu espace rôle">
              {sections.map((sec) => {
                const active = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => onSelectSection(sec.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                      active
                        ? "bg-[#E11D48] text-white"
                        : "text-neutral-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <sec.icon className="h-4 w-4 shrink-0" />
                      {sec.label}
                    </span>
                    {sec.badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          active ? "bg-white/20 text-white" : "bg-white/10 text-neutral-300"
                        }`}
                      >
                        {sec.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-full border border-white/20 py-2.5 text-xs font-semibold text-neutral-200 transition hover:bg-white hover:text-[#0E0E10]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Déconnexion
          </button>
        </aside>

        {/* Focused Role Content Canvas */}
        <section className="space-y-6 lg:col-span-9">{children}</section>
      </div>
    </div>
  );
}
