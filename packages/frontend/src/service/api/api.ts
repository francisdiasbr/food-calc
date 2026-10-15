import { API_BASE } from './apiBase';
import { setOffline } from '../../app/offline';
import { kv } from '../../app/offline/kv';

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

/** Comportamento sem rede, declarado por quem conhece o domínio (os serviços). */
export interface RequestOptions<T> {
  /** GET: guarda a resposta no IndexedDB e, quando a rede falha, devolve a última cópia. */
  cache?: boolean;
  /** Quando a rede falha, resolve com este valor em vez de lançar (ex.: fila local do Planner). */
  fallback?: () => Promise<T>;
}

type Method = 'DELETE' | 'GET' | 'PATCH' | 'POST' | 'PUT';

const cacheKey = (path: string) => `get:${path}`;

/** `path` vem sem o `/api/` (ex.: `favorites/image?foodKey=…`), como no BaseApi do siga-front. */
async function request<T>(method: Method, resource: string, body?: unknown, options: RequestOptions<T> = {}): Promise<T> {
  const path = `/api/${resource}`;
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
    setOffline(true);
    if (options.fallback) return options.fallback();
    if (options.cache) {
      const cached = await kv.get<T>(cacheKey(path));
      if (cached !== undefined) return cached;
    }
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

  if (method === 'GET' && options.cache) kv.set(cacheKey(path), data).catch(() => { /* sem IndexedDB, segue online */ });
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
  delete: <T = void>(path: string, body?: unknown, options?: RequestOptions<T>) => request<T>('DELETE', path, body, options),
  get: <T>(path: string, options?: RequestOptions<T>) => request<T>('GET', path, undefined, options),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions<T>) => request<T>('PATCH', path, body, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions<T>) => request<T>('POST', path, body, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions<T>) => request<T>('PUT', path, body, options),
};
