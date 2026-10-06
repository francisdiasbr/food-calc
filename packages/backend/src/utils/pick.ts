// Copia de `body` apenas as chaves listadas cujo valor é diferente de undefined.
// Serve para montar o objeto de update de um PATCH sem sobrescrever campos omitidos.
export function pickDefined(body: Record<string, unknown>, keys: readonly string[]): Record<string, unknown> {
  const picked: Record<string, unknown> = {};
  for (const key of keys) {
    if (body[key] !== undefined) picked[key] = body[key];
  }
  return picked;
}
