// Chave de favorito gerada a partir de um nome ou quantidade: "Arroz cozido" → "arroz_cozido".
// Os favoritos salvos direto pelo POST /api/favorites sem chave explícita usam o texto em
// minúsculas sem underscore (ver favorites.ts) — dado legado, não migrar sem script.
export function toKey(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, '_');
}
