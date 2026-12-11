---
paths: ['src/**/*.tsx']
---

# Component rules

## UI building blocks

- shadcn/ui first: import from `@/components/ui/*`. Add new ones with the CLI
  (`npx shadcn@latest add <name>`); don't hand-write them.
- Don't edit `src/components/ui/*` by hand except to fix a real bug.
- Icons: `lucide-react`. Toasts: `sonner`.

## Styling

- Tailwind classes only. No inline `style={{...}}` (map libraries needing a style prop are the exception).
- Conditional classes with `cn()` from `@/lib/utils`.

## Lists

- Stable `key`s from data ids (`_id`, `menuItemId`). Never `generateuuid()` and never the array index.

## Forms

- React Hook Form + `zodResolver(schema)`, schema from the feature's `schemas.ts` (legacy: `src/common/FormSchemas.ts`).
- Use shadcn `Form`, `FormField`, `FormItem`, `FormLabel`, `FormMessage` for fields.

## Data & logic

- Keep components presentational; fetch data through the feature's `api/` hooks (legacy `src/api`), never `fetch`.
- Read Redux via typed hooks from `src/statemgmt/hooks.ts`.
- Money is in cents; format only at render with `formatSGD(cents)` from `@/features/cart`.

## TypeScript & files

- One component per file, PascalCase filename matching the component. `@/` imports.
- No `any`; `string` / `number`, never `String` / `Number`. Props typed with a `Props` type.
