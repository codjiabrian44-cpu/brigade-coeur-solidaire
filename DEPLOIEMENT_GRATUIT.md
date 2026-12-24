# Guide de Déploiement 100 % Gratuit (0 FCFA) — Brigade Cœur Solidaire

Ce guide permet de mettre en ligne la plateforme complète (**12 pages publiques + 10 espaces rôles privés + base de données persistante + HTTPS SSL**) pour **0 FCFA / mois** et **sans carte bancaire**.

---

## Architecture Gratuite Retenue (0 FCFA)

| Service | Solution Gratuite | Avantage |
| :--- | :--- | :--- |
| **Hébergement & HTTPS** | **Vercel (Hobby)** | Gratuit à vie, HTTPS automatique, déploiement auto à chaque `git push` |
| **Base de données** | **Neon PostgreSQL (Free Tier)** | 500 Mo PostgreSQL gratuit, sans carte bancaire, persistant entre déploiements |
| **Adresse Publique (0 FCFA)** | `https://brigade-coeur-solidaire.vercel.app` | Rapide, fiable, HTTPS inclus immédiatement |
| **Adresse Admin Isolée (0 FCFA)** | Option A : `/portail-bureau-bcs`<br/>Option B : `https://bureau-bcs.vercel.app` | `/admin` renvoie `404` sur le site public (`noindex`) |
| **Emails automatiques (optionnel)** | **Resend (Free Tier)** | 3 000 emails gratuits/mois (reçus de dons + alertes Bureau) |

> **Alternatives gratuites si vous voulez un domaine personnalisé avant d'acheter `.org` :**
> - **GitHub Student Developer Pack** (si un membre du Bureau est étudiant) : offre un domaine gratuit (`.me`, `.tech`, `.live`) pendant 1 an chez Namecheap / Name.com.
> - **NIC.eu.org** (`brigadecoeursolidaire.eu.org`) : sous-domaine associatif gratuit (délai de validation 2 à 4 semaines).
> - Le jour où vous achèterez `brigadecoeursolidaire.org`, il suffira de le connecter dans *Vercel → Settings → Domains* en 2 minutes sans toucher au code.

---

## Étape 1 — Créer la base PostgreSQL gratuite sur Neon (2 minutes)

1. Rendez-vous sur [neon.tech](https://neon.tech) et connectez-vous avec votre compte GitHub.
2. Créez un projet nommé **`brigade-coeur-solidaire`** (région Europe / Frankfurt pour la latence optimale depuis le Bénin).
3. Copiez la chaîne de connexion **`Connection string`** (format `postgresql://neondb_owner:...@ep-....neon.tech/neondb?sslmode=require`).

---

## Étape 2 — Déployer le site public sur Vercel (2 minutes)

1. Rendez-vous sur [vercel.com](https://vercel.com) et connectez-vous avec GitHub (`codjiabrian44-cpu`).
2. Cliquez sur **Add New → Project** puis importez **`brigade-coeur-solidaire`**.
3. Dans **Environment Variables**, ajoutez :
   - `DATABASE_URL` = *(la chaîne PostgreSQL copiée depuis Neon)*
   - `AUTH_SECRET` = *(une longue phrase secrète aléatoire de 32+ caractères)*
   - `ADMIN_SECRET_PATH` = `/portail-bureau-bcs` *(ou un autre chemin secret de votre choix)*
   - `NEXT_PUBLIC_SITE_URL` = `https://brigade-coeur-solidaire.vercel.app`
4. Cliquez sur **Deploy**.
   - Le script `scripts/vercel-build.mjs` détecte automatiquement PostgreSQL, génère le client Prisma PostgreSQL, crée toutes les tables et initialise les 10 comptes rôles de départ sans jamais écraser vos futures modifications !

---

## Étape 3 — (Optionnel, 0 FCFA) Créer une URL 100 % séparée pour le Bureau

Si vous voulez que le Bureau ait sa propre adresse complètement séparée du site public :
1. Sur Vercel, cliquez à nouveau sur **Add New → Project** et ré-importez le **même dépôt GitHub** `brigade-coeur-solidaire`.
2. Nommez ce 2e projet **`bureau-bcs`** (URL obtenue : `https://bureau-bcs.vercel.app`).
3. Mettez exactement les mêmes variables `DATABASE_URL` et `AUTH_SECRET` que le site public, **plus** :
   - `ADMIN_HOST` = `bureau-bcs.vercel.app`
4. Déployez ! Désormais :
   - `https://brigade-coeur-solidaire.vercel.app` = site public uniquement (`/admin` bloque en 404).
   - `https://bureau-bcs.vercel.app` = portail privé du Bureau directement à la racine (`/`, `/cto`, `/president`, `/tresorier`, etc.).

---

## Étape 4 — Sécuriser vos comptes juste après le 1er déploiement

1. Connectez-vous sur votre portail privé en tant que CTO :
   - Email : `cto@brigadecoeursolidaire.org`
   - Mot de passe initial : `Solidarite2026!`
2. Dans **« Attribution des 10 Rôles »**, cliquez sur **Modifier** sur chaque compte pour :
   - **Changer immédiatement votre mot de passe CTO** (`Solidarite2026!` → mot de passe fort).
   - **Attribuer les noms, emails et mots de passe personnels** des membres dès qu'ils rejoignent le Bureau.
   - Désactiver temporairement les comptes des postes encore vacants (décochez *Compte actif*).

---

## Étape 5 — Comment ajouter vos photos de l'équipe dirigeante plus tard (sans toucher au code !)

Déposez simplement vos portraits dans le dossier **`public/media/team/`** avec ces noms de fichiers exacts, puis faites `git add . && git commit -m "photos equipe" && git push` :

- `public/media/team/affo-shafik.jpg` (ou `.png` / `.webp`) — **AFFO Abdul-Shafik**
- `public/media/team/awutey-kafuy.jpg` (ou `.png` / `.webp`) — **AWUTEY Kafuy**
- `public/media/team/awutey-chadia.jpg` (ou `.png` / `.webp`) — **AWUTEY Chadia**
- `public/media/team/brian-codjia.jpg` (ou `.png` / `.webp`) — **Brian CODJIA**

Dès qu'un fichier est présent, le site l'affiche automatiquement sur la page d'accueil et sur *Qui sommes-nous*. Tant qu'il n'est pas déposé, le site affiche un monogramme typographique propre sans aucune erreur.
