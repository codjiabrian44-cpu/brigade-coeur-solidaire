export type AdminRole = "PRESIDENT" | "INNOVATION" | "COMMUNICATION" | "FINANCE" | "TERRAIN";

export type Permission =
  | "dashboard:read"
  | "cms:write"
  | "donations:read"
  | "donations:write"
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
    "volunteers:read",
    "volunteers:write",
    "comments:moderate",
    "users:manage",
    "exports:download",
    "audit:read",
  ],
  FINANCE: [
    "dashboard:read",
    "donations:read",
    "donations:write",
    "exports:download",
    "audit:read",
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
  PRESIDENT: { fr: "Président (Accès complet)", en: "President (Full access)" },
  INNOVATION: { fr: "Pôle Innovation (Admin technique)", en: "Innovation Hub (Tech Admin)" },
  FINANCE: { fr: "Pôle Finances (Dons & Exports)", en: "Finance Hub (Donations & Exports)" },
  COMMUNICATION: { fr: "Pôle Communication (CMS & Médias)", en: "Communication Hub (CMS & Media)" },
  TERRAIN: { fr: "Pôle Terrain (Actions & Bénévoles)", en: "Field Hub (Actions & Volunteers)" },
};
