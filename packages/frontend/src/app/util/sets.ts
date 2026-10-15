/** Cópia do Set com `id` alternado (sai se estava, entra se não estava) — para setState imutável. */
export function toggleInSet(set: Set<string>, id: string): Set<string> {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}
