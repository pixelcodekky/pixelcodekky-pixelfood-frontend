# PixelFood frontend

Singapore food-delivery SPA. Location-first discovery: user sets a delivery location → browses
nearby restaurants (list or map) → cart → Stripe-hosted checkout → order tracking.

> Refactor plan and progress: docs/REFACTOR_PLAN.md (Phases 0–4 done: structure, tests, CI,
> skills/agents; Phase 5 design system implemented on `chore/phase-5-design-system`). Next: upgrades (6).

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — `tsc` + `vite build`
- `npx tsc --noEmit` — type-check only
- `npm run lint` — ESLint, `--max-warnings 0` (must stay at 0 problems)
- `npm run check:deps` — feature dependency graph; fails on any cycle (also in CI)
- `npm run check:colors` — design-token guard: fails on raw palette colours / white / black / hex
  outside map code (also in CI)
- `npm run format` / `npm run format:check` — Prettier
- `npm run test` / `test:watch` / `test:coverage` — Vitest + Testing Library + MSW (helpers in `src/test/`)
- Node 22 (`.nvmrc`). Docker: `dockerfile` (node:22 build → nginx)
- CI (`.github/workflows/ci.yml`): tsc → lint → check:deps → check:colors → format:check → test → build
  on PRs and main
- A PostToolUse hook (`.claude/hooks/format-file.mjs`) runs Prettier + ESLint --fix on edited
  `src/**/*.ts(x)` files; exit 2 means lint problems remain — fix them.

## Stack

React 18, Vite 5, TypeScript strict, React Router 6, **TanStack Query v5** (`@tanstack/react-query`),
Redux Toolkit + redux-persist, Auth0, shadcn/ui (new-york) + Tailwind 3, Mapbox GL + react-map-gl 7,
React Hook Form + Zod, Sonner toasts, framer-motion.

## Layout — three layers: `app` → `features` → `shared`

- **`src/app/`** — composes features: `AppRoutes`, `store.ts` + typed `hooks.ts` (`useAppSelector`,
  `useAppDispatch`), `queryClient.ts`, `layout/` (Header, Footer, AppLayout, SearchLayout,
  OrdersLayout…), `pages/HomePage`. May import any feature (via its index; the store alone imports
  slice files directly).
- **`src/features/<name>/`** — `api/`, `components/`, `hooks/`, `lib/`, `pages/`, `schemas.ts`,
  `types.ts`, `index.ts`. **Reference implementations: `features/cart` and `features/restaurants`.**
  Other code imports a feature **only via its `index.ts`**; inside a feature use **relative** paths.
  Slices type selectors with a local `{ sliceKey: State }` type (never import the store).
  The one allowed feature → app import is `@/app/hooks` (typed `useAppSelector`/`useAppDispatch`;
  it imports only store _types_).
    - Features: `cart`, `restaurants` (detail, search + `searchPage` filters, **map view**), `location`
      (delivery location `profile` slice, geocoding, location picker, `LocationFromUrl` — the
      `/search/:lng/:lat` URL wins over the saved location), `address` (saved addresses incl.
      `SavedAddressList`), `checkout` (`useStartCheckout` → Stripe), `orders` (`getOrderAmounts` —
      totals include GST), `profile` (`useGetUser`, `UserContactFields`), `manage-restaurant` (owner
      page; prices typed in dollars, stored in cents via `lib/restaurantForm`).
    - **Dependencies are one-way, no cycles (type imports included):** restaurants → cart, checkout,
      location · checkout → cart, address, location, profile · address → location · orders →
      location, profile, restaurants · manage-restaurant → orders, restaurants. When a lower feature
      must show a higher one's UI, use a slot prop (`CartPanel checkout={…}`,
      `EditLocation renderSavedAddresses={…}`) or a structural type (`CartRestaurant`,
      `CheckoutRestaurant`) instead of importing it.
    - **Pages are exported from indexes as `React.lazy`** (`export const MapPage = lazy(() => …)`);
      layouts wrap pages in `<Suspense>`. Components with a Mapbox map must only be reached from lazy
      pages/overlays and import `mapbox-gl/dist/mapbox-gl.css` themselves.
