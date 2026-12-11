---
name: write-tests
description: Write or extend Vitest + Testing Library + MSW tests for PixelFood code (hooks, slices, components, pages). Use when adding tests for new or changed code or reproducing a bug.
---

# Write tests

Colocate `Foo.test.ts(x)` next to `Foo`. Import `describe/it/expect/vi` from `vitest`.
Helpers live in `src/test/`.

## Pick the helper

| Testing                                         | Use                                                                  |
| ----------------------------------------------- | -------------------------------------------------------------------- |
| pure function / reducer                         | call it directly (`cartReducer(state, addItem(...))`)                |
| presentational component, no providers          | `render` from `@testing-library/react`                               |
| component/page needing router, store or queries | `renderWithProviders(ui, { route, initialEntries, preloadedState })` |
| a hook                                          | `renderHookWithProviders(() => useThing(), { preloadedState })`      |

Both helpers return `{ store, queryClient, ... }`; use `store.getState()` to assert Redux effects.

## Data

- Fixtures: `makeRestaurant`, `makeOrder`, `makeAddress`, `makeUser`, `makeFeature` in
  `src/test/fixtures/` — override only what the test cares about.
- HTTP: MSW only, never mock `fetch` or hooks. Base URL is `http://api.test`.
    ```ts
    server.use(
        http.get('http://api.test/api/restaurant/r1', () => HttpResponse.json(makeRestaurant())),
    );
    ```
    Unhandled requests fail the test — that's how "does not fetch" is asserted.
- Auth: `vi.mock('@auth0/auth0-react', () => ({ useAuth0: vi.fn() }))` then
  `vi.mocked(useAuth0).mockReturnValue(mockAuth0({ isAuthenticated: true }))`.
- Mapbox needs WebGL: stub map components,
  `vi.mock('../components/AddressMap', () => ({ default: () => <p>map step</p> }))`.
- Stripe redirect: `vi.spyOn(redirectTo, 'assign').mockImplementation(() => {})`.
- GST is 9% in tests; amounts on screen are `S$x.xx`.

## Queries and interactions

- Prefer `getByRole(name)`, `getByLabelText`, `getByPlaceholderText`; `userEvent` for clicks/typing.
- Async: `findBy…` / `waitFor`. No snapshots, no `container.querySelector` unless unavoidable.

## Regression tests prove the bug

For a bug fix, temporarily put the old code back and confirm the new test **fails**, then restore.
(Done for the URL-location, address-invalidation, profile-refresh and price-rounding fixes.)

## Done when

`npm run test` passes; never weaken an assertion just to make it green.
