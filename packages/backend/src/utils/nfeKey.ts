/**
 * Chave de acesso da NF-e/NFC-e: 44 dígitos com layout posicional fixo.
 *
 *   UF(2) AAMM(4) CNPJ(14) modelo(2) série(3) número(9) tpEmis(1) código(8) DV(1)
 *
 * Os dois formatos de link que o app aceita carregam a mesma chave:
 *   - QR code (SVRS):  .../Dfe/QrCodeNFce?p=<chave>|<versão>|<amb>|<idToken>|<hash>
 *   - Portal SEFAZ-RS: .../NFE/NFE-NFC.aspx?chaveNFe=<chave>
 */

export interface ChaveInfo {
  chave: string;
  uf: string;
  aamm: string;
  cnpj: string;
  modelo: string;
  serie: string;
  numero: string;
}

// Dígito verificador: módulo 11 com pesos cíclicos de 2 a 9, da direita para a esquerda
function isValidDv(chave: string): boolean {
  const weights = [2, 3, 4, 5, 6, 7, 8, 9];
  let sum = 0;
  for (let i = 0; i < 43; i++) {
    const digit = Number(chave[42 - i]);
    sum += digit * weights[i % 8];
  }
  const rest = sum % 11;
  const dv = rest === 0 || rest === 1 ? 0 : 11 - rest;
  return dv === Number(chave[43]);
}

/**
 * Aceita a URL do QR code, a URL do portal da SEFAZ, ou a chave crua (com ou sem
 * espaços). Devolve null se não houver chave válida — DV inválido reprova aqui,
 * antes de qualquer requisição externa.
 */
export function extractChave(input: string): string | null {
  const raw = input.trim();

  let candidate: string | null = null;

  // URL do QR code: p=<chave>|... (o | costuma vir percent-encoded como %7C)
  const qrMatch = raw.match(/[?&]p=([^|&%]{44})/i);
  if (qrMatch) candidate = qrMatch[1];

  // URL do portal SEFAZ: chaveNFe=<chave>
  if (!candidate) {
    const sefazMatch = raw.match(/[?&]chaveNFe=(\d{44})/i);
    if (sefazMatch) candidate = sefazMatch[1];
  }

  // Chave colada direta (tolera espaços/pontos de separação visual)
  if (!candidate) {
    const digits = raw.replace(/[\s.-]/g, '');
    if (/^\d{44}$/.test(digits)) candidate = digits;
  }

  if (!candidate || !/^\d{44}$/.test(candidate) || !isValidDv(candidate)) return null;
  return candidate;
}

// Número, série e CNPJ vêm da própria chave — mais confiável que raspar do HTML
export function parseChave(chave: string): ChaveInfo {
  return {
    chave,
    uf: chave.slice(0, 2),
    aamm: chave.slice(2, 6),
    cnpj: chave.slice(6, 20),
    modelo: chave.slice(20, 22),
    serie: String(Number(chave.slice(22, 25))),
    numero: String(Number(chave.slice(25, 34))),
  };
}

export function formatCnpj(cnpj: string): string {
  return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}
