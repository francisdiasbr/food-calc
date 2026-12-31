import { Page } from '@playwright/test';
import * as F from './fixtures';

export interface RecordedRequest {
  body: unknown;
  method: string;
  path: string;
}

type Doc = Record<string, unknown> & { _id: string };

/** Respostas de leitura por caminho (sem a query). Copiadas a cada teste, que pode alterá-las. */
const GETS = (): Record<string, unknown> => structuredClone({
  '/api/credits': F.credits,
  '/api/daily-meals': F.dailyMeals,
  '/api/daily-meals/summary': F.summary,
  '/api/favorites': F.favorites,
  '/api/favorites/image': { foodImage: null },
  '/api/meal-photos': [],
  '/api/meals': [],
  '/api/periods': [{ _id: 'p1', end: '2026-09-09', start: '2026-09-06' }],
  '/api/profile': F.profile,
  '/api/receipts': F.receipts,
  '/api/recipe-categories': [],
  '/api/recipes': F.recipes,
});

/**
 * Simula a API do backend: leituras saem das fixtures, escritas são registradas em `requests` e respondidas
 * como o backend faria (POST devolve o documento com _id, PATCH devolve o documento atualizado...).
 * `overrides` troca a resposta de leitura de um caminho; `offline` faz toda requisição falhar por rede;
 * `failWrites` faz as escritas cujo `MÉTODO /caminho` casar responderem 500, como uma falha do servidor.
 */
export async function mockApi(page: Page, overrides: Record<string, unknown> = {}, { failWrites }: { failWrites?: RegExp } = {}) {
  const gets = { ...GETS(), ...overrides };
  const docs = new Map<string, Doc>();
  for (const value of Object.values(gets)) {
    for (const doc of Array.isArray(value) ? value : []) if (doc && typeof doc === 'object' && '_id' in doc) docs.set(doc._id, doc);
  }
  const requests: RecordedRequest[] = [];
  const state = { offline: false };
  let seq = 0;

  await page.route(/:3001\/api\//, async (route) => {
    if (state.offline) return route.abort('internetdisconnected');
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ body: JSON.stringify(body), contentType: 'application/json', status });

    if (req.method() === 'GET') {
      if (path in gets) return json(gets[path]);
      if (/^\/api\/parse-nutrition-label\/.+\/result$/.test(path)) return json({ status: 'pending' });
      return json({ error: 'não simulado' }, 404);
    }

    const body = req.postData() ? JSON.parse(req.postData()!) : undefined;
    requests.push({ body, method: req.method(), path });
    if (failWrites?.test(`${req.method()} ${path}`)) return json({ error: 'falha simulada' }, 500);
    const id = path.split('/').pop()!;

    if (path === '/api/calories') {
      if (body.food === 'erro') return json({ error: 'Alimento não encontrado.' }, 404);
      return json(F.calories(body.food, body.quantity));
    }
    if (path === '/api/receipts/compare') return json(F.compare);
    if (path === '/api/receipts/fetch') return json(F.parsedReceipt);
    if (path === '/api/daily-meals/bulk' && req.method() === 'POST') {
      return json(body.entries.map((e: object) => ({ ...e, _id: `novo-${++seq}` })));
    }
    if (path === '/api/daily-meals/bulk' && req.method() === 'PATCH') {
      return json(body.ids.map((i: string) => ({ ...docs.get(i), date: body.date, period: body.period })));
    }
    if (req.method() === 'POST') {
      const doc = { ...body, _id: `novo-${++seq}` };
      docs.set(doc._id, doc);
      return json(doc);
    }
    if ((req.method() === 'PATCH' || req.method() === 'PUT') && docs.has(id)) {
      const doc = { ...docs.get(id)!, ...body };
      docs.set(id, doc);
      return json(doc);
    }
    if (req.method() === 'PUT') return json(body);
    return json({});
  });

  return { requests, setOffline: (value: boolean) => { state.offline = value; } };
}
