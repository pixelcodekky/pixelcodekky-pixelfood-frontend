import React from 'react';
import ReactDOM from 'react-dom/client';
import './global.css';
import { BrowserRouter as Router } from 'react-router-dom';
import AppRoutes from './AppRoutes';
import Auth0ProviderWithNavigate from './auth/Auth0ProviderWithNavigate';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { createQueryClient } from './app/queryClient';
import { Toaster } from './components/ui/sonner';
import { Provider } from 'react-redux';
import { store, persistor } from './statemgmt/store';
//import { GlobalAnimation } from './animotion/GlobalAnimation';
import { PersistGate } from 'redux-persist/integration/react';

const queryClient = createQueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <Provider store={store}>
            <PersistGate loading={null} persistor={persistor}>
                <Router>
                    <QueryClientProvider client={queryClient}>
                        <Auth0ProviderWithNavigate>
                            {/* <GlobalAnimation>
                <AppRoutes />
              </GlobalAnimation> */}
                            <AppRoutes />
                            <Toaster visibleToasts={1} position="bottom-right" richColors />
                            <ReactQueryDevtools initialIsOpen={false} />
                        </Auth0ProviderWithNavigate>
                    </QueryClientProvider>
                </Router>
            </PersistGate>
        </Provider>
    </React.StrictMode>,
);
