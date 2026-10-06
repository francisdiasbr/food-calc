import type { ReceiptProduct } from './nfeFetch.js';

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

export interface WeightInfo {
  value: number;       // base units: g for weight, ml for volume, count for unit
  dimension: 'weight' | 'volume' | 'unit';
  isGranel: boolean;
}

interface PricePerUnit {
  value: number;
  label: string;   // '/kg', '/L', '/100g', '/100ml', '/unid.'
}

export interface CompareOption {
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

export function extractWeightOrCount(name: string): WeightInfo | null {
  const w = extractWeight(name);
  if (w) return w;
  const count = extractCount(name);
  if (count) return { value: count, dimension: 'unit', isGranel: false };
  return null;
}

export function getProductWeight(product: ReceiptProduct): WeightInfo | null {
  // Granel: sold per KG — unitPrice is already /kg; normalise to 1000g for per-unit calc
  if (product.unit === 'KG') return { value: 1000, dimension: 'weight', isGranel: true };
  return extractWeightOrCount(product.name);
}

export function getPricePerUnit(price: number, weight: WeightInfo): PricePerUnit {
  if (weight.dimension === 'unit') return { value: price / weight.value, label: '/unid.' };
  if (weight.value >= 500) {
    return { value: price / weight.value * 1000, label: weight.dimension === 'volume' ? '/L' : '/kg' };
  }
  return { value: price / weight.value * 100, label: weight.dimension === 'volume' ? '/100ml' : '/100g' };
}

export function calcMatchedPPU(price: number, weight: WeightInfo, label: string): PricePerUnit {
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
export function isRelevantMatch(receiptName: string, matchedName: string): boolean {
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

export async function searchCarrefour(name: string): Promise<CarrefourProduct[]> {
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

export async function searchAtacadao(name: string): Promise<any[]> {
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
