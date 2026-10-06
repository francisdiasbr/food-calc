import type { Request, Response, RequestHandler } from 'express';

// Envolve um handler de rota: loga a falha com o prefixo dado e responde 500 com a mensagem.
export function handle<Req extends Request = Request>(
  logPrefix: string,
  message: string,
  fn: (req: Req, res: Response) => Promise<unknown>,
): RequestHandler {
  return async (req, res) => {
    try {
      await fn(req as Req, res);
    } catch (error) {
      console.error(logPrefix, error);
      res.status(500).json({ error: message });
    }
  };
}
