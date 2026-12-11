import { configureStore } from '@reduxjs/toolkit';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createQueryClient } from '@/app/queryClient';
import { rootReducer, type RootState } from '@/statemgmt/store';

export const createTestStore = (preloadedState?: Partial<RootState>) =>
    configureStore({ reducer: rootReducer, preloadedState: preloadedState as RootState });

type Options = Omit<RenderOptions, 'wrapper'> & {
    route?: string;
    /** Router history; defaults to [route]. The last entry is the current location. */
    initialEntries?: string[];
    preloadedState?: Partial<RootState>;
};

export const renderWithProviders = (
    ui: ReactElement,
    { route = '/', initialEntries = [route], preloadedState, ...options }: Options = {},
) => {
    const store = createTestStore(preloadedState);
    const queryClient = createQueryClient({ retry: false });

    const Wrapper = ({ children }: { children: ReactNode }) => (
        <Provider store={store}>
            <QueryClientProvider client={queryClient}>
                <MemoryRouter
                    initialEntries={initialEntries}
                    initialIndex={initialEntries.length - 1}
                >
                    {children}
                </MemoryRouter>
            </QueryClientProvider>
        </Provider>
    );

    return { store, queryClient, ...render(ui, { wrapper: Wrapper, ...options }) };
};
