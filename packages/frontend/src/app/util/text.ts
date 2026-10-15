/** Minúsculas e sem acentos, para busca e comparação de nomes. */
export function normalizeText(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

/** Chave de favorito a partir de um nome ou quantidade: "Arroz cozido" → "arroz_cozido". */
export function toKey(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, '_');
}
