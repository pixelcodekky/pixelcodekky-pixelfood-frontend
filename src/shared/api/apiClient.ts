import { env } from '@/shared/config/env';

export class ApiError extends Error {
    constructor(
        message: string,
        readonly status: number,
        readonly body?: unknown,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type RequestOptions = {
    method?: HttpMethod;
    /** Appended as a query string; `undefined` values are dropped. */
    query?: Record<string, string | number | boolean | undefined>;
    /** Plain objects are sent as JSON; `FormData` is sent as-is (browser sets the boundary). */
    body?: unknown;
    /** Auth0 access token → `Authorization: Bearer <token>`. */
    token?: string;
    /** Abort signal, e.g. React Query's `({ signal })`. */
    signal?: AbortSignal;
    /** Default 10 s. Exceeding it throws `ApiError` with status 408. */
    timeoutMs?: number;
};

export const DEFAULT_TIMEOUT_MS = 10_000;

const buildUrl = (path: string, query?: RequestOptions['query']) => {
    const url = `${env.apiBaseUrl}${path}`;
    if (!query) return url;
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) params.set(key, String(value));
    }
    const qs = params.toString();
    return qs ? `${url}?${qs}` : url;
};

const parseBody = async (res: Response): Promise<unknown> => {
    if (res.status === 204) return undefined;
    const text = await res.text();
    if (!text) return undefined;
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
};

const errorMessage = (body: unknown, status: number) => {
    if (body && typeof body === 'object' && 'message' in body && typeof body.message === 'string') {
        return body.message;
    }
    return `Request failed (${status})`;
};

/**
 * The single way the app talks to the backend: base URL, JSON, auth header, timeout,
 * abort, and typed `ApiError`s. Use `useAuthedApi()` for endpoints that need a token.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', query, body, token, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options;

    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    let requestBody: BodyInit | undefined;
    if (body instanceof FormData) {
        requestBody = body;
    } else if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        requestBody = JSON.stringify(body);
    }

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
    }, timeoutMs);
    const onExternalAbort = () => controller.abort();
    if (signal?.aborted) controller.abort();
    signal?.addEventListener('abort', onExternalAbort);

    try {
        const res = await fetch(buildUrl(path, query), {
            method,
            headers,
            body: requestBody,
            signal: controller.signal,
        });
        const data = await parseBody(res);
        if (!res.ok) throw new ApiError(errorMessage(data, res.status), res.status, data);
        return data as T;
    } catch (error) {
        if (timedOut) throw new ApiError('Request timed out', 408);
        throw error; // ApiError, or the AbortError from an external cancel (React Query handles it)
    } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', onExternalAbort);
    }
}
