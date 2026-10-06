import { Router, Request, Response } from 'express';
import { PAYMENT_METHODS, Receipt } from '../models/Receipt.js';
import { extractChave, parseChave } from '../utils/nfeKey.js';
import { ReceiptProduct, SVRS_HOST, fetchFromSvrs, fetchFromSefaz } from '../services/nfeFetch.js';
import {
  CompareOption, WeightInfo, calcMatchedPPU, extractWeightOrCount, getPricePerUnit,
  getProductWeight, isRelevantMatch, searchAtacadao, searchCarrefour,
} from '../services/priceCompare.js';
import { handle } from '../utils/handle.js';

const router = Router();

// POST /api/receipts/compare — compare receipt products against Atacadão or Carrefour
router.post('/compare', async (req: Request, res: Response) => {
  const { products, store = 'atacadao' } = req.body;

  if (!Array.isArray(products) || products.length === 0) {
    res.status(400).json({ error: 'products array required' });
    return;
  }
  if (store !== 'atacadao' && store !== 'carrefour') {
    res.status(400).json({ error: 'store must be "atacadao" or "carrefour"' });
    return;
  }

  const results = [];

  for (const p of products as ReceiptProduct[]) {
    try {
      const receiptWeight = getProductWeight(p);
      const receiptPPU = receiptWeight ? getPricePerUnit(p.unitPrice, receiptWeight) : null;
      const receiptActualBase = p.unit === 'KG'
        ? p.quantity * 1000
        : (() => { const w = extractWeightOrCount(p.name); return w ? p.quantity * w.value : null; })();

      const scoreAndSort = (items: Array<{ name: string; mWeight: WeightInfo | null; available: boolean; relevant: boolean }>) =>
        items.sort((a, b) => {
          if (a.relevant !== b.relevant) return a.relevant ? -1 : 1;
          // For granel receipts: products with no fixed weight (sold by the kilo) rank first
          if (receiptWeight?.isGranel) {
            const aGranel = a.mWeight === null;
            const bGranel = b.mWeight === null;
            if (aGranel !== bGranel) return aGranel ? -1 : 1;
          }
          const ra = a.mWeight && receiptWeight && a.mWeight.dimension === receiptWeight.dimension
            ? Math.max(receiptWeight.value, a.mWeight.value) / Math.min(receiptWeight.value, a.mWeight.value)
            : Infinity;
          const rb = b.mWeight && receiptWeight && b.mWeight.dimension === receiptWeight.dimension
            ? Math.max(receiptWeight.value, b.mWeight.value) / Math.min(receiptWeight.value, b.mWeight.value)
            : Infinity;
          if (ra !== rb) return ra - rb;
          if (a.available !== b.available) return a.available ? -1 : 1;
          return 0;
        });

      const buildOption = (name: string, price: number | null, link: string | null, mWeight: WeightInfo | null): CompareOption => {
        const mPPU = price != null && price > 0 && mWeight && receiptWeight && receiptPPU &&
          mWeight.dimension === receiptWeight.dimension
          ? calcMatchedPPU(price, mWeight, receiptPPU.label)
          : null;
        return { name, price, link, pricePerUnit: mPPU };
      };

      // Exclui opções com diferença de quantidade superior a 10× (ex: 1kg vs 20kg).
      // Produtos a granel ficam isentos porque o value=1000 é referencial, não o peso real comprado.
      const ratioOk = (mWeight: WeightInfo | null): boolean => {
        if (!mWeight || !receiptWeight || receiptWeight.isGranel) return true;
        if (mWeight.dimension !== receiptWeight.dimension) return true;
        return Math.max(receiptWeight.value, mWeight.value) / Math.min(receiptWeight.value, mWeight.value) <= 10;
      };

      let options: CompareOption[] = [];

      if (store === 'atacadao') {
        const data = await searchAtacadao(p.name);

        const scored = scoreAndSort(data
          .filter((item: any) => item.productName)
          .map((item: any) => ({
            item,
            name: item.productName as string,
            mWeight: extractWeightOrCount(item.productName),
            available: item.items?.[0]?.sellers?.[0]?.commertialOffer?.IsAvailable ?? false,
            relevant: isRelevantMatch(p.name, item.productName),
          })));

        options = scored
          .filter((s: any) => s.relevant && ratioOk(s.mWeight))
          .slice(0, 5)
          .map((s: any) => {
            const offer = s.item?.items?.[0]?.sellers?.[0]?.commertialOffer;
            const price: number | null = (offer?.Price != null && offer.Price > 0) ? offer.Price : null;
            return buildOption(s.name, price, s.item?.link ?? null, s.mWeight);
          });
      } else {
        const data = await searchCarrefour(p.name);

        const scored = scoreAndSort(data
          .filter(r => r.name)
          .map(r => ({
            r,
            name: r.name,
            mWeight: extractWeightOrCount(r.name),
            available: r.price != null && r.price > 0,
            relevant: isRelevantMatch(p.name, r.name),
          })));

        options = scored
          .filter((s: any) => s.relevant && ratioOk(s.mWeight))
          .slice(0, 5)
          .map((s: any) => buildOption(s.name, s.r.price, s.r.link, s.mWeight));
      }

      results.push({
        receiptName: p.name, receiptUnitPrice: p.unitPrice, receiptUnit: p.unit,
        receiptPricePerUnit: receiptPPU,
        receiptActualBase,
        options,
      });
    } catch {
      results.push({
        receiptName: p.name, receiptUnitPrice: p.unitPrice, receiptUnit: p.unit,
        receiptPricePerUnit: null, receiptActualBase: null, options: [],
      });
    }

    await new Promise(resolve => setTimeout(resolve, 120));
  }

  console.log(`[Receipts] Compare (${store}): ${results.filter((r: any) => r.options?.length > 0).length}/${results.length} com opções`);
  res.json(results);
});

