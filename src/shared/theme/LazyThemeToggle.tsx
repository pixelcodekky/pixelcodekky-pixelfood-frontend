import { lazy, Suspense } from 'react';
import { Moon, Sun } from 'lucide-react';

// The toggle's dropdown pulls in Radix menu + popper; load it after first paint so it stays out
// of the main chunk. The fallback has the same size and icon, so nothing shifts.
const ThemeToggleMenu = lazy(() =>
    import('./ThemeToggle').then((m) => ({ default: m.ThemeToggle })),
);

const Placeholder = () => (
    <span className="inline-flex size-9 items-center justify-center" aria-hidden>
        <Sun className="size-5 dark:hidden" />
        <Moon className="hidden size-5 dark:block" />
    </span>
);

export const LazyThemeToggle = () => (
    <Suspense fallback={<Placeholder />}>
        <ThemeToggleMenu />
    </Suspense>
);
