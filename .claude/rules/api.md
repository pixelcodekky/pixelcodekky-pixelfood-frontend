---
paths: ['src/api/**', 'src/**/api/**']
---

# API hook rules

Current library: **react-query v3** (`import { useQuery, useMutation } from "react-query"`).
Don't mix in `@tanstack/react-query` until the Phase 3 migration (docs/REFACTOR_PLAN.md).

## Shape

- One hook per endpoint, named `useXxx` (`useGetUserAddress`, `useCreateAddress`).
- Return a small object, aliasing `mutate` to a verb: `{ createAddress, isLoading, isSuccess }`.
- New API files are plain `.ts` (no JSX). Types go in `src/types.ts` until per-feature types exist.

## Requests

- Base URL from `import.meta.env.VITE_API_BASE_URL`; never hardcode hosts.
- Authenticated calls: `const token = await getAccessTokenSilently()` (from `useAuth0()`),
  header `Authorization: Bearer ${token}`.
- Always check `res.ok` (not `!res`) and `throw new Error(...)` with a specific message.
  Don't swallow the real error into a generic one.
- No artificial delays (`setTimeout` promises) in request functions.

## Query keys

- Arrays that include every input the request depends on: `['fetchRestaurant', restaurantId]`.
  Never a static string when the query takes parameters.
- Phase 3 replaces these with per-feature key factories (`restaurantKeys.detail(id)`).

## Side effects

- Mutation toasts in `onSuccess` / `onError` (Sonner `toast`), never in render-time
  `if (isSuccess)` checks. Queries don't toast per hook.
- **Never `dispatch` to Redux inside a query/mutation fn.** Server data lives in React Query;
  components read it from the hook result. (`useSearchRestaurants` still does this — legacy, don't copy.)
- Use `enabled` to gate queries on auth / required params instead of early returns in the fn.
