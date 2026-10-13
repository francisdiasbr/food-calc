import { parse } from 'node-html-parser';
import type { ReceiptProduct, ReceiptStore } from '../models/Receipt.js';
import { ChaveInfo, formatCnpj } from '../utils/nfeKey.js';

export const SVRS_HOST = 'dfe-portal.svrs.rs.gov.br';
const SEFAZ_RS_URL = 'https://www.sefaz.rs.gov.br/ASP/AAE_ROOT/NFE/SAT-WEB-NFE-NFC_2.asp';

interface ParsedReceipt {
  discount: number;
  issuedAt: string;
  number: string;
  products: ReceiptProduct[];
  series: string;
  store: ReceiptStore;
  total: number;
}

function parseBRL(value: string): number {
  return parseFloat(value.replace(/\./g, '').replace(',', '.')) || 0;
}

// "13/10/2026" + "14:05:00" → ISO; sem data, usa agora
function toIssuedAt(dateMatch: RegExpMatchArray | null): string {
  if (!dateMatch) return new Date().toISOString();
  const [, datePart, timePart] = dateMatch;
  const [day, month, year] = datePart.split('/');
  return new Date(`${year}-${month}-${day}T${timePart}`).toISOString();
}

const isValidProduct = (p: ReceiptProduct) => Boolean(p.name) && p.quantity > 0 && p.total > 0;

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
  const issuedAt = toIssuedAt(dateMatch);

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

    const product = { name, quantity, total, unit, unitPrice };
    if (isValidProduct(product)) products.push(product);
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
    discount,
    issuedAt,
    number,
    products,
    series,
    store: { address, cnpj, name: storeName },
    total,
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
  const issuedAt = toIssuedAt(dateMatch);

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
      total: parseBRL(total),
      unit: (unit || 'UN').toUpperCase(),
      unitPrice: parseBRL(unitPrice),
    };
    if (isValidProduct(product)) products.push(product);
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
    discount,
    issuedAt,
    number: info.numero,
    products,
    series: info.serie,
    store: { address, cnpj: formatCnpj(info.cnpj), name: storeName },
    total,
  };
}

const FETCH_HEADERS = {
  'Accept': 'text/html,application/xhtml+xml',
  'User-Agent': 'Mozilla/5.0 (compatible; food-calc/1.0)',
};

// Portal do QR code: a página já vem pronta, e o hash faz parte da URL
export async function fetchFromSvrs(url: string): Promise<ParsedReceipt> {
  const response = await fetch(url, { headers: FETCH_HEADERS });
  if (!response.ok) throw new Error(`Portal SVRS retornou ${response.status}`);
  return parseNFeHtml(await response.text());
}

// Portal da SEFAZ-RS: só a chave basta, mas exige POST no formulário.
// O HTML vem em ISO-8859-1 — decodificar como UTF-8 corrompe os acentos.
export async function fetchFromSefaz(info: ChaveInfo): Promise<ParsedReceipt> {
  const response = await fetch(SEFAZ_RS_URL, {
    method: 'POST',
    body: new URLSearchParams({ Action: 'Avançar', HML: 'false', chaveNFe: info.chave }),
    headers: { ...FETCH_HEADERS, 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  if (!response.ok) throw new Error(`Portal SEFAZ-RS retornou ${response.status}`);

  const html = new TextDecoder('iso-8859-1').decode(await response.arrayBuffer());
  return parseSefazHtml(html, info);
}
