import { QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/shared/api';

declare module '@tanstack/react-query' {
    interface Register {
        /** `meta.errorMessage` on a query shows a toast when it fails. */
        queryMeta: { errorMessage?: string };
    }
}

/** Retry network errors, timeouts and 5xx up to twice; never other 4xx. */
const retry = (failureCount: number, error: Error) => {
    if (
        error instanceof ApiError &&
        error.status >= 400 &&
        error.status < 500 &&
        error.status !== 408
    )
        return false;
    return failureCount < 2;
};

export const createQueryClient = ({ retry: retryEnabled = true } = {}) =>
    new QueryClient({
        queryCache: new QueryCache({
            onError: (_error, query) => {
                const message = query.meta?.errorMessage;
                if (message) toast.error(message);
            },
        }),
        defaultOptions: {
            queries: {
                refetchOnWindowFocus: false,
                retry: retryEnabled ? retry : false,
            },
            mutations: { retry: false },
        },
    });
