/** Minúsculas e sem acentos, para busca e comparação de nomes. */
export function normalizeText(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}
