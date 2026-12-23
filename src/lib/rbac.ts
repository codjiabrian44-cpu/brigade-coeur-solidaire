export type AdminRole =
  | "CTO"
  | "PRESIDENT"
  | "VICE_PRESIDENT"
  | "TREASURER"
  | "ADMINISTRATION"
  | "COMMUNICATION"
  | "FIELD_LOGISTICS"
  | "PARTNERSHIPS"
  | "VOLUNTEER_MANAGER"
  | "AUDITOR";

export type Permission =
  | "dashboard:read"
  | "users:manage"
  | "settings:metrics"
  | "settings:numbers"
  | "cms:write"
  | "editorial:write"
  | "donations:read"
  | "donations:write"
  | "expenses:read"
  | "expenses:create"
  | "expenses:approve"
  | "contributions:read"
  | "contributions:write"
  | "inventory:read"
  | "inventory:write"
  | "partners:read"
  | "partners:write"
  | "volunteers:read"
  | "volunteers:write"
  | "comments:moderate"
  | "notes:read"
  | "notes:write"
  | "exports:download"
  | "audit:read";

export interface RoleDefinition {
  code: AdminRole;
  index: string;
  slug: string;
  route: string;
  titleFr: string;
  shortLabel: string;
  poleFr: string;
  summaryFr: string;
  permissions: Permission[];
}

