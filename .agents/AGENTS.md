# Brigade Cœur Solidaire — Project Rules

## Goal & Stack
- **Mission**: Official humanitarian web platform for **Brigade Cœur Solidaire** (first donation Nov 22, 2026 at Orphelinat La Cité des Anges, Adovié, Benin).
- **Framework**: Next.js (App Router, TypeScript, Tailwind CSS v4).
- **Database**: Prisma 6 + SQLite (`prisma/dev.db`, PostgreSQL-ready schema).
- **Payments**: FedaPay / Kkiapay ready adapter (MTN MoMo, Moov Money, Card) with Simulation mode + `pdf-lib` automatic donation receipts.
- **Features**: 12 public pages, FR/EN i18n, Dark/Light mode, interactive Leaflet map, FAQ chatbot, full Admin Back-office (CMS, Donations, Volunteers, RBAC, Exports, Audit Logs).

## Commands
- `npm run dev` — Start local dev server (`http://localhost:3000`)
- `npm run build` — Type-check and build production bundle
- `npm run db:push` — Sync Prisma schema to database
- `npm run db:seed` — Seed initial Brigade Cœur Solidaire data & admin accounts
- `npm run lint` — Run Next.js ESLint checks

## Domain Guardrails
- Preserve official PDFs in `public/documents/` for public download on Transparency, Partners, and Actions pages.
- Mobile-first responsive layout (primary audience arrives via TikTok & Facebook mobile).
- Accessible contrast (WCAG AA) across both Light and Dark modes; every image must have meaningful `alt` text.
- All admin mutations must check RBAC permissions and record an `AuditLog` entry.
- Anti-spam honeypot + math challenge on all public forms; never expose password hashes or secret keys to clients.

## Subagent Routing
- Use `research` or `flash` subagents for broad file/log audits.
- Keep architecture, security/RBAC, and UI polish on the main model.
