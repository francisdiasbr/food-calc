import { kv } from './kv';
import { DailyMealEntry } from '../../dailyTracker/types';

/**
 * Modo offline.
 *
 * - Estado: `offline` (a última requisição falhou por rede) e `pending` (tamanho da fila).
 * - Leitura: o cliente da API (`service/api/api.ts`) guarda no IndexedDB os GETs que os serviços
 *   marcam com `cache: true` e devolve a última cópia quando a rede falha.
 * - Escrita: a fila abaixo é do Planner. Criar, editar e remover lançamentos do diário entram
 *   nela quando a rede falha (o `DailyMealsService` declara isso via `fallback`) e são
 *   reenviados na ordem ao voltar a conexão, com o app aberto — o Safari do iPhone não
 *   tem sincronização em segundo plano.
 */

type Op =
  | { body: Omit<DailyMealEntry, '_id'>; kind: 'create'; localId: string }
  | { body: Partial<DailyMealEntry>; id: string; kind: 'patch' }
  | { id: string; kind: 'delete' };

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

// ---------- fila de escrita do Planner

/** Lista do diário + fila: pendentes aparecem, edições e remoções pendentes valem. */
export function overlayQueue(entries: DailyMealEntry[]): DailyMealEntry[] {
  let list = [...entries];
  for (const op of queue) {
    if (op.kind === 'create') list.push({ ...op.body, _id: op.localId });
    else if (op.kind === 'patch') list = list.map(e => e._id === op.id ? { ...e, ...op.body } : e);
    else list = list.filter(e => e._id !== op.id);
  }
  return list;
}

export async function queueCreate(body: Omit<DailyMealEntry, '_id'>): Promise<DailyMealEntry> {
  const localId = `${LOCAL_PREFIX}${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  queue.push({ body, kind: 'create', localId });
  await persist();
  return { ...body, _id: localId };
}

export async function queuePatch(id: string, body: Partial<DailyMealEntry>): Promise<Partial<DailyMealEntry>> {
  const created = queue.find(op => op.kind === 'create' && op.localId === id);
  if (created && created.kind === 'create') created.body = { ...created.body, ...body };
  else queue.push({ body, id, kind: 'patch' });
  await persist();
  return body;
}

export async function queueDelete(id: string): Promise<void> {
  if (isLocalId(id)) queue = queue.filter(op => !(op.kind === 'create' && op.localId === id));
  else queue.push({ id, kind: 'delete' });
  await persist();
}

/** Reenvia a fila na ordem; para na primeira falha de rede e tenta de novo na próxima volta. */
export async function flushQueue() {
  if (flushing || queue.length === 0) return;
  flushing = true;
  // Import dinâmico: o serviço importa o cliente da API, que importa este módulo.
  // Usa os verbos crus do BaseService (sem `fallback`), senão uma falha de rede
  // voltaria para a fila em vez de interromper o reenvio.
  const { default: dailyMeals } = await import('../../dailyTracker/service/DailyMealsService');
  try {
    while (queue.length > 0) {
      const op = queue[0];
      if (op.kind === 'create') {
        const saved = await dailyMeals.post<DailyMealEntry>(op.body);
        // operações seguintes podem apontar para o id provisório
        for (const later of queue.slice(1)) {
          if (later.kind !== 'create' && later.id === op.localId) later.id = saved._id;
        }
      } else if (op.kind === 'patch') {
        await dailyMeals.patch(op.id, op.body);
      } else {
        await dailyMeals.remove(op.id);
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
