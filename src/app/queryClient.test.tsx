import { useQuery } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api';
import { createQueryClient } from './queryClient';

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const wrapperFor =
    (client = createQueryClient()) =>
    ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

describe('createQueryClient', () => {
    it('toasts meta.errorMessage when a query fails', async () => {
        const { result } = renderHook(
            () =>
                useQuery({
                    queryKey: ['fails'],
                    queryFn: () => Promise.reject(new ApiError('nope', 404)),
                    meta: { errorMessage: 'Could not load things' },
                }),
            { wrapper: wrapperFor() },
        );
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(toast.error).toHaveBeenCalledWith('Could not load things');
    });

    it('does not toast when the query has no errorMessage', async () => {
        vi.mocked(toast.error).mockClear();
        const { result } = renderHook(
            () =>
                useQuery({
                    queryKey: ['silent'],
                    queryFn: () => Promise.reject(new ApiError('nope', 404)),
                }),
            { wrapper: wrapperFor() },
        );
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(toast.error).not.toHaveBeenCalled();
    });

    it('does not retry 4xx ApiErrors', async () => {
        const queryFn = vi.fn().mockRejectedValue(new ApiError('bad', 400));
        const { result } = renderHook(() => useQuery({ queryKey: ['4xx'], queryFn }), {
            wrapper: wrapperFor(),
        });
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(queryFn).toHaveBeenCalledTimes(1);
    });

    it('retries server errors up to twice', async () => {
        const client = createQueryClient();
        client.setDefaultOptions({
            queries: { ...client.getDefaultOptions().queries, retryDelay: 0 },
        });
        const queryFn = vi.fn().mockRejectedValue(new ApiError('down', 503));
        const { result } = renderHook(() => useQuery({ queryKey: ['5xx'], queryFn }), {
            wrapper: wrapperFor(client),
        });
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(queryFn).toHaveBeenCalledTimes(3);
    });
});
