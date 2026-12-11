---
paths: ['src/**/*.tsx']
---

# Component rules

## UI building blocks

- shadcn/ui first: import from `@/shared/ui/*`. Add new ones with the CLI
  (`npx shadcn@latest add <name>`); don't hand-write them.
- Don't edit `src/shared/ui/*` by hand except to fix a real bug.
- Icons: `lucide-react`. Toasts: `sonner`.

## Styling

- Tailwind classes only. No inline `style={{...}}` (map libraries needing a style prop are the exception).
- Conditional classes with `cn()` from `@/lib/utils`.

## Lists

- Stable `key`s from data ids (`_id`, `menuItemId`). Never `generateuuid()` and never the array index.

## Forms

- React Hook Form + `zodResolver(schema)`, schema from the feature's `schemas.ts`.
- Use shadcn `Form`, `FormField`, `FormItem`, `FormLabel`, `FormMessage` for fields.

## Data & logic

- Keep components presentational; fetch data through the feature's `api/` hooks, never `fetch`.
- Read Redux via typed hooks from `@/app/hooks` (`useAppSelector`, `useAppDispatch`).
- Animations: `m.*` from framer-motion (never `motion.*`; `MotionProvider` loads features lazily).
- New pages: export them from the feature index as `React.lazy`.
- Money is in cents; format only at render with `formatSGD(cents)` from `@/shared/lib/money`.

## TypeScript & files

- One component per file, PascalCase filename matching the component. `@/` imports.
- No `any`; `string` / `number`, never `String` / `Number`. Props typed with a `Props` type.
