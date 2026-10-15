import BaseService from '../../service/BaseService';
import { CompareResult, ParsedReceipt, PaymentMethod, Receipt, ReceiptProduct, Store } from '../types';

/** Item digitado na compra manual, já validado e com preço numérico. */
export interface ManualReceiptItem {
  name: string;
  price: number;
}

const toProduct = ({ name, price }: ManualReceiptItem): ReceiptProduct =>
  ({ name: name.trim().toUpperCase(), quantity: 1, total: price, unit: 'UN', unitPrice: price });

class ReceiptsService extends BaseService {
  prefix = 'receipts';

  loadAll() {
    return this.get<Receipt[]>();
  }

  /** Busca preços dos produtos da nota em outro mercado. */
  loadComparison(products: ReceiptProduct[], store: Store) {
    return this.post<CompareResult[]>({ products, store }, `${this.prefix}/compare`);
  }

  /** Lê a NF-e pela URL do QR code; lança `ApiError` com a mensagem do backend. */
  loadNfe(url: string) {
    return this.post<ParsedReceipt>({ url: url.trim() }, `${this.prefix}/fetch`);
  }

  /** Compra sem NF-e: loja, data (`yyyy-mm-dd`, meio-dia local) e itens a preço unitário. */
  saveManual(storeName: string, date: string, items: ManualReceiptItem[]) {
    const products = items.map(toProduct);
    return this.post<Receipt>({
      discount: 0,
      issuedAt: new Date(date + 'T12:00:00').toISOString(),
      number: '',
      products,
      series: '',
      store: { address: '', cnpj: '', name: storeName.trim().toUpperCase() },
      total: products.reduce((sum, p) => sum + p.total, 0),
      url: '',
    });
  }

  /** Grava a NF-e lida por `loadNfe`, junto da URL de origem. */
  saveNfe(receipt: ParsedReceipt, url: string) {
    return this.post<Receipt>({ ...receipt, url: url.trim() });
  }

  updatePaymentMethod(id: string, paymentMethod: PaymentMethod) {
    return this.patch<Receipt>(id, { paymentMethod });
  }
}

export default new ReceiptsService();
