import { API_BASE } from './apiBase';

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

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    ...(body !== undefined && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });

  // Lê o corpo uma única vez: serve tanto para o payload de sucesso
  // quanto para a mensagem de erro do backend.
  const text = await res.text();
  const data = text ? safeParse(text) : undefined;

  if (!res.ok) {
    const message = (data as { error?: string } | undefined)?.error;
    throw new ApiError(message || `Erro ${res.status}`, res.status);
  }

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
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: <T = void>(path: string, body?: unknown) => request<T>('DELETE', path, body),
};
