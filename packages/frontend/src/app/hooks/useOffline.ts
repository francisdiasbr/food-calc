import { useEffect, useState } from 'react';
import { getStatus, subscribe } from '../offline';

/** `offline` (sem rede) e `pending` (lançamentos do diário aguardando envio). */
export function useOffline() {
  const [status, setStatus] = useState(getStatus);
  useEffect(() => subscribe(() => setStatus(getStatus())), []);
  return status;
}
