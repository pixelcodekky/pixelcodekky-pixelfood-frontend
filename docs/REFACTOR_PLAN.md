# PixelFood Frontend — Claude Code Integration & Refactor Plan

> Repo: `pixelcodekky/pixelcodekky-pixelfood-frontend`
> Plan date: 2026-12-11 · Baseline commit: `3fbce25` ("enhance cart and state management")
> Suggested location in repo: `docs/REFACTOR_PLAN.md`

## How to use this file with Claude Code CLI

1. Put this file at `docs/REFACTOR_PLAN.md` and commit it on a branch.
2. Work **one phase per branch / PR**. The app must build and run after every phase.
3. At the start of each session, tell Claude:
   ```
   Read docs/REFACTOR_PLAN.md. We are on Phase N. Use plan mode first, show me the plan, then implement.
   ```
4. Each phase below has a **Prompt** block you can paste and a **Done when** checklist.
5. Tick boxes in the progress tracker as phases merge, so the next session knows where you are.

### Progress tracker

- [x] Phase 0 — Repo hygiene
- [x] Phase 1 — Claude Code foundation
- [x] Phase 2 — Safety net (tests, lint, hooks, CI)
- [x] Phase 3 — Architecture refactor (feature by feature)
- [x] Phase 4 — Project skills & subagents
- [ ] Phase 5 — Design system & UI pass
- [ ] Phase 6 — Optional major upgrades

---

## 1. Baseline analysis (as of 2026-12-11)

### Size

| Metric | Value |
|---|---|
| Own source (excl. `src/components/ui`) | ~7,000 lines, 106 files |
| Loose files in `src/components/` | 24 |
| API hook files | 6 (`src/api/*.tsx`), 19 exported hooks |
| `getAccessTokenSilently()` call sites | 14 (duplicated fetch/auth/header code) |
| Tests | **0** (no test runner installed) |
| CI | **None** (no `.github/workflows`) |

### Health checks

| Check | Result |
|---|---|
| `npx tsc --noEmit` (strict) | ✅ passes |
| `vite build` | ✅ passes, but main chunk **781 KB** + mapbox chunk **1.35 MB**, no code-splitting |
| `npm run lint` (`--max-warnings 0`) | ❌ **fails: 50 problems (29 errors, 21 warnings)**, 20 auto-fixable |
| `npm audit --omit=dev` | 1 high + several moderate, fixable with `npm audit fix` |

Lint breakdown: `react-hooks/exhaustive-deps` 12, `prefer-const` 12, `react-refresh/only-export-components` 9, `no-explicit-any` 6, `ban-types` 6 (`String` vs `string`), `no-unused-vars` 3, `no-extra-semi` 2.

### Stack

React 18 + Vite 5 + TypeScript (strict), React Router 6, React Query **v3** (deprecated), Redux Toolkit + redux-persist, Auth0, shadcn/ui (new-york, neutral) + Tailwind 3, Mapbox GL + react-map-gl 7, React Hook Form + Zod, Sonner, framer-motion, Stripe-hosted checkout (backend creates session, frontend redirects to `data.url`). Docker: node:18 build → nginx.

### Already good (keep)

- Strict TS, `@/` path alias, typed Redux hooks (`src/statemgmt/hooks.ts`)
- RHF + Zod schemas centralised in `src/common/FormSchemas.ts`
- shadcn configured via `components.json`
- Shared geocoding hook `src/common/useGeocodingSearch.ts`
- Mutation toasts already moved to `onSuccess`/`onError`

### Problems found

