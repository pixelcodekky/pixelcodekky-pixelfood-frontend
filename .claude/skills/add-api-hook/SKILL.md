---
name: add-api-hook
description: Add a TanStack Query hook (query or mutation) for a backend endpoint in a PixelFood feature — query key factory, apiRequest/useAuthedApi, cache invalidation, MSW test. Use when wiring a new API call or changing how one is fetched.
---

# Add an API hook

Reference code: `src/features/restaurants/api/` (public, keys with coords) and
`src/features/address/api/useAddressApi.ts` (authed, mutations + invalidation).

## 1. Query key (`features/<f>/api/queryKeys.ts`)

Every input the request depends on goes in the key; group keys so you can invalidate by prefix.

```ts
export const restaurantKeys = {
    all: ['restaurants'] as const,
    details: () => [...restaurantKeys.all, 'detail'] as const,
    detail: (id: string, coords: Coords) => [...restaurantKeys.details(), id, coords] as const,
};
```

## 2. Query hook (`features/<f>/api/use<Thing>Api.ts`)

- Public endpoint → `apiRequest`; needs login → `const api = useAuthedApi()` + `enabled: isAuthenticated`.
- Always pass `signal`; query params via `query`, never string-built.
- Error toast only via `meta: { errorMessage }` (global QueryCache handler) — no `onError` on queries.

```ts
export const useGetUserAddress = (Id = '') => {
    const api = useAuthedApi();
    const { isAuthenticated } = useAuth0();
    const {
        data: getAddress,
        isLoading,
        isError,
    } = useQuery({
        queryKey: Id ? addressKeys.detail(Id) : addressKeys.list(),
        queryFn: ({ signal }) =>
            api<UserAddress[]>(Id ? `/api/my/address/${Id}` : '/api/my/address', { signal }),
        enabled: isAuthenticated,
        meta: { errorMessage: 'Error getting address' },
    });
    return { getAddress, isLoading, isError };
};
```

## 3. Mutation hook

Toast in `onSuccess`/`onError`; **return** `invalidateQueries` for the resource's root key (so
`isPending` covers the refetch). Never `refetch()` from components, never timers. Expose
`isLoading: isPending` and alias `mutate` to a verb.

```ts
const { mutate: createAddress, isPending } = useMutation({
    mutationFn: (address: FormData) =>
        api<UserAddress>('/api/my/address', { method: 'POST', body: address }),
    onSuccess: () => {
        toast.success('New address has been added');
        return queryClient.invalidateQueries({ queryKey: addressKeys.all });
    },
    onError: () => toast.error('Error creating address'),
});
```

If the change affects another feature's data, invalidate its keys too via its index
(e.g. manage-restaurant invalidates `restaurantKeys.all`).

## 4. Export

Add to `features/<f>/index.ts` only if another feature or `src/app` needs it.

## 5. Test (`use<Thing>Api.test.tsx`, MSW)

```ts
vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }));
vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }));
server.use(http.get('http://api.test/api/my/address', () => HttpResponse.json([makeAddress()])));
const { result } = renderHookWithProviders(() => useGetUserAddress());
await waitFor(() => expect(result.current.getAddress).toHaveLength(1));
```

Cover: request path/params/auth header, the login gate, and for mutations that the related query
refetches (see "deleting an address refreshes the list" in `useAddressApi.test.tsx`).

## Done when

- No raw `fetch`, no `import.meta.env`, no Redux dispatch inside the hook.
- `npm run test`, `npx tsc --noEmit`, `npm run lint` pass.
