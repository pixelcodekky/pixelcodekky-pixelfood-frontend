---
name: new-feature
description: Scaffold a new feature folder in src/features/<name> following the PixelFood pattern (api, components, pages, types, public index with lazy pages) and register its route. Use when adding a new area of the app, e.g. "/new-feature reviews".
---

# New feature: `src/features/$ARGUMENTS`

Reference implementations: `src/features/cart`, `src/features/restaurants`.

## 1. Folders and files

```
src/features/<name>/
  api/queryKeys.ts            # key factory (see add-api-hook)
  api/use<Name>Api.ts
  components/
  pages/<Name>Page.tsx        # default export
  types.ts                    # this feature's API/domain types
  index.ts                    # public API — the only file other code imports
```

Add `schemas.ts` (zod) for forms, `lib/` for pure helpers, a `<thing>Slice.ts` only for **client**
state (server data stays in TanStack Query).

## 2. Public index — pages are lazy

```ts
// Public API of the <name> feature.
import { lazy } from 'react';

// Pages are lazy so importing this index never pulls page code into the caller's chunk.
export const ReviewsPage = lazy(() => import('./pages/ReviewsPage'));
export { reviewKeys } from './api/queryKeys';
export type { Review } from './types';
```

Inside the feature use **relative** imports; other features import `@/features/<name>` only.

## 3. Route (`src/app/AppRoutes.tsx`)

Wrap the page in a layout (it supplies `<Suspense>`); use `<ProtectedRoute />` for logged-in pages:

```tsx
<Route
    path="/reviews"
    element={
        <Layout showHero={false}>
            <ReviewsPage />
        </Layout>
    }
/>
```

## 4. Dependencies

Decide what it depends on and keep it one-way. If a lower feature must render this one's UI, add a
slot prop there instead of importing (e.g. `CartPanel checkout={…}`); share types structurally
(`CartRestaurant`). Then run `npm run check:deps` — it must print `NO CYCLES`.

A slice goes into `src/app/store.ts` (import the reducer from the slice file); add it to the persist
whitelist only if it must survive reload.

## 5. Tests and docs

- At least one page test (`renderWithProviders`, MSW) and hook tests — see `write-tests`.
- Add the feature to the "Features" line and the dependency list in `CLAUDE.md`.

## Done when

`npx tsc --noEmit && npm run lint && npm run check:deps && npm run test && npm run build` pass, and
the main chunk in the build output stays < 500 KB.
