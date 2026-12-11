import { configureStore } from '@reduxjs/toolkit';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { rootReducer, type RootState } from '@/statemgmt/store';

export const createTestStore = (preloadedState?: Partial<RootState>) =>
    configureStore({ reducer: rootReducer, preloadedState: preloadedState as RootState });

type Options = Omit<RenderOptions, 'wrapper'> & {
    route?: string;
    preloadedState?: Partial<RootState>;
};

export const renderWithProviders = (
    ui: ReactElement,
    { route = '/', preloadedState, ...options }: Options = {},
) => {
    const store = createTestStore(preloadedState);
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    const Wrapper = ({ children }: { children: ReactNode }) => (
        <Provider store={store}>
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
            </QueryClientProvider>
        </Provider>
    );

    return { store, queryClient, ...render(ui, { wrapper: Wrapper, ...options }) };
};
