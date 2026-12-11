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

React 18, Vite 5, TypeScript strict, React Router 6, **TanStack Query v5** (`@tanstack/react-query`),
Redux Toolkit + redux-persist, Auth0, shadcn/ui (new-york) + Tailwind 3, Mapbox GL + react-map-gl 7,
React Hook Form + Zod, Sonner toasts, framer-motion.

## Layout (mid-refactor — new code goes in `features/` / `shared/`)

- `src/features/<name>/` — `api/`, `components/`, `hooks/`, `lib/`, `pages/`, `types.ts`, `index.ts`.
  **Reference implementations: `features/cart` and `features/restaurants`** — copy their pattern.
  Other features import a feature **only via its `index.ts`** (`@/features/location`); files inside
  a feature import each other with **relative** paths. Slices type their selectors with a local
  `{ sliceKey: State }` type (never import the store); `store.ts` imports the reducers.
- Features: `cart`, `restaurants` (detail + search + `searchPage` filters), `location`
  (delivery location `profile` slice, geocoding, location picker, map page, `/search/:lng/:lat`
  shell — the URL location wins over the saved one), `address` (saved addresses: list, add/edit
  map → details steps sharing `addressContext`; `useGetUserAddress` is used by checkout and location),
  `checkout` (delivery form + `useStartCheckout`: cart → session request → Stripe redirect),
  `orders` (`/order_status`, `/order/:orderId/track`; `getOrderAmounts` — order totals already
  include GST — and `getOrderStatusInfo`), `profile` (current user `useGetUser`, profile page/form,
  `UserContactFields` reused by checkout), `manage-restaurant` (owner page: incoming orders + status,
  restaurant form; prices typed in dollars, stored in cents via `lib/restaurantForm`).
- **Feature dependencies point one way** (no cycles): restaurants → cart, checkout; checkout → cart,
  address, location, profile; manage-restaurant → restaurants, orders. When a lower feature needs to show a higher one's UI, give it a slot prop
  (e.g. `CartPanel checkout={<CheckoutButton restaurant />}`) instead of importing it.
- `src/shared/` — never imports from `features/`. `shared/config/env.ts` (validated env),
  `shared/api` (`apiRequest`, `useAuthedApi`, `ApiError`), `shared/components/map` (pins),
  `shared/hooks/useDebounce`, `shared/lib/money` (`formatSGD`), `shared/lib/validation`
  (`SG_MOBILE_REGEX`).
- `src/app/queryClient.ts` — QueryClient factory (global error toasts, retry policy).
- App shell (Phase 3d cleanup pending): `src/components/{layout,common,ui}` (header/footer, shared
  widgets, shadcn), `src/layouts/`, `src/pages/HomePage.tsx`, `src/statemgmt/` (store + typed hooks),
  `src/animotion/`, `src/lib/utils.ts` (`cn`).
- `src/main.tsx` providers · `src/AppRoutes.tsx` routes · `src/auth/` Auth0 provider, `ProtectedRoute`,
  `AuthCallbackPage` (creates the user record after login)
- `src/types.ts` — shared API types (split per feature in 3d)

## Architecture decisions

- Server data belongs to TanStack Query; Redux is for client state only (location, profile selection,
  map view, cart, search filters in `searchPage`).
- HTTP only through `apiRequest` / `useAuthedApi` (never raw `fetch`). Query keys come from per-resource
  factories (`restaurantKeys.detail(id, coords)`); query error toasts via `meta: { errorMessage }`.
- Env only through `env` from `@/shared/config/env` (never `import.meta.env`).
- Redux persists `map`, `profile`, `cart` (localStorage key `pixelfoodStateRoot`).
- **Cart** = `features/cart`: one slice `{ restaurantId, items[] }`; components use `useCart()`
  (add/decrement/remove/clear, `totals(deliveryCents)`, `belongsToOtherRestaurant(id)`). Adding from
  another restaurant starts a new cart; the detail page asks first (`ReplaceCartDialog`).
- Zod form schemas live in their feature's `schemas.ts` (e.g. `features/address/schemas.ts`,
  SG phone rule in `features/checkout/schemas.ts`).
- Mutations invalidate their resource's query keys on success (e.g. `addressKeys.all`) — never
  refetch manually or wait with timers.
- Checkout: backend creates the Stripe session (prices items itself; we send GST % and delivery fee);
  `useStartCheckout` redirects to the returned `url` via `redirectTo.assign` (stub it in tests).
- Mutation toasts go in React Query `onSuccess`/`onError`, not render-time checks.

## Singapore-specific assumptions

- Phone regex `SG_MOBILE_REGEX` (`/^[89][0-9]{7}$/`, SG mobile only) in `shared/lib/validation.ts`,
  used by the profile and checkout schemas.
- Restaurant search city: `env.searchCity` (optional `VITE_SEARCH_CITY`, default `Singapore`) →
  `/api/restaurant/search/<city>`.
- GST % from `VITE_GST_PERCENT` (`env.gstPercent`), charged on items + delivery. Prices are stored in
  **cents**; format with `formatSGD(cents)` from `@/shared/lib/money` (always `S$x.xx`).

## Conventions

- Imports via `@/` alias. TypeScript strict; no `any`; use `string`/`number`, never `String`/`Number`.
- Add shadcn components with the CLI (`npx shadcn@latest add <name>`), don't hand-write them.
- Tailwind only; no inline styles. Stable list `key`s (ids) — never `generateuuid()` or the index.
- Forms: React Hook Form + zodResolver with a schema from the feature's `schemas.ts`.
- Gotcha: `UserAddress` uses `lon`, checkout form schema uses `lng` — map explicitly.

## Env

Vars are listed in `.env.example`. **Never read, print or commit `.env` files.**

## Working agreements

- One refactor phase (or one feature in Phase 3) per branch. Plan mode for multi-file changes.
- Before finishing: `npx tsc --noEmit && npm run lint && npm run test && npm run build`.
- Never push or open PRs without explicit approval.
- After each task, report a verification checklist (what changed, how it was checked).
