function num(s: string): number {
  return parseFloat(s.replace(',', '.'));
}

/** Gramas/ml de uma string de quantidade: "1 unidade (43g)", "250 ml", "1,5 kg", "100 gram (100g)" */
export function parseGrams(quantity: string): number | null {
  // "(43g)" / "(100 ml)" — o valor entre parênteses é o peso real da porção
  const paren = quantity.match(/\((\d+(?:[.,]\d+)?)\s*(g|ml)\s*\)/i);
  if (paren) return num(paren[1]);

  const kg = quantity.match(/(\d+(?:[.,]\d+)?)\s*kg\b/i);
  if (kg) return num(kg[1]) * 1000;

  const g = quantity.match(/(\d+(?:[.,]\d+)?)\s*g(?:ram[s]?)?\b/i);
  if (g) return num(g[1]);

  const ml = quantity.match(/(\d+(?:[.,]\d+)?)\s*ml\b/i);
  if (ml) return num(ml[1]);

  return null;
}

/** Como parseGrams, mas aceita número solto ("600"): mesma unidade do favorito */
export function parseAmount(quantity: string): number | null {
  const q = quantity.trim();
  const grams = parseGrams(q);
  if (grams !== null) return grams;
  const bare = q.match(/^(\d+(?:[.,]\d+)?)$/);
  return bare ? num(bare[1]) : null;
}
