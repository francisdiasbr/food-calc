/**
 * Mensagem para exibir num `catch`: a do backend quando veio (`ApiError` carrega o
 * `{ error }` da resposta), senão o texto padrão da tela.
 */
export const errorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;
