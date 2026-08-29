import { Router, Request, Response } from 'express';
import { parse } from 'node-html-parser';
import { PAYMENT_METHODS, Receipt } from '../models/Receipt.js';
import { ChaveInfo, extractChave, formatCnpj, parseChave } from '../utils/nfeKey.js';

const router = Router();

const SVRS_HOST = 'dfe-portal.svrs.rs.gov.br';
const SEFAZ_RS_URL = 'https://www.sefaz.rs.gov.br/ASP/AAE_ROOT/NFE/SAT-WEB-NFE-NFC_2.asp';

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

/**
 * Parser do portal da SEFAZ-RS (SAT-WEB-NFE-NFC_2.asp). O HTML é outro: itens em
 * <tr id="Item + N"> com 6 células (código, descrição, qtde, un, vl unit, vl total),
 * cabeçalho em .NFCCabecalho_SubTitulo* e totais numa tabela rotulada.
 * Devolve o mesmo shape do parseNFeHtml, para o resto do fluxo não mudar.
 */
function parseSefazHtml(html: string, info: ChaveInfo): ParsedReceipt {
  const root = parse(html);
  const fullText = root.text.replace(/\s+/g, ' ');

  const storeName = root.querySelector('.NFCCabecalho_SubTitulo')?.text.trim() || '';

  const subtitles = root.querySelectorAll('.NFCCabecalho_SubTitulo1')
    .map(el => el.text.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  // O primeiro subtítulo traz CNPJ + Inscrição Estadual; o seguinte é o endereço
  const address = subtitles.find(t => !/CNPJ/i.test(t) && t.length > 10) || '';

  // Ancorar no rótulo: a página também traz "Data/Hora da Consulta", que não é a emissão
  const dateMatch = fullText.match(/Data de Emiss[ãa]o:?\s*(\d{2}\/\d{2}\/\d{4})\D{0,4}(\d{2}:\d{2}:\d{2})/i);
  let issuedAt = new Date().toISOString();
  if (dateMatch) {
    const [, datePart, timePart] = dateMatch;
    const [day, month, year] = datePart.split('/');
    issuedAt = new Date(`${year}-${month}-${day}T${timePart}`).toISOString();
  }

  const products: ReceiptProduct[] = [];
  for (const row of root.querySelectorAll('tr')) {
    const id = row.getAttribute('id') || '';
    if (!id.startsWith('Item')) continue;

    const cells = row.querySelectorAll('td').map(td => td.text.replace(/\s+/g, ' ').trim());
    if (cells.length < 6) continue;

    const [, name, qty, unit, unitPrice, total] = cells;
    const product = {
      name,
      quantity: parseBRL(qty),
      unit: (unit || 'UN').toUpperCase(),
      unitPrice: parseBRL(unitPrice),
      total: parseBRL(total),
    };
    if (product.name && product.quantity > 0 && product.total > 0) products.push(product);
  }

  const labelled = (label: RegExp): number => {
    const match = fullText.match(label);
    return match ? parseBRL(match[1]) : 0;
  };
  const grossTotal = labelled(/Valor total R\$\s*([\d.,]+)/i)
    || products.reduce((sum, p) => sum + p.total, 0);
  const discount = labelled(/Valor descontos? R\$\s*([\d.,]+)/i);

  // `total` é o valor efetivamente pago (já descontado), como no parser do SVRS,
  // que lê "Valor a pagar". A SEFAZ só publica o bruto e o desconto separados.
  const total = parseFloat((grossTotal - discount).toFixed(2));

  return {
    store: { name: storeName, cnpj: formatCnpj(info.cnpj), address },
    issuedAt,
    number: info.numero,
    series: info.serie,
    total,
    discount,
    products,
  };
}

const NFE_ABBR: Record<string, string> = {
  // Carnes e aves
  SCOXA: 'SOBRECOXA', SOBCX: 'SOBRECOXA',
  FGO: 'FRANGO', FRANG: 'FRANGO', FNG: 'FRANGO',
  PEIT: 'PEITO', PEITO: 'PEITO',
  FILE: 'FILÉ', FILLE: 'FILÉ',
  BOV: 'BOVINO', SUP: 'SUÍNO', SUINO: 'SUÍNO',
  ALM: 'ALMÔNDEGA',
  // Laticínios
  LT: 'LEITE', LEIT: 'LEITE',
  QJ: 'QUEIJO', QUEIJ: 'QUEIJO', QJO: 'QUEIJO',
  RQT: 'REQUEIJÃO', REQJ: 'REQUEIJÃO',
  MANT: 'MANTEIGA',
  MARG: 'MARGARINA',
  // Frutas
  MACA: 'MAÇÃ', MAÇA: 'MAÇÃ',
  // Cereais e farinhas
  ARZ: 'ARROZ',
  FJO: 'FEIJÃO', FJ: 'FEIJÃO',
  MAC: 'MACARRÃO', MACAR: 'MACARRÃO',
  FUB: 'FUBÁ',
  // Óleos
  OLO: 'ÓLEO', OL: 'ÓLEO',
  // Condimentos
  MYO: 'MAIONESE', MAIO: 'MAIONESE',
  MST: 'MOSTARDA', MOST: 'MOSTARDA',
  KETCH: 'KETCHUP',
  VINAG: 'VINAGRE',
  // Bebidas
  SCO: 'SUCO',
  // Limpeza / higiene
  ESP: 'ESPONJA',
  DET: 'DETERGENTE',
  AMC: 'AMACIANTE',
  SAB: 'SABÃO',
  // Versões / processamento (manter como info de busca)
  INTGRL: 'INTEGRAL',
  DESN: 'DESNATADO',
  PAST: 'PASTEURIZADO',
  RESFR: 'RESFRIADO',
  CONG: 'CONGELADO',
};

// Termos técnicos/logísticos a remover (não ajudam na busca)
const NFE_NOISE = /\b(IQF|UN|PCT|CX|KIT|PROMO|NF|FD|BDJ|DP|PCT|FD)\b/gi;

// Sufixos de peso/volume: 1KG, 500G, 1L, 200ML, SH200G (sachê), etc.
const WEIGHT_SUFFIX = /\b[A-Z]{0,3}\d+[.,]?\d*\s*(KG|GR|G|L|ML|LT)\b/gi;

// ─── Weight / volume helpers ─────────────────────────────────────────────────

interface WeightInfo {
  value: number;       // base units: g for weight, ml for volume, count for unit
  dimension: 'weight' | 'volume' | 'unit';
  isGranel: boolean;
}

interface PricePerUnit {
  value: number;
  label: string;   // '/kg', '/L', '/100g', '/100ml', '/unid.'
}

interface CompareOption {
  name: string;
  price: number | null;
  link: string | null;
  pricePerUnit: PricePerUnit | null;
}

function extractWeight(name: string): WeightInfo | null {
  // Handles plain weights (500G, 1KG) and prefixed sachês/variants (SH200G, DP500ML)
  const re = /\b[A-Z]{0,3}(\d+[.,]?\d*)\s*(KG|GR|G|LT|L|ML)\b/gi;
  const found: RegExpExecArray[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(name)) !== null) found.push(m);
  if (!found.length) return null;
  const last = found[found.length - 1];
  const val = parseFloat(last[1].replace(',', '.'));
  const unit = last[2].toUpperCase();
  if (unit === 'KG') return { value: val * 1000, dimension: 'weight', isGranel: false };
  if (unit === 'GR' || unit === 'G') return { value: val, dimension: 'weight', isGranel: false };
  if (unit === 'L' || unit === 'LT') return { value: val * 1000, dimension: 'volume', isGranel: false };
  if (unit === 'ML') return { value: val, dimension: 'volume', isGranel: false };
  return null;
}