**Hygiene**
- `.vite/deps/` (~50 build-cache files) committed; not in `.gitignore`
- No `.env.example`; env vars used: `VITE_API_BASE_URL`, `VITE_AUTH*` (domain/client/audience/callback), `VITE_MAPBOX_API_KEY`, `VITE_GST_PERCENT`
- Unneeded deps: `add`, `aspect-ratio`, `shadcn-ui` (CLI, not a runtime lib), `@types/redux`, `@types/react-redux` (both libs ship own types); other `@types/*` sit in `dependencies` instead of `devDependencies`
- `package.json` name is `"client"`, version `0.0.0`
- Dockerfile uses `node:18-alpine` (EOL)
- No Prettier / no formatting standard
- `memory/` folder in repo root = old AI-session notes, partly stale (mentions `MeuItem.tsx`, `GoecodingTypeMatch.ts` which no longer exist) → migrate useful parts into `CLAUDE.md`, then delete
- Folder typo: `src/animotion/` (should be `animation`); `GlobalAnimation` is unused (commented out in `main.tsx`)

**API layer (`src/api`)**
- Files are `.tsx` but contain no JSX
- Every hook repeats `fetch` + `getAccessTokenSilently` + headers + error handling → needs one `apiClient`
- `useSearchRestaurants`: hardcoded `/search/Singapore`, artificial `await new Promise(d => setTimeout(d, 500))`, swallows real error into generic message, dispatches server data into Redux (`setRestaurant`) inside the query fn
- `useCreateMyUser`: checks `if (!response)` instead of `!response.ok`
- `UpdateUserRequest` uses `String` (object wrapper) instead of `string`
- React Query v3 → `@tanstack/react-query` v5 migration touches every hook (object syntax, `isLoading`→`isPending` for mutations, `onSuccess/onError` removed from `useQuery`)

**State**
- Cart split across three places: items in `sessionStorage` (`cartItems-${restaurantId}`), count in Redux `CartSlice`, logic in `DetailPage` component state (274 lines incl. cart, checkout, dialog)
- Server state duplicated in Redux (`RestaurantReducer`) — React Query should own it
- Commented-out old store config in `store.ts`

**Structure**
- Type-based folders (`components/`, `pages/`, `forms/`, `api/`, `statemgmt/`, `common/`, `config/`) with 24 loose components → move to feature folders
- `src/types.ts` is one 253-line file for everything
- No lazy routes; map pages pull mapbox into the main bundle
- `src/assets/landing.png` is 945 KB

---

## 2. Target structure (reach by end of Phase 3)

```
.
├── CLAUDE.md
├── .claude/
│   ├── settings.json          # permissions + hooks (committed)
│   ├── rules/                 # path-scoped guidance
│   │   ├── api.md             # paths: src/**/api/**
│   │   ├── components.md      # paths: src/**/*.tsx
│   │   └── testing.md         # paths: **/*.test.ts*
│   ├── skills/                # Phase 4
│   └── agents/                # Phase 4
├── docs/REFACTOR_PLAN.md
├── .env.example
├── .github/workflows/ci.yml
└── src/
    ├── app/                   # main.tsx providers, router, query client, store
    │   ├── providers.tsx
    │   ├── router.tsx         # lazy routes
    │   └── store.ts
    ├── features/
    │   ├── restaurants/       # search, list, detail, cuisine filter
    │   │   ├── api/           # hooks + query keys
    │   │   ├── components/
    │   │   ├── pages/
    │   │   ├── types.ts
    │   │   └── index.ts       # public exports only
    │   ├── cart/              # slice, useCart, OrderSummary, CheckoutButton
    │   ├── checkout/          # delivery form, Stripe session
    │   ├── orders/            # status, history, tracking
    │   ├── address/
    │   ├── location/          # map, geocoding, pins
    │   ├── profile/
    │   └── manage-restaurant/
    ├── shared/
    │   ├── api/apiClient.ts   # fetch wrapper, auth token, timeout, errors
    │   ├── components/        # Header, Footer, LoadingButton, Pagination...
    │   ├── ui/                # shadcn components (moved from components/ui)
    │   ├── hooks/             # useDebounce...
    │   ├── lib/               # utils, haversine, uuid
    │   └── config/            # env.ts (validated with zod), constants
    ├── layouts/
    └── test/                  # setup, msw handlers, test utils
```

Rules for the structure:
- A feature imports other features **only through their `index.ts`**.
- `shared/` never imports from `features/`.
- Server data lives in React Query; Redux keeps only client state (location/profile selection, map view, cart).

---

