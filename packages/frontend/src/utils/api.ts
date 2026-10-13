import { API_BASE } from './apiBase';
import { isCacheable, cacheKey, readCached, queueCreate, queuePatch, queueDelete, isLocalId, setOffline } from '../offline';
import { kv } from '../offline/kv';

/**
 * Erro de uma chamada à API, já com a mensagem que o backend devolveu.
 *
 * As rotas respondem `{ error: string }` em falhas conhecidas (404 de alimento
 * não encontrado, 429 de rate limit da Edamam, NF-e inválida). `message` carrega
 * esse texto quando existe, para a UI exibir direto sem reinventar a frase.
 */
export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

type Method = 'DELETE' | 'GET' | 'PATCH' | 'POST' | 'PUT';

const DAILY = '/api/daily-meals';
const isDailyEntry = (path: string) => path.startsWith(DAILY + '/') && !path.startsWith(DAILY + '/bulk');
const entryId = (path: string) => path.slice(DAILY.length + 1);

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  // Lançamento ainda não enviado: a edição/remoção vai para a fila, não para o servidor
  if (isDailyEntry(path) && isLocalId(entryId(path))) {
    const id = entryId(path);
    if (method === 'PATCH') return queuePatch(id, body as Partial<never>) as T;
    if (method === 'DELETE') return queueDelete(id) as T;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      ...(body !== undefined && {
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      }),
    });
  } catch (err) {
    // Sem rede: leitura cai no cache, escrita no diário vai para a fila
    setOffline(true);
    if (method === 'GET' && isCacheable(path)) {
      const cached = await readCached<T>(path);
      if (cached !== undefined) return cached;
    }
    if (method === 'POST' && path === DAILY) return queueCreate(body as Parameters<typeof queueCreate>[0]) as T;
    if (method === 'PATCH' && isDailyEntry(path)) return queuePatch(entryId(path), body as Partial<never>) as T;
    if (method === 'DELETE' && isDailyEntry(path)) return queueDelete(entryId(path)) as T;
    throw err;
  }
  setOffline(false);

  // Lê o corpo uma única vez: serve tanto para o payload de sucesso
  // quanto para a mensagem de erro do backend.
  const text = await res.text();
  const data = text ? safeParse(text) : undefined;

  if (!res.ok) {
    const message = (data as { error?: string } | undefined)?.error;
    throw new ApiError(message || `Erro ${res.status}`, res.status);
  }

  if (method === 'GET' && isCacheable(path)) kv.set(cacheKey(path), data).catch(() => { /* sem IndexedDB, segue online */ });
  return data as T;
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export const api = {
  delete: <T = void>(path: string, body?: unknown) => request<T>('DELETE', path, body),
  get: <T>(path: string) => request<T>('GET', path),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
};
