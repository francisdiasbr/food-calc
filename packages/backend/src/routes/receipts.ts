import { Router, Request, Response } from 'express';
import { parse } from 'node-html-parser';
import { Receipt } from '../models/Receipt.js';

const router = Router();

interface ReceiptProduct {
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

interface ParsedReceipt {
  store: { name: string; cnpj: string; address: string };
  issuedAt: string;
  number: string;
  series: string;
  total: number;
  discount: number;
  products: ReceiptProduct[];
}

function parseBRL(value: string): number {
  return parseFloat(value.replace(/\./g, '').replace(',', '.')) || 0;
}

function parseNFeHtml(html: string): ParsedReceipt {
  const root = parse(html);
  const fullText = root.text;

  // Store name: div.txtTopo is the standard SVRS selector
  const storeName = root.querySelector('.txtTopo')?.text.trim() || '';

  // CNPJ and address: div.text elements in the header
  let cnpj = '';
  let address = '';
  for (const div of root.querySelectorAll('div.text')) {
    const t = div.text.replace(/\s+/g, ' ').trim();
    if (t.includes('CNPJ')) {
      cnpj = t.replace(/.*CNPJ:\s*/i, '').trim();
    } else if (t.length > 10) {
      // Clean up address: remove redundant commas/spaces from XML-generated HTML
      address = t.replace(/\s*,\s*,\s*/g, ', ').replace(/,\s*$/, '').trim();
    }
  }
  // Fallback: CNPJ via regex if selector missed
  if (!cnpj) {
    const m = fullText.match(/(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})/);
    cnpj = m ? m[1] : '';
  }

  // Number, Series, Date — all in the same <li> in "Informações gerais da Nota"
  const numberMatch = fullText.match(/Número:\s*(\d+)/i);
  const seriesMatch = fullText.match(/Série:\s*(\d+)/i);
  const dateMatch = fullText.match(/(\d{2}\/\d{2}\/\d{4})\s+(\d{2}:\d{2}:\d{2})/);

  const number = numberMatch ? numberMatch[1] : '';
  const series = seriesMatch ? seriesMatch[1] : '';
  let issuedAt = new Date().toISOString();
  if (dateMatch) {
    const [, datePart, timePart] = dateMatch;
    const [day, month, year] = datePart.split('/');
    issuedAt = new Date(`${year}-${month}-${day}T${timePart}`).toISOString();
  }

  // Products: table#tabResult — each <tr id="Item + N"> has specific spans
  const rows = root.querySelectorAll('#tabResult tr');
  const products: ReceiptProduct[] = [];

  for (const row of rows) {
    // Product name: first span.txtTit (not the td.txtTit.noWrap in the second column)
    const nameEl = row.querySelector('span.txtTit');
    const qtdEl = row.querySelector('.Rqtd');
    const unEl = row.querySelector('.RUN');
    const unitPriceEl = row.querySelector('.RvlUnit');
    const valorEl = row.querySelector('.valor');

    if (!nameEl || !valorEl) continue;

    const name = nameEl.text.trim().replace(/\s+/g, ' ');
    const quantity = parseBRL((qtdEl?.text || '0').replace(/Qtde\.:/i, '').trim());
    const unit = ((unEl?.text || 'UN').replace(/UN:\s*/i, '').trim() || 'UN').toUpperCase();
    const unitPrice = parseBRL((unitPriceEl?.text || '0').replace(/Vl\.\s*Unit\.:/i, '').replace(/\s+/g, '').trim());
    const total = parseBRL(valorEl.text.trim());

    if (name && quantity > 0 && total > 0) {
      products.push({ name, quantity, unit, unitPrice, total });
    }
  }

  // Totals: .totalNumb elements — order: [qty_items, valor_total, desconto, valor_a_pagar(txtMax)]
  const totalNumbEls = root.querySelectorAll('.totalNumb');
  let total = 0;
  let discount = 0;

  for (const el of totalNumbEls) {
    const cls = el.getAttribute('class') || '';
    if (cls.includes('txtMax')) {
      total = parseBRL(el.text.trim());
    }
  }
  // Discount is index 2 (3rd element): "5,00"
  if (totalNumbEls.length >= 3) {
    discount = parseBRL(totalNumbEls[2].text.trim());
  }

  return {
    store: { name: storeName, cnpj, address },
    issuedAt,
    number,
    series,
    total,
    discount,
    products,
  };
}

// POST /api/receipts/fetch — fetch and parse NF-e without saving
router.post('/fetch', async (req: Request, res: Response) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string') {
    res.status(400).json({ error: 'url is required' });
    return;
  }

  try {
    console.log(`[Receipts] Fetching NF-e: ${url}`);
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; food-calc/1.0)',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });

    if (!response.ok) {
      res.status(502).json({ error: `Portal SVRS retornou ${response.status}` });
      return;
    }

    const html = await response.text();
    const parsed = parseNFeHtml(html);

    console.log(`[Receipts] Parsed: "${parsed.store.name}" — ${parsed.products.length} products — R$ ${parsed.total}`);
    res.json(parsed);
  } catch (error) {
    console.error('[Receipts] Error fetching NF-e:', error);
    res.status(500).json({ error: 'Falha ao buscar a NF-e. Verifique a URL e tente novamente.' });
  }
});

// GET /api/receipts
router.get('/', async (_req: Request, res: Response) => {
  try {
    const receipts = await Receipt.find().sort({ issuedAt: -1 });
    res.json(receipts);
  } catch (error) {
    console.error('[Receipts] Error listing:', error);
    res.status(500).json({ error: 'Failed to list receipts' });
  }
});

// POST /api/receipts — save a receipt
router.post('/', async (req: Request, res: Response) => {
  const { url, store, issuedAt, number, series, total, discount, products } = req.body;

  if (!url || !store?.name || !issuedAt || !products || !Array.isArray(products)) {
    res.status(400).json({ error: 'url, store.name, issuedAt and products are required' });
    return;
  }

  try {
    const date = new Date(issuedAt);
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    const receipt = await Receipt.create({
      url,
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
  } catch (error) {
    console.error('[Receipts] Error saving:', error);
    res.status(500).json({ error: 'Failed to save receipt' });
  }
});

// DELETE /api/receipts/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await Receipt.findByIdAndDelete(req.params.id);
    console.log(`[Receipts] Deleted: ${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[Receipts] Error deleting:', error);
    res.status(500).json({ error: 'Failed to delete receipt' });
  }
});

export default router;