## Phase 0 — Repo hygiene (~½ day)

**Goal:** clean baseline, no behaviour change.

Tasks
- [x] Add `.vite` to `.gitignore`; `git rm -r --cached .vite`
- [x] Create `.env.example` listing every `VITE_*` var used in `src` (no real values)
- [x] Remove deps: `add`, `aspect-ratio`, `shadcn-ui`, `@types/redux`, `@types/react-redux`; move remaining `@types/*` to `devDependencies`
- [x] Rename package to `pixelfood-frontend`
- [x] `npm audit fix` (non-breaking only)
- [x] Dockerfile: `node:22-alpine`
- [x] Add Prettier (`.prettierrc`, `.prettierignore`, `format` + `format:check` scripts) — **do not reformat the whole repo in this PR**; that is a separate formatting-only commit
- [x] Add `.nvmrc` (22)

Prompt
```
Read docs/REFACTOR_PLAN.md, Phase 0. Do only Phase 0 tasks. Do not change app behaviour.
After changes run: npm ci, npx tsc --noEmit, npm run build. Show me the package.json diff before committing.
```

Done when
- [x] `npm ci && npm run build` passes
- [x] `.vite/` no longer tracked
- [x] `.env.example` exists

---

## Phase 1 — Claude Code foundation (~½–1 day)

**Goal:** Claude understands the project and works safely in it.

Tasks
- [x] Run `/init`, then hand-edit `CLAUDE.md` (keep it short, < ~150 lines). Include:
  - What the app is (Singapore food delivery SPA, location-first discovery, Stripe-hosted checkout)
  - Commands: `dev`, `build`, `lint`, `format`, `test` (Phase 2)
  - Stack + key decisions (React Query owns server state; Redux only client state; zod schemas in one place)
  - Singapore-specific assumptions: phone regex in `FormSchemas.ts`, city in search URL, GST from `VITE_GST_PERCENT`, prices stored in cents
  - Conventions: `@/` imports, shadcn components via CLI, no `any`, no `String`/`Number` wrapper types
  - "Never read or print `.env` files"
  - Pointer: "Refactor in progress — see docs/REFACTOR_PLAN.md"
- [x] Migrate still-true notes from `memory/` into `CLAUDE.md`, then delete `memory/`
- [x] Create `.claude/settings.json` (starting point — adjust as needed):
  ```json
  {
    "permissions": {
      "allow": [
        "Bash(npm run lint)",
        "Bash(npm run lint:*)",
        "Bash(npm run build)",
        "Bash(npm run test:*)",
        "Bash(npm run format:*)",
        "Bash(npx tsc --noEmit)",
        "Bash(git status)",
        "Bash(git diff:*)"
      ],
      "deny": [
        "Read(./.env)",
        "Read(./.env.*)",
        "Bash(git push:*)"
      ]
    }
  }
  ```
  (Keep `.env.example` readable — if the deny pattern blocks it, narrow the pattern.)
- [x] Add `CLAUDE.local.md` and `.claude/settings.local.json` to `.gitignore`
- [x] Create `.claude/rules/`:
  - `api.md` (frontmatter `paths: ["src/api/**", "src/**/api/**"]`): how hooks are written, query-key naming, error handling, no Redux dispatch inside query fns
  - `components.md` (`paths: ["src/**/*.tsx"]`): shadcn first, Tailwind only, no inline styles, stable `key`s (never `generateuuid()` / index), forms use RHF + zod
  - `testing.md` (added in Phase 2)

Prompt
```
Read docs/REFACTOR_PLAN.md, Phase 1. Read memory/*.md and the codebase, then draft CLAUDE.md,
.claude/settings.json and .claude/rules/{api,components}.md as described. Keep CLAUDE.md concise.
Drop anything in memory/ that is no longer true (check the files exist). Show me the drafts before writing.
```

Done when
- [ ] New Claude session can answer "how do I run, build, and where does cart state live?" from `CLAUDE.md` alone
- [x] `memory/` removed
- [ ] `/permissions` shows the project rules

---

