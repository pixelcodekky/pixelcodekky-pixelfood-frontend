---
paths: ['src/api/**', 'src/**/api/**', 'src/shared/api/**']
---

# API hook rules

Library: **TanStack Query v5** (`@tanstack/react-query`). Reference: `src/features/restaurants/api/`.

## Shape

- One hook per endpoint, named `useXxx`, in `features/<name>/api/` (legacy: `src/api/*.ts`).
- Object syntax only: `useQuery({ queryKey, queryFn, enabled, meta })`, `useMutation({ mutationFn, ... })`.
- Return a small object; alias `mutate`/`mutateAsync` to a verb and expose `isLoading: isPending`
  for mutations: `{ createAddress, isLoading, isSuccess }`.
- Plain `.ts` files (no JSX).

## Requests

- Always go through `@/shared/api`: `apiRequest<T>(path, { query, body, signal })` for public
  endpoints, `const api = useAuthedApi(); api<T>(path, opts)` when a token is needed. Never raw `fetch`.
- Pass React Query's `signal`: `queryFn: ({ signal }) => api<User>('/api/my/user', { signal })`.
- Query params via `query: {...}` (undefined dropped), not hand-built strings. Objects in `body` are
  sent as JSON; `FormData` as multipart.
- Errors are `ApiError` (`status`, server `message`). Don't catch-and-rethrow generic errors.
- Auth-only queries: `enabled: isAuthenticated` (from `useAuth0()`).
- No artificial delays (`setTimeout` promises) in request functions.

## Query keys

- Per-resource factory next to the hooks (`api/queryKeys.ts`), rooted in one constant:
  `restaurantKeys.all` → `searches()` / `search(state, coords)` → `details()` / `detail(id, coords)`.
- Every input the request depends on is in the key (including location coords).
- Invalidate by group: `queryClient.invalidateQueries({ queryKey: restaurantKeys.details() })`.

## Side effects

- Query errors: `meta: { errorMessage: '...' }` → global toast (`src/app/queryClient.ts`). No per-hook
  `onError` on queries (removed in v5).
- Mutation toasts in `onSuccess` / `onError` (Sonner).
- Mutations invalidate their resource on success: `onSuccess: () => queryClient.invalidateQueries({
queryKey: addressKeys.all })` (return the promise so `isPending` covers the refetch). Never call
  `refetch()` from components or wait with timers. Example: `features/address/api/useAddressApi.ts`.
- **Never `dispatch` to Redux inside a query/mutation fn.** Components read server data from the hook.

## Tests

- MSW handlers against `http://api.test` (the test `VITE_API_BASE_URL`); mock Auth0 with
  `mockAuth0()` from `@/test/auth0`. Example: `src/api/MyUserApi.test.tsx`.