- **`src/shared/`** — never imports `features/` or `app/`: `ui/` (shadcn), `components/`
  (LoadingButton, LoadingSkeleton, PaginationSelector, QuantityButton, ImageWithFallback, `map/`
  pins), `theme/` (ThemeProvider, ThemeToggle, `useThemedMapStyle`), `api/`,
  `config/env`, `hooks/`, `lib/` (`utils` `cn`, `money` `formatSGD`, `validation`), `animation/`.
- `src/auth/` — Auth0 provider, `ProtectedRoute`, `AuthCallbackPage`. `src/test/` — test utils,
  MSW, fixtures. `src/main.tsx` — providers.

## Architecture decisions

- Server data belongs to TanStack Query; Redux is for client state only (location, profile selection,
  map view, cart, search filters in `searchPage`).
- HTTP only through `apiRequest` / `useAuthedApi` (never raw `fetch`). Query keys come from per-resource
  factories (`restaurantKeys.detail(id, coords)`); query error toasts via `meta: { errorMessage }`.
- Env only through `env` from `@/shared/config/env` (never `import.meta.env`). It's validated by hand,
  not with zod, to keep zod out of the main bundle.
- **Bundle budget: main chunk < 500 KB** (now ~434 KB). `package.json` `sideEffects: ["**/*.css"]` lets
  unused barrel exports tree-shake. Header menus (theme toggle, user menu, mobile sheet) are lazy so Radix menu/dialog stay out
  of it. **Auth0 is held at `@auth0/auth0-react ~2.11` + `overrides` `@auth0/auth0-spa-js ~2.11.3`**:
  spa-js ≥ 2.12 ships a pre-bundled ~240 KB file that can't be tree-shaken (main chunk → 724 KB).
  Don't lift it without re-checking the budget. Animations use `m.*` from framer-motion inside
  `MotionProvider` (LazyMotion, strict) — never `motion.*`. Check with `npm run build`.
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

## Design system

- **Skill: `.claude/skills/design-system/SKILL.md`** — read it before any UI work.
- Tokens in `src/global.css` (light + `.dark`): brand `primary` = green-700 (green-500 in dark),
  `primary-hover`, `primary-soft`, `success`, `warning`, `destructive`, shadcn neutrals. Tailwind
  classes use tokens only (`bg-primary`, `text-muted-foreground`, `bg-card`…) — never
  `gray-*`/`green-*`/`bg-white`/hex; `check:colors` enforces it.
- Dark mode: next-themes `class` strategy, default `system`, key `pixelfoodTheme`; toggle in the nav.
  Every screen must work in both themes. Mapbox styles go through `useThemedMapStyle`.
- Motion is global: tokens + rules in `src/global.css` (state transitions, fade-in inside `<main>`,
  collapsibles, reduced motion). For smooth hiding use `<Presence show>` (`shared/animation`),
  not `{show && …}`. Details in the design-system skill.
- Backend images through `ImageWithFallback` (backend seed `imageUrl`s are placeholders).

## Conventions

- Imports via `@/` alias. TypeScript strict; no `any`; use `string`/`number`, never `String`/`Number`.
- Add shadcn components with the CLI (`npx shadcn@latest add <name>` → `src/shared/ui`), don't
  hand-write them.
- Tailwind only; no inline styles. Stable list `key`s (ids) — never `generateuuid()` or the index.
- Forms: React Hook Form + zodResolver with a schema from the feature's `schemas.ts`.
- Gotcha: `UserAddress` uses `lon`, checkout form schema uses `lng` — map explicitly.

## Skills & agents (`.claude/`)

- Skills: `add-api-hook`, `new-feature` (`/new-feature <name>`), `add-ui-component`, `design-system`,
  `write-tests`, `pre-pr` (manual: `/pre-pr` — all CI checks + clean `npm ci` + PR draft; never pushes).
- Agents: `code-reviewer` (read-only review against these rules), `test-writer` (adds tests for
  changed code, never weakens assertions).

## Env

Vars are listed in `.env.example`. **Never read, print or commit `.env` files.**

## Working agreements

- One phase / feature per branch. Plan mode for multi-file changes.
- Before finishing: `npx tsc --noEmit && npm run lint && npm run test && npm run build`.
- Never push or open PRs without explicit approval.
- After each task, report a verification checklist (what changed, how it was checked).
