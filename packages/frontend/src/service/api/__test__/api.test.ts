import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from '../api';
import { kv } from '../../../app/offline/kv';
import { setOffline } from '../../../app/offline';

vi.mock('../../../app/offline/kv', () => ({ kv: { get: vi.fn(), set: vi.fn(() => Promise.resolve()) } }));
vi.mock('../../../app/offline', () => ({ setOffline: vi.fn() }));

const fetchMock = vi.fn();
const respond = (status: number, body?: unknown) =>
  Promise.resolve(new Response(body === undefined ? '' : JSON.stringify(body), { status }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', fetchMock);
});

describe('api', () => {
  it('chama /api/<recurso> com JSON no corpo e devolve a resposta', async () => {
    fetchMock.mockReturnValueOnce(respond(200, { ok: true }));
    await expect(api.post('things', { a: 1 })).resolves.toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/things$/);
    expect(init).toMatchObject({ body: '{"a":1}', headers: { 'Content-Type': 'application/json' }, method: 'POST' });
    expect(setOffline).toHaveBeenCalledWith(false);
  });

  it('lança ApiError com a mensagem que o backend mandou', async () => {
    fetchMock.mockReturnValueOnce(respond(404, { error: 'Alimento não encontrado.' }));
    const err = await api.get('calories').catch(e => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ message: 'Alimento não encontrado.', status: 404 });
  });

  it('com cache, guarda o GET e devolve a cópia quando a rede falha', async () => {
    fetchMock.mockReturnValueOnce(respond(200, [1, 2]));
    await api.get('things', { cache: true });
    expect(kv.set).toHaveBeenCalledWith('get:/api/things', [1, 2]);

    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    vi.mocked(kv.get).mockResolvedValueOnce([1, 2]);
    await expect(api.get('things', { cache: true })).resolves.toEqual([1, 2]);
    expect(setOffline).toHaveBeenCalledWith(true);
  });

  it('sem rede, usa o fallback em vez de lançar; sem fallback nem cache, lança', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(api.post('things', {}, { fallback: () => Promise.resolve('na fila') })).resolves.toBe('na fila');
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(api.post('things', {})).rejects.toBeInstanceOf(TypeError);
  });
});