## Phase 2 — Safety net (~1–2 days) ⚠️ do before any refactor

**Goal:** Claude can verify its own changes.

Tasks
- [x] Install Vitest + jsdom + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` + MSW
- [x] Scripts: `test`, `test:watch`, `test:coverage`
- [x] `src/test/setup.ts`, `src/test/utils.tsx` (render with Router + QueryClient + Redux store providers), `src/test/msw/handlers.ts`
- [x] First tests (pure logic first):
  - `haversineDistance`, `calculateDistanceHelper`
  - `CartSlice`, `EditLocationSlice`, `MapViewSlice` reducers
  - Zod schemas in `FormSchemas.ts` (SG phone regex, address)
  - `order_status_config` mapping
  - One component test: `MenuItem` / `OrderSummary` add-remove-total incl. GST
- [x] Fix lint to **0 problems**: `npm run lint -- --fix` first, then manual fixes (`exhaustive-deps` needs care — don't blindly add deps that cause loops; prefer restructuring)
- [x] Format the repo with Prettier in a **separate formatting-only commit**
- [x] Add `.claude/rules/testing.md`
- [x] Hook in `.claude/settings.json` — run formatter + eslint on each file Claude edits:
  ```json
  {
    "hooks": {
      "PostToolUse": [
        {
          "matcher": "Edit|Write",
          "hooks": [
            { "type": "command", "command": "node .claude/hooks/format-file.mjs" }
          ]
        }
      ]
    }
  }
  ```
  `format-file.mjs` reads the hook JSON from stdin, takes `tool_input.file_path`, and runs `prettier --write` + `eslint --fix` only for `.ts/.tsx` files under `src/` (cross-platform, no `jq` needed).
- [x] `.github/workflows/ci.yml`: `npm ci` → `tsc --noEmit` → `lint` → `test` → `build` on PR
- [ ] (Optional) Playwright smoke test: home → set location → search → open restaurant → add to cart — *skipped in Phase 2: needs real Auth0/Mapbox credentials; revisit with Playwright MCP in Phase 5*

Prompt
```
Read docs/REFACTOR_PLAN.md, Phase 2. Step 1: set up Vitest + RTL + MSW and the test utils, then write
the pure-logic tests listed. Step 2: fix lint to zero; for each react-hooks/exhaustive-deps warning,
explain the fix before applying it. Step 3: add the PostToolUse hook and CI workflow.
Run npm run lint, npm run test, npm run build at the end of each step.
```

Done when
- [x] `npm run lint` passes with 0 warnings
- [x] `npm run test` green, core logic covered
- [x] CI green on the PR — *green on main after #4 (Phase 2 alone failed `npm ci`: jest-dom@8 peer-requires vitest 5; fixed in 3a)*
- [x] Editing a file in Claude Code auto-formats it

---

## Phase 3 — Architecture refactor, feature by feature (~4–7 days)

**Goal:** clear patterns Claude can repeat. Do **one reference feature first**, review it carefully, then repeat.

### 3a. Shared foundations
- [x] `src/shared/config/env.ts` — read + validate all `VITE_*` vars with zod, fail fast; replace direct `import.meta.env` use
- [x] `src/shared/api/apiClient.ts` — base URL, JSON, auth token injection (via a hook wrapper around Auth0 `getAccessTokenSilently`), timeout/abort (replace `fetchWithTimeout`), typed `ApiError` with status
- [x] Migrate `react-query` v3 → `@tanstack/react-query` v5 (+ devtools in dev). Move toasts for queries to a global `QueryCache` `onError`
- [x] Query-key factory per feature, e.g. `restaurantKeys.detail(id)`, `restaurantKeys.search(params)`
- [x] Rename `src/api/*.tsx` → `.ts`

### 3b. Reference feature: restaurant detail + cart
- [x] `features/cart/`: single persisted Redux slice holding `{ restaurantId, items[] }` (replace sessionStorage + count-only slice); selectors for total items / subtotal / GST / total; `useCart()` hook
- [x] Keep the "cart belongs to another restaurant" warning dialog behaviour
- [x] Split `DetailPage` (274 lines) into page + `RestaurantMenu`, `CartPanel`, `ReplaceCartDialog`
- [x] Tests: cart slice, `useCart`, DetailPage add/remove/switch-restaurant flow (MSW)
- [ ] **Review checkpoint** — agree on the pattern before continuing

### 3c. Repeat for remaining features (one PR each)
- [x] `restaurants` search — remove artificial 500 ms delay, remove Redux copy of results (`RestaurantReducer`), make city configurable instead of hardcoded `Singapore`
- [x] `location` / map (MapGL, MapSideBar, geocoding, pins)
- [x] `address`
- [x] `checkout` (delivery form, Stripe session)
- [x] `orders` (status, history, tracking)
- [x] `profile` (fix `String` types, `!response` bug in `useCreateMyUser`)
- [x] `manage-restaurant`

### 3d. Cross-cutting
- [x] Move shadcn `components/ui` → `shared/ui` and update `components.json` aliases
- [x] Split `src/types.ts` into per-feature `types.ts`
- [x] Lazy-load routes with `React.lazy` + `Suspense`; map pages must not load mapbox on the home page
- [x] Rename `animotion` → `shared/animation`; delete unused `GlobalAnimation` if still unused
- [x] Remove commented-out code (`store.ts`, `Utilities.ts`, `main.tsx`)
- [x] Optimise images (`landing.png` 945 KB → WebP/AVIF)

Prompt (3b, reference feature)
```
Read docs/REFACTOR_PLAN.md, Phase 3a and 3b. Enter plan mode. Propose the apiClient, query-key factory,
React Query v5 setup, and the new cart slice + useCart API. Wait for my approval.
Then implement 3a + 3b only, with tests. Keep the app working; run lint/test/build at the end.
```

Prompt (3c, each subsequent feature)
```
Read docs/REFACTOR_PLAN.md and CLAUDE.md. Refactor the <feature> feature into src/features/<feature>
following exactly the pattern used in src/features/cart and src/features/restaurants.
Add tests for its hooks and main component. Don't touch other features except import paths.
```

Done when
- [x] No file left in old `src/api`, `src/statemgmt`, loose `src/components` — *`src/api` removed; `statemgmt` keeps only `store.ts` + typed hooks (app-level); no loose files in `src/components`*
- [x] Main JS chunk well under 500 KB; mapbox loads only on map routes — *823 KB → 486 KB (gzip 158 KB); verified on the production build: no mapbox request on `/` or the search list*
- [x] All tests, lint, build green

---

## Phase 4 — Project skills & subagents (~1 day)

**Goal:** encode the patterns from Phase 3 so future work is consistent. Write these **after** 3b, using real code as the examples.

Skills (`.claude/skills/<name>/SKILL.md`)
- [x] `add-api-hook` — creates a query/mutation hook with apiClient, query keys, typing, MSW handler + test
- [x] `new-feature` — scaffolds `features/<name>/{api,components,pages,types.ts,index.ts}` + route registration
- [x] `add-ui-component` — runs the shadcn CLI, places into `shared/ui`, follows design tokens
- [x] `write-tests` — conventions for unit/component tests with test utils + MSW
- [x] `pre-pr` (`disable-model-invocation: true`, run manually as `/pre-pr`) — tsc, lint, test, build, summarise diff, draft PR description

Subagents (`.claude/agents/*.md`)
- [x] `code-reviewer` — read-only tools; checks feature boundaries, query keys, no server data in Redux, stable keys, Singapore assumptions, accessibility basics
- [x] `test-writer` — writes/extends tests for changed files

Prompt
```
Read docs/REFACTOR_PLAN.md, Phase 4. Look at src/features/cart and src/features/restaurants as the
reference implementation. Create the skills and subagents listed, using real snippets from those
features as examples. Keep each SKILL.md focused and under ~100 lines.
```

Done when
- [x] `/new-feature demo` scaffolds a working empty feature (then delete it)
- [x] `code-reviewer` subagent catches a deliberately bad change — *caught all 5 planted issues (raw fetch + env, server data dispatched to Redux, deep cart import, index key, cents rounded to dollars) and the cart-wiping side effect*

---

## Phase 5 — Design system & UI pass (~2–4 days)

> **Status:** implemented on `chore/phase-5-design-system` (2026-12-11): tokens + dark mode, all 15
> audit findings addressed (see `docs/UI_AUDIT.md`), `check:colors` guard in CI, `design-system`
> skill. Open: logged-in pages (checkout, profile, address, orders, manage-restaurant) checked by
> code + tests only, not screenshotted.

**Goal:** consistent, polished UI that Claude can extend without drifting.

Tasks
- [x] Define design tokens in `global.css` CSS variables + `tailwind.config.js`: brand colors, semantic colors (success/warn/danger), radius, spacing scale, typography scale, shadows
- [x] Write `.claude/skills/design-system/SKILL.md`: tokens, when to use which shadcn component, layout patterns (cards, lists, sheets on mobile), empty/loading/error states, motion rules (framer-motion durations)
- [x] Connect Playwright MCP (`.mcp.json`) so Claude can open the dev server and take screenshots — *provided by the Playwright plugin; no `.mcp.json` needed*
- [ ] UI audit with screenshots at 375 px and 1280 px for: Home, Search, Map, Detail, Checkout, Order status/tracking, Profile, Address
- [x] Fix inconsistencies: spacing, buttons, typography, loading skeletons, empty states, dark mode (`next-themes` already installed)
- [x] Accessibility pass: labels, focus states, contrast, keyboard nav for dialogs/sheets

Prompt
```
Read docs/REFACTOR_PLAN.md, Phase 5. Start npm run dev, use Playwright to screenshot each main page at
375px and 1280px, and give me a UI audit list (grouped by severity) before changing anything.
Then propose design tokens for my approval.
```

Done when
- [x] Tokens documented and used (no stray hex colours in components) — enforced by `npm run check:colors`
- [ ] Before/after screenshots for each main page — *after shots of logged-out pages (home, search, detail, map; light + dark) taken locally in `.playwright-mcp/after/` (gitignored); before set was lost with the old session; logged-in pages still to do*
- [x] `design-system` skill exists

---

## Phase 6 — Optional major upgrades (one PR each)

Only after Phases 2–3 are done, so tests catch regressions.

> **6.0 (`chore/deps-minor`):** in-range bumps (React 18.3, Radix, RTK, RHF, TS 5.9, Tailwind 3.4.19, …),
> `@radix-ui/react-icons` → lucide, lazy header menus, Vite HMR port pin removed. **Auth0 held at 2.11**
> (`overrides` on spa-js): ≥ 2.12 adds ~190 KB to the main chunk. Order of the rest: ESLint flat →
> Vite 8/Vitest 5 → React 19 → Router 7 → Zod 4 → react-map-gl 8 → motion/lucide/sonner → Tailwind 4.

- [ ] ESLint 9+ flat config (`eslint.config.js`) + `typescript-eslint` v8
- [ ] React 19 (+ `@types/react` 19)
- [ ] React Router 7
- [ ] Tailwind 4 (CSS-first config; check shadcn compatibility)
- [ ] Vite latest + `@vitejs/plugin-react` latest
- [ ] Zod 4 + `@hookform/resolvers` latest
- [ ] react-map-gl 8 / mapbox-gl latest
- [ ] lucide-react, framer-motion (now `motion`) latest

Prompt
```
Read docs/REFACTOR_PLAN.md, Phase 6. Upgrade <package> only. Read its migration guide first,
list breaking changes that affect this repo, then upgrade and fix. Run tsc, lint, test, build.
```

---

## Working agreements for every session

- One phase (or one feature in Phase 3) per branch; small reviewable PRs.
- Use plan mode for anything touching more than a few files.
- Always finish with: `npx tsc --noEmit && npm run lint && npm run test && npm run build`.
- Don't push or open PRs without explicit approval.
- Never read or log `.env` values.
- Update the progress tracker at the top of this file when a phase merges.
