# PixelFood frontend

Singapore food-delivery SPA. Location-first discovery: user sets a delivery location → browses
nearby restaurants (list or map) → cart → Stripe-hosted checkout → order tracking.

> Refactor in progress — see docs/REFACTOR_PLAN.md (phase tracker at the top). Follow the target
> structure there for new code; don't refactor outside the current phase.

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — `tsc` + `vite build`
- `npx tsc --noEmit` — type-check only
- `npm run lint` — ESLint, `--max-warnings 0` (must stay at 0 problems)
- `npm run format` / `npm run format:check` — Prettier
- `npm run test` / `test:watch` / `test:coverage` — Vitest + Testing Library + MSW (helpers in `src/test/`)
- Node 22 (`.nvmrc`). Docker: `dockerfile` (node:22 build → nginx)
- CI (`.github/workflows/ci.yml`): tsc → lint → format:check → test → build on every PR
- A PostToolUse hook (`.claude/hooks/format-file.mjs`) runs Prettier + ESLint --fix on edited
  `src/**/*.ts(x)` files; exit 2 means lint problems remain — fix them.

## Stack

React 18, Vite 5, TypeScript strict, React Router 6, React Query **v3** (`react-query`; v5 migration
in Phase 3), Redux Toolkit + redux-persist, Auth0, shadcn/ui (new-york) + Tailwind 3,
Mapbox GL + react-map-gl 7, React Hook Form + Zod, Sonner toasts, framer-motion.

## Layout (current, pre-refactor)

- `src/main.tsx` providers · `src/AppRoutes.tsx` routes · `src/auth/` Auth0 provider + `ProtectedRoute`
- `src/api/*.tsx` — React Query hooks (one file per resource; plain fetch + `getAccessTokenSilently`)
- `src/statemgmt/` — Redux store (`store.ts`), slices per area, typed hooks in `hooks.ts`
- `src/common/` — `FormSchemas.ts` (all zod schemas), `useGeocodingSearch.ts`, `Utilities.ts`
- `src/config/` — static config (order status mapping, country codes, restaurant options)
- `src/components/` (+ `components/ui` = shadcn), `src/pages/`, `src/forms/`, `src/layouts/`
- `src/types.ts` — shared API types

## Architecture decisions

- Server data belongs to React Query; Redux is for client state only (location, profile selection,
  map view, cart). Legacy exception: `RestaurantApi` copies search results into Redux — don't copy the pattern.
- Redux persists only `map` and `profile` (localStorage key `pixelfoodStateRoot`).
- **Cart state is split** (until Phase 3b): items in `sessionStorage` key `cartItems-${restaurantId}`
  (managed in `src/pages/DetailPage.tsx`); `{ restaurantId, totalItems }` in `src/statemgmt/cart/CartSlice.ts`.
- All zod form schemas live in `src/common/FormSchemas.ts`.
- Checkout: backend creates the Stripe session; frontend redirects to `data.url`.
- Mutation toasts go in React Query `onSuccess`/`onError`, not render-time checks.

## Singapore-specific assumptions

- Phone regex `/^[89][0-9]{7}$/` in `FormSchemas.ts` (SG mobile only).
- Restaurant search URL hardcodes city: `/api/restaurant/search/Singapore`.
- GST % from `VITE_GST_PERCENT`. Prices are stored in **cents**; display as `S$${(cents / 100).toFixed(2)}`.

## Conventions

- Imports via `@/` alias. TypeScript strict; no `any`; use `string`/`number`, never `String`/`Number`.
- Add shadcn components with the CLI (`npx shadcn@latest add <name>`), don't hand-write them.
- Tailwind only; no inline styles. Stable list `key`s (ids) — never `generateuuid()` or the index.
- Forms: React Hook Form + zodResolver with a schema from `FormSchemas.ts`.
- Gotcha: `UserAddress` uses `lon`, checkout form schema uses `lng` — map explicitly.

## Env

Vars are listed in `.env.example`. **Never read, print or commit `.env` files.**

## Working agreements

- One refactor phase (or one feature in Phase 3) per branch. Plan mode for multi-file changes.
- Before finishing: `npx tsc --noEmit && npm run lint && npm run test && npm run build`.
- Never push or open PRs without explicit approval.
- After each task, report a verification checklist (what changed, how it was checked).
