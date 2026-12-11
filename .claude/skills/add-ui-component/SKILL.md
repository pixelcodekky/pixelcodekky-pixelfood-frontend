---
name: add-ui-component
description: Add a shadcn/ui primitive to src/shared/ui with the shadcn CLI and use it from a feature. Use when a screen needs a UI primitive (dialog, popover, tooltip, table…) that isn't in src/shared/ui yet.
---

# Add a UI component

## 1. Check what exists

`ls src/shared/ui` — reuse before adding. Feature-specific composites belong in
`features/<f>/components/`, cross-feature widgets in `src/shared/components/`.

## 2. Add the primitive with the CLI (never hand-write it)

```bash
npx shadcn@latest add <component>
```

`components.json` aliases send it to `src/shared/ui` and import `cn` from `@/shared/lib/utils`.
Style is `new-york`, base colour `neutral`, CSS variables in `src/global.css`.

After it runs:

- Confirm the file landed in `src/shared/ui/` and its imports use `@/shared/...`.
- The ESLint `react-refresh` override already covers `src/shared/ui/**`.
- If it added npm deps, keep them; check `npm run build` main chunk stays < 500 KB (prefer using
  the component only inside lazy pages if it is heavy).
- Don't edit generated files except to fix a real bug.

## 3. Use it

```tsx
import { Button } from '@/shared/ui/button';
```

- Tailwind classes only (`cn()` for conditionals), no inline `style`.
- Icon-only controls need an accessible name: `<Button aria-label="Remove Laksa">`.
- Money via `formatSGD(cents)`; list items keyed by id.

## Done when

`npx tsc --noEmit && npm run lint && npm run test && npm run build` pass.
