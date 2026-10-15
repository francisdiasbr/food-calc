import { beforeEach, describe, expect, it, vi } from 'vitest';
import BaseService from '../BaseService';
import { api } from '../api/api';

vi.mock('../api/api', () => ({
  api: { delete: vi.fn(), get: vi.fn(), patch: vi.fn(), post: vi.fn(), put: vi.fn() },
}));

class Things extends BaseService {
  prefix = 'things';
}
const things = new Things();

beforeEach(() => { vi.clearAllMocks(); });

describe('BaseService', () => {
  it('monta os caminhos a partir do prefix (o cliente acrescenta o /api/)', () => {
    things.get();
    things.get('42');
    things.post({ a: 1 });
    things.patch('42', { a: 2 });
    things.put({ a: 3 });
    things.remove('42');
    things.delete({ key: 'k' });
    expect(api.get).toHaveBeenNthCalledWith(1, 'things', undefined);
    expect(api.get).toHaveBeenNthCalledWith(2, 'things/42', undefined);
    expect(api.post).toHaveBeenCalledWith('things', { a: 1 }, undefined);
    expect(api.patch).toHaveBeenCalledWith('things/42', { a: 2 }, undefined);
    expect(api.put).toHaveBeenCalledWith('things', { a: 3 }, undefined);
    expect(api.delete).toHaveBeenNthCalledWith(1, 'things/42', undefined, undefined);
    expect(api.delete).toHaveBeenNthCalledWith(2, 'things', { key: 'k' }, undefined);
  });

  it('aceita outro prefixo como penúltimo argumento e repassa as options', () => {
    const options = { cache: true };
    things.search({ day: '2026-10-15', q: 'a b' }, 'things/summary', options);
    things.search();
    expect(api.get).toHaveBeenNthCalledWith(1, 'things/summary?day=2026-10-15&q=a+b', options);
    expect(api.get).toHaveBeenNthCalledWith(2, 'things', undefined);
  });
});