// Extrai contagem de unidades: "C/30", "12 UN", "30 UNIDADES"
function extractCount(name: string): number | null {
  const cMatch = name.match(/\bC\/(\d+)\b/i);
  if (cMatch) { const n = parseInt(cMatch[1]); if (n >= 6) return n; }
  const unMatch = name.match(/\b(\d{2,3})\s*(?:UN|UNID|UND|UNIDADES?)\b/i);
  if (unMatch) { const n = parseInt(unMatch[1]); if (n >= 6) return n; }
  return null;
}

function extractWeightOrCount(name: string): WeightInfo | null {
  const w = extractWeight(name);
  if (w) return w;
  const count = extractCount(name);
  if (count) return { value: count, dimension: 'unit', isGranel: false };
  return null;
}

function getProductWeight(product: ReceiptProduct): WeightInfo | null {
  // Granel: sold per KG — unitPrice is already /kg; normalise to 1000g for per-unit calc
  if (product.unit === 'KG') return { value: 1000, dimension: 'weight', isGranel: true };
  return extractWeightOrCount(product.name);
}

function getPricePerUnit(price: number, weight: WeightInfo): PricePerUnit {
  if (weight.dimension === 'unit') return { value: price / weight.value, label: '/unid.' };
  if (weight.value >= 500) {
    return { value: price / weight.value * 1000, label: weight.dimension === 'volume' ? '/L' : '/kg' };
  }
  return { value: price / weight.value * 100, label: weight.dimension === 'volume' ? '/100ml' : '/100g' };
}

