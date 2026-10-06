import { kv } from './kv';
import { DailyMealEntry } from '../types';

/**
 * Modo offline do Planner.
 *
 * - Leitura: as respostas de GET das rotas em CACHED_GETS ficam no IndexedDB; sem rede, o cliente
 *   da API devolve a última cópia (com os lançamentos pendentes sobrepostos no diário).
 * - Escrita: criar, editar quantidade e remover lançamentos do diário entram numa fila local quando
 *   a rede falha, e são reenviados na ordem ao voltar a conexão (com o app aberto — o Safari do
 *   iPhone não tem sincronização em segundo plano).
 */

export const CACHED_GETS = ['/api/favorites', '/api/meals', '/api/recipes', '/api/profile', '/api/daily-meals', '/api/recipe-categories'];

type Op =
  | { kind: 'create'; localId: string; body: Omit<DailyMealEntry, '_id'> }
  | { kind: 'patch'; id: string; body: Partial<DailyMealEntry> }
  | { kind: 'delete'; id: string };

const QUEUE_KEY = 'queue';
const LOCAL_PREFIX = 'local-';

let queue: Op[] = [];
let offline = !navigator.onLine;
let flushing = false;
const listeners = new Set<() => void>();

export const isLocalId = (id: string) => id.startsWith(LOCAL_PREFIX);

function notify() { listeners.forEach(fn => fn()); }

/** Estado observável: sem rede e quantos lançamentos aguardam envio. */
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
export function getStatus() {
  return { offline, pending: queue.length };
}

export function setOffline(value: boolean) {
  if (offline === value) return;
  offline = value;
  notify();
}

async function persist() {
  await kv.set(QUEUE_KEY, queue);
  notify();
}

export async function initOffline() {
  queue = (await kv.get<Op[]>(QUEUE_KEY)) ?? [];
  notify();
  window.addEventListener('online', () => { setOffline(false); flushQueue(); });
  window.addEventListener('offline', () => setOffline(true));
  if (navigator.onLine) flushQueue();
}

// ---------- cache de leitura

export const cacheKey = (path: string) => `get:${path}`;

export function isCacheable(path: string) {
  return CACHED_GETS.some(p => path === p || path.startsWith(p + '?') || path.startsWith(p + '/'));
}

export async function readCached<T>(path: string): Promise<T | undefined> {
  const data = await kv.get<T>(cacheKey(path));
  if (data === undefined) return undefined;
  return path.startsWith('/api/daily-meals?') ? (overlayQueue(data as DailyMealEntry[]) as T) : data;
}

// Diário em cache + fila: pendentes aparecem, edições e remoções pendentes valem
function overlayQueue(entries: DailyMealEntry[]): DailyMealEntry[] {
  let list = [...entries];
  for (const op of queue) {
    if (op.kind === 'create') list.push({ ...op.body, _id: op.localId });
    else if (op.kind === 'patch') list = list.map(e => e._id === op.id ? { ...e, ...op.body } : e);
    else list = list.filter(e => e._id !== op.id);
  }
  return list;
}

// ---------- fila de escrita

export async function queueCreate(body: Omit<DailyMealEntry, '_id'>): Promise<DailyMealEntry> {
  const localId = `${LOCAL_PREFIX}${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  queue.push({ kind: 'create', localId, body });
  await persist();
  return { ...body, _id: localId };
}

export async function queuePatch(id: string, body: Partial<DailyMealEntry>): Promise<Partial<DailyMealEntry>> {
  const created = queue.find(op => op.kind === 'create' && op.localId === id);
  if (created && created.kind === 'create') created.body = { ...created.body, ...body };
  else queue.push({ kind: 'patch', id, body });
  await persist();
  return body;
}

export async function queueDelete(id: string): Promise<void> {
  if (isLocalId(id)) queue = queue.filter(op => !(op.kind === 'create' && op.localId === id));
  else queue.push({ kind: 'delete', id });
  await persist();
}

/** Reenvia a fila na ordem; para na primeira falha de rede e tenta de novo na próxima volta. */
export async function flushQueue() {
  if (flushing || queue.length === 0) return;
  flushing = true;
  const { api } = await import('../utils/api');
  try {
    while (queue.length > 0) {
      const op = queue[0];
      if (op.kind === 'create') {
        const saved = await api.post<DailyMealEntry>('/api/daily-meals', op.body);
        // operações seguintes podem apontar para o id provisório
        for (const later of queue.slice(1)) {
          if (later.kind !== 'create' && later.id === op.localId) later.id = saved._id;
        }
      } else if (op.kind === 'patch') {
        await api.patch(`/api/daily-meals/${op.id}`, op.body);
      } else {
        await api.delete(`/api/daily-meals/${op.id}`);
      }
      queue.shift();
      await persist();
    }
    setOffline(false);
  } catch (err) {
    // Erro de rede: fica na fila. Erro do servidor (4xx/5xx): descarta para não travar o resto.
    if (!(err instanceof TypeError)) { queue.shift(); await persist(); flushing = false; return flushQueue(); }
    setOffline(true);
  } finally {
    flushing = false;
  }
}
