export type AdminRole =
  | "PRESIDENT"
  | "INNOVATION"
  | "TREASURER"
  | "FINANCE"
  | "ADMINISTRATION"
  | "COMMUNICATION"
  | "TERRAIN";

export type Permission =
  | "dashboard:read"
  | "cms:write"
  | "donations:read"
  | "donations:write"
  | "contributions:read"
  | "contributions:write"
  | "volunteers:read"
  | "volunteers:write"
  | "comments:moderate"
  | "users:manage"
  | "exports:download"
  | "audit:read";

const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  PRESIDENT: [
    "dashboard:read",
    "cms:write",
    "donations:read",
    "donations:write",
    "contributions:read",
    "contributions:write",
    "volunteers:read",
    "volunteers:write",
    "comments:moderate",
    "users:manage",
    "exports:download",
    "audit:read",
  ],
  INNOVATION: [
    "dashboard:read",
    "cms:write",
    "donations:read",
    "donations:write",
    "contributions:read",
    "contributions:write",
    "volunteers:read",
    "volunteers:write",
    "comments:moderate",
    "users:manage",
    "exports:download",
    "audit:read",
  ],
  TREASURER: [
    "dashboard:read",
    "donations:read",
    "donations:write",
    "contributions:read",
    "contributions:write",
    "volunteers:read",
    "exports:download",
    "audit:read",
  ],
  FINANCE: [
    "dashboard:read",
    "donations:read",
    "donations:write",
    "contributions:read",
    "contributions:write",
    "volunteers:read",
    "exports:download",
    "audit:read",
  ],
  ADMINISTRATION: [
    "dashboard:read",
    "cms:write",
    "volunteers:read",
    "volunteers:write",
    "contributions:read",
    "comments:moderate",
  ],
  COMMUNICATION: [
    "dashboard:read",
    "cms:write",
    "comments:moderate",
    "volunteers:read",
  ],
  TERRAIN: [
    "dashboard:read",
    "cms:write",
    "volunteers:read",
    "volunteers:write",
  ],
};

export function hasPermission(role: string, permission: Permission): boolean {
  const perms = ROLE_PERMISSIONS[role as AdminRole];
  if (!perms) return false;
  return perms.includes(permission);
}

export const ROLE_LABELS: Record<AdminRole, { fr: string; en: string }> = {
  PRESIDENT: { fr: "Président (Dashboard Exécutif Complet)", en: "President (Full Executive Dashboard)" },
  INNOVATION: { fr: "Chargé Pôle Innovation (Dashboard Technique & Global)", en: "Innovation Lead (Tech & Global Dashboard)" },
  TREASURER: { fr: "Trésorier (Dashboard Trésorerie & Cotisations 500 F)", en: "Treasurer (Treasury & 500 XOF Dues Dashboard)" },
  FINANCE: { fr: "Vice-Présidence / Finances (Trésorerie & Dons)", en: "Finance Hub (Treasury & Donations)" },
  ADMINISTRATION: { fr: "Chargé Pôle Administration (Mise à jour Actions & Communauté)", en: "Administration Lead (Community Actions & Updates)" },
  COMMUNICATION: { fr: "Pôle Communication (CMS & Médias)", en: "Communication Hub (CMS & Media)" },
  TERRAIN: { fr: "Pôle Terrain (Actions & Bénévoles)", en: "Field Hub (Actions & Volunteers)" },
};
