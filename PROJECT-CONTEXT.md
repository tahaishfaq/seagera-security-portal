# Seagera Security Portal — Project Context & Phased Build Plan

This document is the **single source of truth** for product intent, technical constraints, and **how to split work across sessions or sub-agents**. All implementation must align with it. When in doubt, re-read `AGENTS.md` (Next.js version caveats) and the official Next.js 16 guides under `node_modules/next/dist/docs/` before coding.

---

## 1. Product in one paragraph

**Seagera Security Portal** is a custom, full-stack **operations platform** for Seagera Security (Swedish security / alarm services). It replaces fragmented HubSpot, inboxes, Word/PDF contracts, and manual service reports with **one** web app focused on CRM, ticketing, bookings, service reports, documents, contracts placeholders, inbox placeholders, audit trail, and **role-based** admin / technician / customer portal experiences. It is **not** an ERP, accounting, inventory, or generic admin template.

---

## 2. Non-negotiable technical constraints

### 2.1 Language: JavaScript only

- Application code: **`.js` / `.jsx` only** for `app/`, `components/`, `lib/`, `store/`, `validations/`, `types/` (JSDoc optional), `constants/`, `prisma/seed`, API routes, server actions, templates, and emails.
- **Do not** add TypeScript source files (`.ts`, `.tsx`) for app logic. Use **`jsconfig.json`** for path aliases only — **do not** add `tsconfig.json` at the repo root (Next.js 16 treats it as a TypeScript app and will install `@types/node` / rewrite config on `next dev`).
- Shared “types” live under `/types` as **JavaScript modules** exporting shapes, constants, or JSDoc typedefs — not `.d.ts` as a primary pattern.

### 2.2 Mandatory stack

| Area | Choice |
|------|--------|
| Framework | Next.js **16**, App Router |
| Auth | NextAuth (Auth.js style), `/lib/auth.js` exports `auth`, `handlers`, `signIn`, `signOut`; route at `/app/api/auth/[...nextauth]/route.js` |
| ORM / DB | Prisma + **PostgreSQL** |
| Forms / validation | **Formik** + **Yup** (not RHF/Zod) |
| HTTP (client) | **Axios** with interceptors in `/lib/axios.js` |
| Global UI state | **Zustand** (`/store`) — mirrors session only; **not** the security source of truth |
| Styling | **Tailwind CSS 4** + **shadcn/ui** + **lucide-react** |

**shadcn usage (mandatory):** All UI that matches an installed primitive must come from **`@/components/ui/*`**. Compose feature UIs from those imports; do not duplicate buttons, cards, dialogs, tables, etc. as custom one-offs. Do **not** use the shadcn **`form`** component (React Hook Form) — use **Formik + Yup** with shadcn inputs, labels, and actions.
| Passwords | **bcryptjs** or **argon2** |
| Dates | **date-fns** |
| RSC | Server Components by default; `"use client"` only where needed |

### 2.3 Explicitly forbidden

Supabase, Firebase, MongoDB, Clerk, Better Auth, React Hook Form, Zod, Redux, tRPC, GraphQL, Express, **Pages Router**, **`middleware.js`**, accounting/invoicing/inventory modules, and any scope creep into full email/SMS/e-sign/Teams/real PDF pipelines in MVP.

### 2.4 Routing protection (Next.js 16)

- Use root **`proxy.js`** per project conventions — **not** `middleware.js`.
- Proxy: public routes, auth redirects, role-based section access (admin / technician / portal).
- **Deep authorization** remains in API routes, server actions, and Prisma queries — never rely on proxy alone.

### 2.5 Next.js version reality check

Per `AGENTS.md`: this Next.js may differ from older docs. **Read `node_modules/next/dist/docs/`** (especially App Router, `auth`, proxy/middleware migration notes if present) before implementing routing, `auth()`, or data APIs.

---

## 3. Repository layout (target)

Keep paths stable so parallel agents do not collide unnecessarily:

```
/app
  (auth)/login|register|forgot-password
  (admin)/admin/...
  (technician)/technician/...
  (portal)/portal/...
  api/...
  actions/*.actions.js
/components/{ui,layout,auth,dashboard,...}
/lib/{auth,prisma,axios,permissions,session,api-response,password,number-generator,dates,constants,email,pdf,audit}.js
/store/{auth-store,ui-store,notification-store}.js
/validations/*.schema.js
/types/*.js
/constants/{roles,permissions,navigation,statuses}.js
/prisma/{schema.prisma,seed.js}
/pdf-templates/
/emails/
proxy.js
```

