# Brigade Cœur Solidaire

Plateforme web officielle de **Brigade Cœur Solidaire**, association humanitaire naissante basée au Bénin ayant réalisé son premier don officiel le **22 novembre 2026** à l'**Orphelinat La Cité des Anges** (Adovié), en collaboration avec la **Brigade des Jeunes de Womey**.

## Stack technique

- **Frontend & Backend** : Next.js 15 (App Router, TypeScript, Tailwind CSS v4)
- **Direction artistique & Motion** : Design éditorial sobre (`Clash Display` + `DM Sans` + `JetBrains Mono`), GSAP ScrollTrigger, Lenis Smooth Scroll, mode Sombre/Clair, bilingue FR/EN
- **Base de données** : Prisma 6 + SQLite en développement (prêt pour PostgreSQL en production)
- **Paiements & Reçus** : Architecture prête pour FedaPay / Kkiapay (MTN Mobile Money, Moov Money, Carte) avec mode Simulation actif + génération automatique de reçus officiels PDF (`pdf-lib`)
- **Cartographie** : Leaflet (carte interactive des zones d'intervention)

## Fonctionnalités principales

- **12+ pages publiques** : Accueil, Qui sommes-nous, Nos actions (+ fiches-projets & carte), Faire un don (espèces & nature), Devenir bénévole, Actualités/Blog (commentaires modérés), Événements (inscription en ligne & archives), Partenaires bénéficiaires, Transparence (PDF officiels téléchargeables), Galerie média & Presse, Contact, FAQ, Mentions légales & Confidentialité.
- **Back-Office Administrateur (`/admin`)** : Tableau de bord, CMS (Actions, Articles, Événements), suivi des dons & téléchargement de reçus PDF, gestion des candidatures bénévoles, modération des commentaires, gestion des rôles RBAC, export Excel/CSV et journal d'activité (`AuditLog`).

## Installation locale

```bash
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

Puis ouvrez [http://localhost:3000](http://localhost:3000).
