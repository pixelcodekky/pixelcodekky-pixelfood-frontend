import type { ReactNode } from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

/** Light / dark / system theme. Adds the `dark` class on `<html>`; choice persists in localStorage. */
export const ThemeProvider = ({ children }: { children: ReactNode }) => (
    <NextThemesProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
        storageKey="pixelfoodTheme"
    >
        {children}
    </NextThemesProvider>
);
