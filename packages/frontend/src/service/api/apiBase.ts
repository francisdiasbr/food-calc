/**
 * Base URL da API.
 *
 * Prioridade:
 * 1. VITE_API_URL (se definido explicitamente em build/deploy)
 * 2. Deriva do host que o navegador está acessando, na porta 3001.
 *    - No PC (localhost) → http://localhost:3001
 *    - No celular na mesma rede (ex: 192.168.15.10) → http://192.168.15.10:3001
 *    Assim funciona sem configurar IP e sem quebrar quando o IP muda.
 */
export const API_BASE =
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:3001`;