---

## 4. Sub-agent / phase strategy

**Principles**

1. **Dependencies flow downward**: Foundation (Prisma, auth, proxy, layout, shared UI) before feature modules.
2. **One writer per hot file**: e.g. only one phase “owns” `schema.prisma` major migrations; others extend via additive PRs.
3. **Contract-first APIs**: define `successResponse` / `errorResponse` and permission helpers early; feature phases consume them.
4. **Verification gate** after each phase: `migrate`, `seed`, `dev`, smoke login, role redirect.

**Suggested sub-agent roles** (optional labels for Cursor tasks)

| Role | Responsibility |
|------|------------------|
| **Foundation** | Tooling, Tailwind 4 + shadcn, Prisma schema + migrations + seed skeleton |
| **Auth & proxy** | NextAuth, `lib/auth.js`, credentials, session payload, `proxy.js`, session helpers |
| **Platform shell** | Layouts, `AppShell`, sidebar/topbar/mobile nav, Zustand hydration from session |
| **API core** | `api-response.js`, `permissions.js`, shared CRUD patterns, audit/timeline helpers |
| **Feature squads** | Customers, Leads, Tickets, Bookings, Service reports, Documents — each mostly owns `/app`, `/components`, `/app/api` for that domain |
| **Portals** | Technician + Customer portal UX and Swedish copy |
| **Placeholders** | Inbox, Contracts, Settings audit viewer |
| **Polish** | Dashboard KPIs wiring, empty/error states, a11y pass |

---

## 5. Phased roadmap (execution order)

Each phase lists **goals**, **primary outputs**, and **done when** acceptance checks.

### Phase 0 — Repo baseline

- **Goals**: Confirm Next 16, JS-only policy, ESLint, scripts for `dev` / `build` / `lint`, `.env.example`.
- **Outputs**: Documented env vars; no TS creep.
- **Done when**: Clean install; `npm run dev` runs.

### Phase 1 — Design system & shell

- **Goals**: Tailwind 4, shadcn/ui, global tokens (Nordic palette), `globals.css`, base `layout.jsx`, marketing `/` if needed.
- **Outputs**: `/components/ui/*`, layout primitives.
- **Done when**: Auth and app layouts can import consistent cards, buttons, badges.

### Phase 2 — Database layer ✅ (schema + client; run migrate locally)

- **Goals**: Full Prisma schema (all models, enums, indexes, NextAuth adapter tables if used), migrations, `lib/prisma.js`, `lib/number-generator.js` (with TODO for sequence table).
- **Outputs**: `prisma/schema.prisma`, migrations, seed **structure** (even if minimal at first).
- **Done when**: `prisma migrate dev` succeeds against local Postgres.
- **Status**: Full schema + `Account` / `Session` / `VerificationToken` + domain models + indexes are in `prisma/schema.prisma`. `lib/number-generator.js` and `lib/audit.js` use real models. After `DATABASE_URL` is set, run: `npx prisma migrate dev --name phase2_full_schema` then `npm run db:generate` (or rely on `postinstall`).

### Phase 3 — Seed data ✅

- **Goals**: Realistic Swedish demo data per spec (users, customers, leads, tickets, bookings, service reports, documents, inbox, contracts, timeline, notifications).
- **Outputs**: `prisma/seed.mjs`, `npm run db:seed` (via `prisma.config.mjs`; uses `node --experimental-strip-types` so Prisma 7’s generated `client.ts` loads without `tsx`).
- **Done when**: `npx prisma db seed` succeeds against migrated DB.
- **Credentials (demo):** `admin@seagera.test`, `technician@seagera.test`, `customer@seagera.test` — password **`Password123!`**. Portal user is linked to **Svea Kontor AB** (`CUST-0003`).

### Phase 4 — Auth (NextAuth) ✅

- **Goals**: Credentials provider, bcrypt (`lib/password.js`), JWT session with `id`, `role`, `name`, `email`, `customerId`; PrismaAdapter; never expose `passwordHash`.
- **Outputs**: `lib/auth.js` (PrismaAdapter + Credentials + JWT callbacks), `/login` with **Formik + Yup** (`components/auth/LoginForm.jsx`), `lib/auth-routes.js`, root **`AuthSessionProvider`**.
- **Done when**: Demo users can sign in; session available server-side via `auth()`; client redirect uses role → default dashboard path.

### Phase 5 — Proxy & route guards

- **Goals**: `proxy.js` rules: public paths, protected prefixes, role redirects, login redirect loops avoided.
- **Outputs**: `proxy.js` only (no `middleware.js`).
- **Done when**: Manual matrix passes (admin → technician URL blocked, etc.).

