---
paths: ['**/*.test.ts', '**/*.test.tsx', 'src/test/**']
---

# Testing rules

Stack: Vitest 3 (jsdom) + Testing Library + MSW 2. Run `npm run test` (once) or `npm run test:watch`.

## Files

- Colocate: `Foo.tsx` → `Foo.test.tsx` next to it. Pure logic → `.test.ts`.
- Shared helpers live in `src/test/`: `setup.ts`, `utils.tsx`, `msw/handlers.ts`, `msw/server.ts`,
  `fixtures/` (e.g. `makeRestaurant()` in `fixtures/restaurant.ts`).

## Writing tests

- Import from `vitest` explicitly (`describe`, `it`, `expect`, `vi`) — no globals.
- Components that need router / react-query / Redux: `renderWithProviders(ui, { route, preloadedState })`
  from `@/test/utils`. Pure presentational components: plain `render`.
- Query by role / label / text (`getByRole('button', { name })`), interact with `userEvent`.
  Avoid `container.querySelector` unless the element has no accessible role (then leave a comment).
- Test behaviour the user sees, not implementation details. No snapshot tests.
- Reducers: call the reducer with actions directly (`reducer(undefined, action)`).

## HTTP

- Never mock `fetch` or API hooks. Use MSW: `server.use(http.get(url, () => HttpResponse.json(...)))`
  inside the test; defaults go in `src/test/msw/handlers.ts`.
- Unhandled requests fail the test (`onUnhandledRequest: 'error'`).

## Domain conventions

- Prices are cents in data, `S$x.xx` strings on screen. GST is 9% in tests (`VITE_GST_PERCENT`
  set in `vitest.config.ts`).
- Singapore fixtures: SG coordinates, 8-digit mobile numbers starting with 8 or 9.
