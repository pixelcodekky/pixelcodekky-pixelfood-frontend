import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { ApiError, apiRequest } from './apiClient';

const API = 'http://api.test';

describe('apiRequest', () => {
    it('GETs JSON from the base URL with query params, dropping undefined', async () => {
        let url = '';
        server.use(
            http.get(`${API}/api/things`, ({ request }) => {
                url = request.url;
                return HttpResponse.json([{ id: 1 }]);
            }),
        );

        const data = await apiRequest<{ id: number }[]>('/api/things', {
            query: { page: 2, q: 'laksa', skip: undefined },
        });

        expect(data).toEqual([{ id: 1 }]);
        expect(url).toBe(`${API}/api/things?page=2&q=laksa`);
    });

    it('sends the bearer token when given', async () => {
        let auth: string | null = null;
        server.use(
            http.get(`${API}/api/me`, ({ request }) => {
                auth = request.headers.get('authorization');
                return HttpResponse.json({});
            }),
        );

        await apiRequest('/api/me', { token: 'abc' });
        expect(auth).toBe('Bearer abc');
    });

    it('sends objects as JSON with a content type', async () => {
        let received: { contentType: string | null; body: unknown } | undefined;
        server.use(
            http.post(`${API}/api/items`, async ({ request }) => {
                received = {
                    contentType: request.headers.get('content-type'),
                    body: await request.json(),
                };
                return HttpResponse.json({ ok: true });
            }),
        );

        await apiRequest('/api/items', { method: 'POST', body: { name: 'Laksa' } });
        expect(received).toEqual({
            contentType: 'application/json',
            body: { name: 'Laksa' },
        });
    });

    it('sends FormData as-is (multipart, no JSON content type)', async () => {
        let contentType: string | null = null;
        let name: FormDataEntryValue | null = null;
        server.use(
            http.put(`${API}/api/upload`, async ({ request }) => {
                contentType = request.headers.get('content-type');
                name = (await request.formData()).get('name');
                return HttpResponse.json({});
            }),
        );

        const form = new FormData();
        form.append('name', 'Laksa');
        await apiRequest('/api/upload', { method: 'PUT', body: form });

        expect(contentType).toMatch(/^multipart\/form-data/);
        expect(name).toBe('Laksa');
    });

    it('returns undefined for 204 No Content', async () => {
        server.use(
            http.delete(`${API}/api/items/1`, () => new HttpResponse(null, { status: 204 })),
        );
        await expect(apiRequest('/api/items/1', { method: 'DELETE' })).resolves.toBeUndefined();
    });

    it('throws ApiError with status and the server message on non-2xx', async () => {
        server.use(
            http.get(`${API}/api/missing`, () =>
                HttpResponse.json({ message: 'Restaurant not found' }, { status: 404 }),
            ),
        );

        const error = await apiRequest('/api/missing').catch((e: unknown) => e);
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({
            status: 404,
            message: 'Restaurant not found',
            body: { message: 'Restaurant not found' },
        });
    });

    it('falls back to a generic message when the error body has none', async () => {
        server.use(http.get(`${API}/api/boom`, () => new HttpResponse('oops', { status: 500 })));
        await expect(apiRequest('/api/boom')).rejects.toMatchObject({
            status: 500,
            message: 'Request failed (500)',
        });
    });

    it('times out with a 408 ApiError', async () => {
        server.use(
            http.get(`${API}/api/slow`, async () => {
                await delay('infinite');
                return HttpResponse.json({});
            }),
        );
        await expect(apiRequest('/api/slow', { timeoutMs: 20 })).rejects.toMatchObject({
            name: 'ApiError',
            status: 408,
            message: 'Request timed out',
        });
    });

    it('rejects with an AbortError when the caller aborts', async () => {
        server.use(
            http.get(`${API}/api/slow`, async () => {
                await delay('infinite');
                return HttpResponse.json({});
            }),
        );
        const controller = new AbortController();
        const request = apiRequest('/api/slow', { signal: controller.signal });
        controller.abort();
        await expect(request).rejects.toMatchObject({ name: 'AbortError' });
    });
});