### Phase 6 — Cross-cutting libraries

- **Goals**: `lib/api-response.js`, `lib/permissions.js`, `lib/session.js`, `lib/audit.js`, timeline helper, `lib/axios.js` (interceptors, `api.get/post/patch/delete`), `lib/dates.js`.
- **Outputs**: Documented permission matrix in code comments or `constants/permissions.js`.
- **Done when**: One sample API route uses helpers end-to-end.

### Phase 7 — Zustand & session bridge

- **Goals**: `auth-store` mirrors session after load; `ui-store`, `notification-store`; client provider if needed.
- **Outputs**: `/store/*.js`.
- **Done when**: Sidebar state survives navigation without replacing NextAuth.

### Phase 8 — Validations (Yup)

- **Goals**: All schemas under `/validations` per spec.
- **Done when**: Forms and server actions import same schemas (DRY where possible).

### Phase 9 — API routes (domain-complete)

Implement REST handlers under `/app/api/**` with uniform JSON shape, permission checks, audit logs, no password leaks.

Suggested **parallelization** after Phase 6:

- Agent A: `customers`, `leads`
- Agent B: `tickets` + `replies`
- Agent C: `bookings`, `service-reports`
- Agent D: `documents`, `inbox`, `contracts`, `users`

Merge order: land shared helpers first, then merge APIs in dependency order (customers before tickets that reference customers).

### Phase 10 — Server actions

- **Goals**: `app/actions/*.actions.js` — auth + Yup + Prisma + `revalidatePath` + audit.
- **Done when**: At least one critical mutation uses both API + action pattern consistently (pick one primary per feature to avoid duplication bugs).

### Phase 11 — Admin UI modules

Order: **Dashboard** (real aggregates) → **Customers** → **Leads** → **Tickets** → **Bookings** → **Service reports** → **Documents** → **Inbox** / **Contracts** placeholders → **Settings**.

- **Forms**: Formik + Yup, loading/disabled, toasts, destructive confirms.
- **Lists**: search/filter, empty states, `DataTable` patterns.

### Phase 12 — Technician workspace

- **Goals**: Assigned-only data via API permissions; simplified nav; dashboards for “today”.
- **Done when**: Technician cannot list all customers or hit admin settings.

### Phase 13 — Customer portal (Swedish)

- **Goals**: Swedish labels; tickets (create + public replies only); visible documents/bookings/service history; no internal notes/docs.
- **Done when**: Customer user passes negative tests (API returns 403 for internal visibility).

### Phase 14 — PDF / email placeholders

- **Goals**: `pdf-templates/*`, `emails/*`, “Generate PDF” / SMTP placeholders without real binary pipeline.
- **Done when**: Preview HTML renders; no fake “sent” claims.

### Phase 15 — QA against acceptance criteria

Run through the numbered acceptance checklist from the original spec (auth, proxy, role isolation, Formik/Yup, Axios client usage, Zustand, Tailwind/shadcn polish).

---

## 6. Security & data rules (for every phase)

- **Server** is authoritative: `auth()` / session + `permissions.js` on every mutation.
- **Customers** see only `CUSTOMER_VISIBLE` documents and **PUBLIC** ticket replies.
- **Technicians** see work **assigned** to them (tickets/bookings/service reports) and customer snippets only through that linkage.
- **Admins** full access; settings/admin-only UI guarded.
- Log **AuditLog** on create/update/delete of business entities; add **CommunicationTimeline** for customer-relevant events.

---

## 7. MVP exclusions (explicit placeholders only)

Real inbound email, outbound SMTP, SMS, full e-signature, Teams, monitoring-center external flows, binary PDF generation, payments/invoicing — **UI stub + copy + optional API POST placeholder only**.

---

## 8. Using this file in Cursor

- Reference **`@PROJECT-CONTEXT.md`** in prompts when spawning tasks.
- For persistent IDE rules, copy condensed “Section 2 constraints + Section 6 security” into `.cursor/rules/seagera-security-portal.mdc` (optional; maintain this file as the detailed master).
- When splitting work, paste **one phase** + allowed paths into a sub-agent prompt to reduce scope drift.

---

## 9. Document maintenance

Update this file when:

- Prisma models or API contracts change.
- Proxy public/protected paths change.
- MVP scope adds/removes a module.

---

*Last aligned with product spec: Seagera Security Portal MVP (operations platform, Swedish customer portal, JavaScript-only).*
