import { beforeEach, describe, expect, it, vi } from 'vitest';
import ReceiptsService from '../ReceiptsService';

beforeEach(() => { vi.clearAllMocks(); });

describe('ReceiptsService', () => {
  it('saveManual monta a nota: loja e produtos em maiúsculas, meio-dia local e total somado', () => {
    const post = vi.spyOn(ReceiptsService, 'post').mockResolvedValue({});
    ReceiptsService.saveManual('  zaffari ', '2026-10-14', [{ name: ' leite ', price: 5.5 }, { name: 'pão', price: 2 }]);
    expect(post).toHaveBeenCalledWith({
      discount: 0,
      issuedAt: new Date('2026-10-14T12:00:00').toISOString(),
      number: '',
      products: [
        { name: 'LEITE', quantity: 1, total: 5.5, unit: 'UN', unitPrice: 5.5 },
        { name: 'PÃO', quantity: 1, total: 2, unit: 'UN', unitPrice: 2 },
      ],
      series: '',
      store: { address: '', cnpj: '', name: 'ZAFFARI' },
      total: 7.5,
      url: '',
    });
  });

  it('loadNfe e loadComparison usam as sub-rotas, com a URL sem espaços', () => {
    const post = vi.spyOn(ReceiptsService, 'post').mockResolvedValue({});
    ReceiptsService.loadNfe('  https://nfe ');
    ReceiptsService.loadComparison([], 'atacadao');
    expect(post).toHaveBeenNthCalledWith(1, { url: 'https://nfe' }, 'receipts/fetch');
    expect(post).toHaveBeenNthCalledWith(2, { products: [], store: 'atacadao' }, 'receipts/compare');
  });
});
