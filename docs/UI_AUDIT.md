# Phase 5 — UI audit & design-token decisions (2026-12-11)

Audit of logged-out pages (home 375/1280, search 375/1280, restaurant detail 1280) + code scan.
Not yet audited: checkout, addresses, profile, orders, manage-restaurant (need login), mobile
detail, map page.

## Decisions (approved by the user)

- **Brand green = Tailwind `green-700`** (`#15803d`, HSL `142 72% 29%`) → `--primary`; hover one
  step darker (`green-800`); white text on it.
- **Dark mode is in scope for Phase 5** (`next-themes` is installed; add a theme toggle, dark
  palette for every token, no `bg-white`/raw grays in components).

## Proposed tokens (approved direction; values may be tuned during implementation)

| Token | Value / rule |
|---|---|
| `--primary` / `--primary-foreground` | green-700 / white; hover green-800 |
| `--primary-soft` | ~`142 60% 95%` light / dark equivalent — selected chips, badges, tints |
| `--success` `--warning` `--destructive` | green / amber / red — order status, errors |
| Neutrals | shadcn `neutral` tokens only (`background`, `foreground`, `muted`, `muted-foreground`, `border`, `card`); no `gray-*`/`zinc-*`/`slate-*`/`bg-white` in components |
| Radius | `--radius: 0.75rem`; cards `rounded-lg`, inputs/buttons `rounded-md`, pills `rounded-full` |
| Type | page title `text-2xl md:text-3xl font-bold`; section `text-xl font-semibold`; body `text-base`; meta `text-sm text-muted-foreground` |
| Spacing | page gutter `px-4 md:px-6`; section `gap-6`; card `p-4` |
| Elevation | cards `border shadow-sm`; overlays/sticky bars `shadow-md` |
| Motion | UI 150–200 ms; page transition 300 ms (now 800 ms) |

## Findings

**High**
1. Placeholder images shown to users: detail hero "1600 × 400", search cards "800 × 400" (backend
   `imageUrl`s are placeholders; card fallback is `assets/800x400.svg`) → branded neutral fallback.
2. Empty cart shows "Total S$5.23" (delivery + GST only) and an enabled "Log in to Check out" →
   empty state, checkout disabled.
3. Menu-item "+" is ~16 px, overlaps the photo, low contrast, no accessible name
   (`shared/components/QuantityButton`, `features/restaurants/components/MenuItem`).
4. Mobile home: search card overlaps/clips the hero title; title typo "Delishvery".

**Medium**
5. Seven ad-hoc green shades (`green-400…700` + hovers); shadcn `--primary` is near-black, so plain
   `<Button>` renders black.
6. Mixed neutrals: gray ×43, zinc ×6, slate ×3, plus `bg-white`.
7. Inconsistent spacing/type: oversized mobile home step headings with huge gaps; section headings
   `text-xl`…`text-3xl`.
8. Card styles differ (heavy shadow vs thin border vs border+shadow).
9. Detail page header lacks the delivery-location pill shown on search.
10. Restaurant info block stays a skeleton while the static map loads.

**Low**
11. No dark mode (in scope now).
12. Custom clickables lack focus rings.
13. Desktop cuisine chips centre-aligned under left-aligned headings.
14. Mobile search placeholder truncated ("…postcod").
15. Hex colours only in map pins (keep); inline `style` only in map components (library needs it).

## Status (2026-12-11, branch `chore/phase-5-design-system`)

| # | Fix |
|---|---|
| 1 | `ImageWithFallback` tile for missing / placeholder (`placehold`, `dummyimage`) / broken images |
| 2 | Empty cart: empty state, no totals, mobile cart bar hidden, checkout (incl. guest log-in) disabled |
| 3 | `QuantityButton` 36 px stepper with "Add one X" / "Remove one X" labels; sits under the item text |
| 4 | Text hero replaces the image banner (which said "Delishvery"); search card fits at 375 px |
| 5–6 | Token sweep, 45 files; `npm run check:colors` in CI |
| 7 | Type/spacing scale on home, detail, cards |
| 8 | One card style (`border shadow-sm`), overlays `shadow-md` |
| 9 | Detail page uses `SearchLayout`: location pill + change-location overlay |
| 10 | RestaurantInfo renders immediately; skeleton only for the static map |
| 11 | Dark mode: tokens, `ThemeToggle`, dark Mapbox style |
| 12 | Focus rings; list items / chips / pill / logo are real buttons; chip inputs `sr-only` |
| 13 | Cuisine chips left-aligned |
| 14 | Placeholder "Postcode or street" |
| 15 | Map pin hex colours kept (exempt in the guard) |

Not yet verified visually: checkout dialog, profile, addresses, orders, manage-restaurant (need a
login) — covered by code review + tests only.

## Next steps (original)

1. Plan mode → implement tokens (global.css light+dark, tailwind config, ThemeProvider + toggle),
   then fixes high → medium → low, one commit per group.
2. Write `.claude/skills/design-system/SKILL.md` (tokens, component choice, layout patterns,
   empty/loading/error states, motion rules).
3. After-screenshots at 375/1280 for each page (light + dark); compare with the before set.