// POST /api/receipts/fetch — busca e parseia a NF-e sem salvar.
// Aceita a URL do QR code, a URL do portal da SEFAZ, ou a chave de 44 dígitos.
router.post('/fetch', async (req: Request, res: Response) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string') {
    res.status(400).json({ error: 'url is required' });
    return;
  }

  const chave = extractChave(url);
  if (!chave) {
    res.status(400).json({
      error: 'Não reconheci uma chave de acesso válida. Cole a URL do QR code, a URL da SEFAZ-RS, ou os 44 dígitos da chave.',
    });
    return;
  }
  const info = parseChave(chave);

  // Só a URL do QR code (que carrega o hash de autenticação) vai ao SVRS;
  // qualquer outra entrada vira uma consulta por chave na SEFAZ. Isso também
  // fecha o SSRF: nunca buscamos uma URL arbitrária vinda do cliente.
  const isSvrsQr = url.includes(SVRS_HOST) && /[?&]p=/.test(url);

  try {
    console.log(`[Receipts] Fetching NF-e ${chave} via ${isSvrsQr ? 'SVRS' : 'SEFAZ-RS'}`);
    const parsed = isSvrsQr ? await fetchFromSvrs(url) : await fetchFromSefaz(info);

    if (parsed.products.length === 0) {
      res.status(422).json({
        error: 'A nota foi encontrada, mas nenhum item foi lido. O layout do portal pode ter mudado.',
      });
      return;
    }

    console.log(`[Receipts] Parsed: "${parsed.store.name}" — ${parsed.products.length} products — R$ ${parsed.total}`);
    res.json({ ...parsed, chave });
  } catch (error) {
    console.error('[Receipts] Error fetching NF-e:', error);
    res.status(502).json({ error: 'Falha ao consultar a nota no portal. Tente novamente.' });
  }
});

// GET /api/receipts
router.get('/', handle('[Receipts] Error listing:', 'Failed to list receipts', async (_req: Request, res: Response) => {
  const receipts = await Receipt.find().sort({ issuedAt: -1 });
  res.json(receipts);
}));

// POST /api/receipts — save a receipt
router.post('/', handle('[Receipts] Error saving:', 'Failed to save receipt', async (req: Request, res: Response) => {
  const { url, chave, store, issuedAt, number, series, total, discount, products } = req.body;

  if (!store?.name || !issuedAt || !products || !Array.isArray(products)) {
    res.status(400).json({ error: 'store.name, issuedAt and products are required' });
    return;
  }

  // A mesma nota pode ser colada duas vezes — devolve a existente em vez de duplicar
  if (chave) {
    const existing = await Receipt.findOne({ chave });
    if (existing) {
      console.log(`[Receipts] Já salva: ${chave}`);
      res.status(200).json(existing);
      return;
    }
  }

  const date = new Date(issuedAt);
  const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

  const receipt = await Receipt.create({
    url,
    chave: chave || undefined,
    store,
    issuedAt: date,
    number: number || '',
    series: series || '',
    total,
    discount: discount || 0,
    products,
    month,
  });

  console.log(`[Receipts] Saved: "${store.name}" — ${products.length} products — R$ ${total}`);
  res.status(201).json(receipt);
}));

// PATCH /api/receipts/:id — update paymentMethod
router.patch('/:id', async (req: Request, res: Response) => {
  const { paymentMethod } = req.body;
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    res.status(400).json({ error: `paymentMethod must be one of: ${PAYMENT_METHODS.map(m => `"${m}"`).join(', ')}` });
    return;
  }
  try {
    const receipt = await Receipt.findByIdAndUpdate(
      req.params.id,
      { paymentMethod },
      { new: true }
    );
    if (!receipt) { res.status(404).json({ error: 'Not found' }); return; }
    res.json(receipt);
  } catch {
    res.status(500).json({ error: 'Failed to update' });
  }
});

// DELETE /api/receipts/:id
router.delete('/:id', handle('[Receipts] Error deleting:', 'Failed to delete receipt', async (req: Request, res: Response) => {
  await Receipt.findByIdAndDelete(req.params.id);
  console.log(`[Receipts] Deleted: ${req.params.id}`);
  res.json({ success: true });
}));

export default router;