function calcMatchedPPU(price: number, weight: WeightInfo, label: string): PricePerUnit {
  if (label === '/unid.') return { value: price / weight.value, label };
  if (label === '/kg' || label === '/L') return { value: price / weight.value * 1000, label };
  return { value: price / weight.value * 100, label };
}

function normalizeStr(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// Constrói o termo de busca focado no tipo de produto, excluindo marcas e códigos.
// - Tokens longos (> 7 chars) como "grao-de-bico" ou "gelatina" são específicos sozinhos
// - Tokens curtos pegam um segundo token alfabético puro (ex: "pepino salada", "queijo mussarela")
//   e ignoram marcas hifenizadas ("scotch-brite") e códigos alfanuméricos ("l4p3", "sh200g")
function buildSearchQuery(name: string): string {
  const expanded = expandNFeName(name);
  const allTokens = expanded.split(/\s+/).filter(t => t.length >= 3 && !/^\d+$/.test(t));
  if (!allTokens.length) return expanded;
  const first = allTokens[0];
  if (first.length > 7) return first;
  // Segundo token: apenas letras (sem hífens, dígitos, barras)
  const secondAlpha = allTokens.slice(1).find(t => /^[À-ɏa-z]+$/.test(t));
  return secondAlpha ? `${first} ${secondAlpha}` : first;
}

// Verifica se o produto encontrado é do mesmo tipo do produto da nota.
// Checa apenas a PRIMEIRA palavra do produto encontrado para evitar matches por
// ingrediente secundário (ex: "Choripan Com Queijo" ≠ queijo; "Salgadinho Requeijão" ≠ requeijão).
function isRelevantMatch(receiptName: string, matchedName: string): boolean {
  if (!matchedName) return false;
  const expanded = expandNFeName(receiptName);
  const meaningfulToken = expanded.split(/\s+/).find(t => t.length >= 3);
  if (!meaningfulToken) return true;
  // Compostos hifenizados (ex: "grao-de-bico") → partes relevantes
  const keyParts = meaningfulToken.split('-').filter(p => p.length >= 3);
  if (keyParts.length === 0) return true;
  // Só a primeira palavra do matched importa — evita "Salgadinho Lobits Requeijão" passar.
  // A primeira palavra do matched também pode ser hifenizada ("Grão-de-Bico"), então dividimos.
  const matchedFirstWord = normalizeStr(matchedName.split(/\s+/)[0] ?? '');
  const matchedParts = matchedFirstWord.split('-');
  // Usa startsWith + tolerância de 3 chars para aceitar plurais/variantes (pepino→pepinos)
  // mas rejeitar prefixos acidentais (maca→macarrao tem 4 chars extras, > 3 → rejeitado).
  return keyParts.some(part => {
    const norm = normalizeStr(part);
    return matchedParts.some(mp => mp.startsWith(norm) && mp.length - norm.length <= 3);
  });
}

function expandNFeName(raw: string): string {
  const tokens = raw
    .toUpperCase()
    .replace(WEIGHT_SUFFIX, '')
    .replace(NFE_NOISE, '')
    .trim()
    .split(/\s+/);

  const expanded = tokens.map(t => NFE_ABBR[t] ?? t);
  return expanded.join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

// ─── Carrefour scraper (React Router v7 turbostream) ─────────────────────────

interface CarrefourProduct {
  name: string;
  price: number | null;
  link: string;
}

const carrefourCache = new Map<string, { results: CarrefourProduct[]; ts: number }>();
const CARREFOUR_CACHE_TTL = 5 * 60 * 1000;

function parseCarrefourStream(html: string): CarrefourProduct[] {
  const chunkRegex = /enqueue\("((?:[^"\\]|\\.)*)"\)/g;
  const flat: unknown[] = [];

  let m: RegExpExecArray | null;
  while ((m = chunkRegex.exec(html)) !== null) {
    try {
      const decoded = JSON.parse(`"${m[1]}"`);
      const items = JSON.parse(decoded as string);
      if (Array.isArray(items)) flat.push(...items);
    } catch {
      // skip bad chunks
    }
  }

  if (flat.length === 0) return [];

  function deref(val: unknown, depth = 0): unknown {
    if (depth > 12) return val;
    if (val === -5) return null;
    if (typeof val === 'number' && Number.isInteger(val) && val >= 0 && val < flat.length) {
      return deref(flat[val], depth + 1);
    }
    if (Array.isArray(val)) return val.map((v: unknown) => deref(v, depth + 1));
    if (val !== null && typeof val === 'object') {
      const result: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        const key = k.startsWith('_')
          ? String(deref(parseInt(k.slice(1), 10), depth + 1) ?? k)
          : k;
        result[key] = deref(v, depth + 1);
      }
      return result;
    }
    return val;
  }

  const productsIdx = flat.indexOf('products');
  if (productsIdx === -1) return [];

  const productRefs = flat[productsIdx + 1];
  if (!Array.isArray(productRefs)) return [];

  const products: CarrefourProduct[] = [];

  for (const ref of productRefs) {
    if (typeof ref !== 'number' || !Number.isInteger(ref)) continue;
    try {
      const p = deref(flat[ref]) as Record<string, unknown>;
      if (!p || typeof p !== 'object') continue;

      const name = p.productName as string | undefined;
      const link = p.link as string | undefined;
      if (!name || !link) continue;

      let price: number | null = null;
      const pItems = p.items as unknown[] | undefined;
      if (Array.isArray(pItems) && pItems.length > 0) {
        const item = pItems[0] as Record<string, unknown> | undefined;
        const bs = item?.bestSeller as Record<string, unknown> | undefined;
        const offer = bs?.commertialOffer as Record<string, unknown> | undefined;
        const raw = offer?.Price ?? offer?.calculatedSpotPrice;
        if (typeof raw === 'number' && raw > 0) price = raw;
      }

      products.push({ name, price, link: `https://mercado.carrefour.com.br${link}` });
    } catch {
      // skip bad product
    }
  }

  return products;
}

