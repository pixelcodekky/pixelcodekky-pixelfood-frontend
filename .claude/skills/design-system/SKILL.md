---
name: design-system
description: PixelFood design tokens, component choices, layout patterns, empty/loading/error states and motion rules (light + dark). Use when building or restyling any UI — a new screen, component, card, badge, button or colour choice — so it matches the rest of the app in both themes.
---

# PixelFood design system

Tokens live in `src/global.css` (`:root` = light, `.dark` = dark) and are mapped in
`tailwind.config.js`. Theme switching: `ThemeProvider` + `ThemeToggle` from `@/shared/theme`
(next-themes, `class` strategy, default `system`, storage key `pixelfoodTheme`).

**Rule: use tokens only.** No `gray-*`/`zinc-*`/`slate-*`/`green-*`/`red-*`…, no `bg-white`/`text-black`,
no hex. `npm run check:colors` (in CI) fails otherwise. Exempt: map pins (`shared/components/map/*`),
Mapbox paint props (`OrderTrackingMap`), shadcn primitives in `shared/ui/`.

## Colour tokens

| Need                                       | Class                                                                                                             |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Brand action (buttons, links, icons)       | `bg-primary text-primary-foreground`, `text-primary`; hover `bg-primary-hover`                                    |
| Selected chip, soft badge, row hover, tint | `bg-primary-soft text-primary-soft-foreground`                                                                    |
| Page / card / overlay surfaces             | `bg-background`, `bg-card`, `bg-popover`                                                                          |
| Secondary text, meta, icons                | `text-muted-foreground`; subtle fill `bg-muted`                                                                   |
| Hover on neutral items                     | `hover:bg-accent`                                                                                                 |
| Lines                                      | `border` (= `border-border`), `border-input`                                                                      |
| Status                                     | `bg-success text-success-foreground`, `bg-warning text-warning-foreground`, `text-destructive` / `bg-destructive` |
| Scrim                                      | `bg-background/80 backdrop-blur-sm`                                                                               |
| Focus                                      | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring` (+ `ring-offset-2` on filled buttons)   |

Opacity modifiers work on tokens (`bg-primary/70`); never `bg-opacity-*`.
Order-status badge colours: `ORDER_STATUS_COLORS` in `features/orders/lib/orderStatus.ts`.
Maps: pass the style through `useThemedMapStyle(mapState.mapStyle)` (streets → `dark-v11` in dark).

## Components

- Buttons: shadcn `Button`. `default` = primary action (one per area); `outline` for secondary
  actions on a surface; `ghost` for toolbar/icon buttons; `destructive` for delete; `link` for
  inline navigation. Icon-only → `size="icon"` + `aria-label`. Never put `text-primary` on a
  default button (green on green) — use `variant="outline"`.
- Don't restyle variants with colour classes (`className="bg-primary"` is redundant).
- Cards: `Card` or `rounded-lg border bg-card p-4 shadow-sm`. Overlays, dropdowns, sticky bars: `shadow-md`.
- Pills/chips: `rounded-full border px-3 py-1`; selected = soft primary.
- Badges: `Badge` (`default` / `secondary` / `outline`), status via `ORDER_STATUS_COLORS`.
- Images from the backend: `ImageWithFallback` (`@/shared/components/ImageWithFallback`) — never a raw
  `<img src={restaurant.imageUrl}>`; placeholder services and broken URLs get a neutral tile.
- Quantity: `QuantityButton` with `itemName` (gives "Add one X" / "Remove one X" labels).
- Clickable things are `<button>`/`<a>`/`Link`, never `div onClick`. Hidden inputs use `sr-only`
  (not `hidden`) so they stay focusable.
- Mobile: `Sheet` for side menus/filters; `Dialog` for confirmations and the cart review.

## Layout & type

- Page gutter `px-4 md:px-6` (layouts' `container` already pads); sections `gap-6`; cards `p-4`.
- Radius: `--radius` 0.75rem → cards `rounded-lg`, inputs/buttons `rounded-md`, pills `rounded-full`.
- Type: page title `text-2xl md:text-3xl font-bold`; section `text-xl font-semibold`; body
  `text-base`; meta `text-sm text-muted-foreground`. One `h1` per page; don't nest headings
  (shadcn `CardTitle` is an `h3`).
- Money: `formatSGD(cents)` only.

## States

- Loading: `Skeleton` shaped like the content, only where data is pending (render what you
  already have); page-level `LoadingSkeleton`; buttons `LoadingButton`.
- Empty: centred icon (`size-10 text-muted-foreground`) + `font-semibold` line + `text-sm
text-muted-foreground` hint; disable actions that need content (e.g. checkout with empty cart).
- Error: query toasts via `meta: { errorMessage }`; inline form errors via `FormMessage`.

## Motion

- **Configured once in `src/global.css`** (Motion block): tokens `--motion-fast` 150 ms (hover,
  colour), `--motion-base` 200 ms (show/hide, open/close), `--motion-slow` 300 ms (pages, sheets),
  `--ease-out`. Tailwind reads them (`duration` / `duration-base` / `duration-slow`, `ease-out`);
  framer-motion reads `MOTION` from `src/shared/animation/tokens.ts` (keep in sync). Never hard-code
  a duration.
- Automatic, nothing to add: state changes on interactive elements (links, buttons, inputs, ARIA
  roles, `[data-state]`); fade-in of `section` / `article` / `li` / `[data-animate]` /
  `[role=alert|status]` mounted inside `<main>` (layouts render `<main>`); Radix Collapsible
  open/close by height; `prefers-reduced-motion` turns it all off.
- Hiding needs the element kept mounted: wrap the conditional in `<Presence show={…}>` from
  `@/shared/animation/Presence` instead of `{show && …}` (`y="100%"` for bottom bars; keep `y` 0
  when the content has `position: fixed` children). Radix overlays already animate their exit.
- `m.*` from framer-motion inside `MotionProvider` (never `motion.*`); `MotionConfig` there sets
  token defaults and `reducedMotion="user"`.
- Hover scale ≤ 1.03. Nothing over 0.4 s except looping loaders.

## Check

`npm run check:colors && npx tsc --noEmit && npm run lint`, then look at the screen at 375 and
1280 px in **both** themes (Playwright MCP: set `localStorage.pixelfoodTheme` to `dark`/`light`).