export const ROLES_CATALOG: RoleDefinition[] = [
  {
    code: "CTO",
    index: "01",
    slug: "cto",
    route: "/admin/cto",
    titleFr: "CTO — Directeur Technique & Innovation",
    shortLabel: "CTO / Innovation",
    poleFr: "Pôle Technique & Innovation",
    summaryFr:
      "Architecte plateforme & Super-Admin : attribue les 10 rôles, gère les comptes/noms/mots de passe, configure les chiffres & numéros MTN/Celtiis, audite la sécurité et accède aux 10 espaces.",
    permissions: [
      "dashboard:read",
      "users:manage",
      "settings:metrics",
      "settings:numbers",
      "cms:write",
      "editorial:write",
      "donations:read",
      "donations:write",
      "expenses:read",
      "expenses:create",
      "expenses:approve",
      "contributions:read",
      "contributions:write",
      "inventory:read",
      "inventory:write",
      "partners:read",
      "partners:write",
      "volunteers:read",
      "volunteers:write",
      "comments:moderate",
      "notes:read",
      "notes:write",
      "exports:download",
      "audit:read",
    ],
  },
  {
    code: "PRESIDENT",
    index: "02",
    slug: "president",
    route: "/admin/president",
    titleFr: "Président & Initiateur",
    shortLabel: "Président",
    poleFr: "Direction Générale",
    summaryFr:
      "Pilotage exécutif global : valide les dépenses (double signature), ajuste les chiffres officiels, publie les directives du Bureau et supervise les 10 pôles.",
    permissions: [
      "dashboard:read",
      "users:manage",
      "settings:metrics",
      "settings:numbers",
      "cms:write",
      "editorial:write",
      "donations:read",
      "donations:write",
      "expenses:read",
      "expenses:create",
      "expenses:approve",
      "contributions:read",
      "contributions:write",
      "inventory:read",
      "partners:read",
      "partners:write",
      "volunteers:read",
      "volunteers:write",
      "comments:moderate",
      "notes:read",
      "notes:write",
      "exports:download",
      "audit:read",
    ],
  },
  {
    code: "VICE_PRESIDENT",
    index: "03",
    slug: "vice-president",
    route: "/admin/vice-president",
    titleFr: "Vice-Président(e) & Coordination",
    shortLabel: "Vice-Présidence",
    poleFr: "Coordination Générale",
    summaryFr:
      "Coordination inter-pôles : suit les objectifs trimestriels auprès de toutes les couches vulnérables (orphelinats, familles en précarité, personnes âgées, centres sociaux), co-valide les dépenses en suppléance et supervise bénévoles & partenaires.",
    permissions: [
      "dashboard:read",
      "settings:metrics",
      "donations:read",
      "expenses:read",
      "expenses:approve",
      "contributions:read",
      "inventory:read",
      "partners:read",
      "partners:write",
      "volunteers:read",
      "volunteers:write",
      "notes:read",
      "notes:write",
      "exports:download",
    ],
  },
  {
    code: "TREASURER",
    index: "04",
    slug: "tresorier",
    route: "/admin/tresorier",
    titleFr: "Trésorier Général",
    shortLabel: "Trésorier",
    poleFr: "Pôle Trésorerie & Finances",
    summaryFr:
      "Gestion financière intégrale : registre nominatif des cotisations 500 FCFA/semaine, suivi des dépôts MTN & Celtiis, reçus PDF, saisie des dépenses avec justificatifs et exports comptables.",
    permissions: [
      "dashboard:read",
      "settings:numbers",
      "donations:read",
      "donations:write",
      "expenses:read",
      "expenses:create",
      "contributions:read",
      "contributions:write",
      "exports:download",
      "notes:read",
    ],
  },
  {
    code: "ADMINISTRATION",
    index: "05",
    slug: "administration",
    route: "/admin/administration",
    titleFr: "Secrétaire Général / Pôle Administration",
    shortLabel: "Administration",
    poleFr: "Pôle Administration & Juridique",
    summaryFr:
      "Mise à jour des Actions Communautaires et du nombre d'enfants accompagnés, rédaction des comptes-rendus de réunions et pilotage de la préparation de l'AG Constitutive / Préfecture.",
    permissions: [
      "dashboard:read",
      "settings:metrics",
      "cms:write",
      "volunteers:read",
      "notes:read",
      "notes:write",
      "partners:read",
    ],
  },
  {
    code: "COMMUNICATION",
    index: "06",
    slug: "communication",
    route: "/admin/communication",
    titleFr: "Porte-Parole & Pôle Communication",
    shortLabel: "Communication",
    poleFr: "Pôle Communication & Médias",
    summaryFr:
      "Ligne éditoriale & communauté : publication d'articles, gestion de l'agenda événements, modération des commentaires, boîte de réception presse/contact et suivi TikTok/Facebook.",
    permissions: [
      "dashboard:read",
      "editorial:write",
      "comments:moderate",
      "notes:read",
      "notes:write",
    ],
  },
  {
    code: "FIELD_LOGISTICS",
    index: "07",
    slug: "terrain",
    route: "/admin/terrain",
    titleFr: "Responsable Terrain & Logistique",
    shortLabel: "Terrain & Logistique",
    poleFr: "Pôle Terrain & Logistique",
    summaryFr:
      "Opérations terrain : récupération des dons en nature (téléphone + localisation exacte + statut de collecte), gestion de l'inventaire des stocks (vivres, vêtements, cahiers, hygiène) et descentes solidaires auprès de toutes les couches vulnérables.",
    permissions: [
      "dashboard:read",
      "donations:read",
      "donations:write",
      "inventory:read",
      "inventory:write",
      "partners:read",
      "notes:read",
      "notes:write",
    ],
  },
  {
    code: "PARTNERSHIPS",
    index: "08",
    slug: "partenariats",
    route: "/admin/partenariats",
    titleFr: "Chargé Partenariats & Mécénat",
    shortLabel: "Partenariats",
    poleFr: "Pôle Partenariats & Parrainage",
    summaryFr:
      "CRM des structures bénéficiaires (orphelinats, centres sociaux, communautés et familles vulnérables), associations alliées et sponsors/mécènes : suivi des besoins, autorisations officielles et engagements de parrainage mensuel.",
    permissions: [
      "dashboard:read",
      "partners:read",
      "partners:write",
      "donations:read",
      "notes:read",
      "notes:write",
    ],
  },
  {
    code: "VOLUNTEER_MANAGER",
    index: "09",
    slug: "benevoles",
    route: "/admin/benevoles",
    titleFr: "Responsable Bénévoles & Communauté",
    shortLabel: "Bénévoles",
    poleFr: "Pôle Mobilisation & Bénévolat",
    summaryFr:
      "Gestion humaine : pipeline des candidatures bénévoles (En attente → Validé → Actif), répartition par pôles, suivi de l'engagement 500 F/semaine (lecture) et export CSV.",
    permissions: [
      "dashboard:read",
      "volunteers:read",
      "volunteers:write",
      "contributions:read",
      "exports:download",
      "notes:read",
      "notes:write",
    ],
  },
  {
    code: "AUDITOR",
    index: "10",
    slug: "audit",
    route: "/admin/audit",
    titleFr: "Commissaire aux Comptes & Conformité",
    shortLabel: "Audit & Conformité",
    poleFr: "Contrôle Indépendant",
    summaryFr:
      "Contrôle financier et conformité (lecture seule + notes d'audit) : croisement Dons MTN/Celtiis vs Cotisations 500 F vs Dépenses approuvées, inspection du Journal d'Audit complet et exports.",
    permissions: [
      "dashboard:read",
      "donations:read",
      "expenses:read",
      "contributions:read",
      "inventory:read",
      "exports:download",
      "audit:read",
      "notes:read",
      "notes:write",
    ],
  },
];

export function getRoleDef(role: string): RoleDefinition {
  const normalized = role === "INNOVATION" ? "CTO" : role === "FINANCE" ? "TREASURER" : role === "TERRAIN" ? "FIELD_LOGISTICS" : role;
  return ROLES_CATALOG.find((r) => r.code === normalized) || ROLES_CATALOG[4];
}

export function getRoleRoute(role: string): string {
  return getRoleDef(role).route;
}

export function hasPermission(role: string, permission: Permission): boolean {
  return getRoleDef(role).permissions.includes(permission);
}

export function canAccessRolePage(userRole: string, targetRole: AdminRole): boolean {
  const def = getRoleDef(userRole);
  if (def.code === "CTO" || def.code === "PRESIDENT") return true;
  return def.code === targetRole;
}