async function searchCarrefour(name: string): Promise<CarrefourProduct[]> {
  const key = buildSearchQuery(name);
  const cached = carrefourCache.get(key);
  if (cached && Date.now() - cached.ts < CARREFOUR_CACHE_TTL) return cached.results;

  const url = `https://mercado.carrefour.com.br/busca/${encodeURIComponent(key)}`;
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });
    if (!response.ok) return [];
    const html = await response.text();
    const results = parseCarrefourStream(html);
    carrefourCache.set(key, { results, ts: Date.now() });
    return results;
  } catch {
    return [];
  }
}

// ─── Atacadão ─────────────────────────────────────────────────────────────────

async function searchAtacadao(name: string): Promise<any[]> {
  const q = encodeURIComponent(buildSearchQuery(name));
  const response = await fetch(
    `https://www.atacadao.com.br/api/catalog_system/pub/products/search?ft=${q}&_from=0&_to=4`,
    {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
      },
      redirect: 'follow',
    }
  );
  if (!response.ok) return [];
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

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

const FETCH_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; food-calc/1.0)',
  'Accept': 'text/html,application/xhtml+xml',
};

// Portal do QR code: a página já vem pronta, e o hash faz parte da URL
async function fetchFromSvrs(url: string): Promise<ParsedReceipt> {
  const response = await fetch(url, { headers: FETCH_HEADERS });
  if (!response.ok) throw new Error(`Portal SVRS retornou ${response.status}`);
  return parseNFeHtml(await response.text());
}

// Portal da SEFAZ-RS: só a chave basta, mas exige POST no formulário.
// O HTML vem em ISO-8859-1 — decodificar como UTF-8 corrompe os acentos.
async function fetchFromSefaz(info: ChaveInfo): Promise<ParsedReceipt> {
  const response = await fetch(SEFAZ_RS_URL, {
    method: 'POST',
    headers: { ...FETCH_HEADERS, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ HML: 'false', chaveNFe: info.chave, Action: 'Avançar' }),
  });
  if (!response.ok) throw new Error(`Portal SEFAZ-RS retornou ${response.status}`);

  const html = new TextDecoder('iso-8859-1').decode(await response.arrayBuffer());
  return parseSefazHtml(html, info);
}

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
  const { url, chave, store, issuedAt, number, series, total, discount, products } = req.body;

  if (!store?.name || !issuedAt || !products || !Array.isArray(products)) {
    res.status(400).json({ error: 'store.name, issuedAt and products are required' });
    return;
  }

  try {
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
  } catch (error) {
    console.error('[Receipts] Error saving:', error);
    res.status(500).json({ error: 'Failed to save receipt' });
  }
});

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
