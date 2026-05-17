import { Router, Request, Response } from 'express';
import { SmartThingsToken } from '../models/SmartThingsToken.js';

const router = Router();

const ST_BASE = 'https://api.smartthings.com/v1';
const AUTH_URL = 'https://api.smartthings.com/oauth/authorize';
const TOKEN_URL = 'https://api.smartthings.com/oauth/token';

function clientId() { return process.env.SMARTTHINGS_CLIENT_ID ?? ''; }
function clientSecret() { return process.env.SMARTTHINGS_CLIENT_SECRET ?? ''; }
function redirectUri() {
  return process.env.SMARTTHINGS_REDIRECT_URI ?? 'http://localhost:3001/api/smartthings/callback';
}

async function getValidToken(): Promise<string | null> {
  const token = await SmartThingsToken.findOne().sort({ updatedAt: -1 });
  if (!token) return null;

  if (token.expiresAt > new Date()) return token.accessToken;

  // Refresh expired token
  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: clientId(),
    client_secret: clientSecret(),
    refresh_token: token.refreshToken,
  });

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    console.error('[SmartThings] Token refresh failed:', await res.text());
    return null;
  }

  const data = await res.json() as { access_token: string; refresh_token?: string; expires_in: number; scope: string; token_type: string };
  token.accessToken = data.access_token;
  if (data.refresh_token) token.refreshToken = data.refresh_token;
  token.expiresAt = new Date(Date.now() + data.expires_in * 1000);
  token.scope = data.scope ?? token.scope;
  await token.save();

  console.log('[SmartThings] Token refreshed');
  return token.accessToken;
}

async function stApi(path: string, accessToken: string) {
  const res = await fetch(`${ST_BASE}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`SmartThings API ${path} → ${res.status}`);
  return res.json();
}

// GET /api/smartthings/status
router.get('/status', async (_req, res: Response) => {
  const token = await SmartThingsToken.findOne().sort({ updatedAt: -1 });
  if (!token) {
    res.json({ connected: false });
    return;
  }
  res.json({ connected: true, expiresAt: token.expiresAt });
});

// GET /api/smartthings/auth  — inicia o fluxo OAuth
router.get('/auth', (req: Request, res: Response) => {
  if (!clientId()) {
    res.status(503).json({ error: 'SMARTTHINGS_CLIENT_ID not configured' });
    return;
  }
  const state = Math.random().toString(36).slice(2);
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId(),
    redirect_uri: redirectUri(),
    scope: 'r:devices:* r:locations:* r:scenes:*',
    state,
  });
  res.redirect(`${AUTH_URL}?${params}`);
});

// GET /api/smartthings/callback  — SmartThings redireciona aqui com o code
router.get('/callback', async (req: Request, res: Response) => {
  const { code, error } = req.query as Record<string, string>;

  if (error || !code) {
    res.send(`<script>window.opener?.postMessage({type:'st-auth',error:'${error ?? 'no_code'}'},'*');window.close()</script>`);
    return;
  }

  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    client_id: clientId(),
    client_secret: clientSecret(),
    redirect_uri: redirectUri(),
  });

  const tokenRes = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!tokenRes.ok) {
    const err = await tokenRes.text();
    console.error('[SmartThings] Token exchange failed:', err);
    res.send(`<script>window.opener?.postMessage({type:'st-auth',error:'token_exchange_failed'},'*');window.close()</script>`);
    return;
  }

  const data = await tokenRes.json() as { access_token: string; refresh_token: string; expires_in: number; scope: string; token_type: string };

  await SmartThingsToken.deleteMany({});
  await SmartThingsToken.create({
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: new Date(Date.now() + data.expires_in * 1000),
    scope: data.scope,
    tokenType: data.token_type,
  });

  console.log('[SmartThings] Connected successfully');
  res.send(`<script>window.opener?.postMessage({type:'st-auth',success:true},'*');window.close()</script>`);
});

// DELETE /api/smartthings/disconnect
router.delete('/disconnect', async (_req, res: Response) => {
  await SmartThingsToken.deleteMany({});
  res.json({ success: true });
});

// GET /api/smartthings/devices
router.get('/devices', async (_req, res: Response) => {
  const accessToken = await getValidToken();
  if (!accessToken) { res.status(401).json({ error: 'Not connected' }); return; }

  try {
    const data = await stApi('/devices', accessToken) as { items: unknown[] };
    res.json(data.items ?? []);
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
});

// GET /api/smartthings/shopping-list?deviceId=xxx
router.get('/shopping-list', async (req: Request, res: Response) => {
  const accessToken = await getValidToken();
  if (!accessToken) { res.status(401).json({ error: 'Not connected' }); return; }

  const { deviceId } = req.query as { deviceId?: string };

  try {
    if (deviceId) {
      // Tenta ler o status completo do dispositivo para achar shopping list
      const status = await stApi(`/devices/${deviceId}/status`, accessToken);
      res.json({ raw: status });
    } else {
      // Lista todos dispositivos e filtra geladeiras
      const data = await stApi('/devices', accessToken) as { items: Array<{ deviceId: string; label: string; deviceTypeName?: string; components?: unknown[] }> };
      const fridges = (data.items ?? []).filter(d =>
        d.label?.toLowerCase().includes('refrigerator') ||
        d.label?.toLowerCase().includes('geladeira') ||
        d.label?.toLowerCase().includes('fridge') ||
        d.deviceTypeName?.toLowerCase().includes('refrigerator')
      );
      res.json({ devices: data.items ?? [], fridges });
    }
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
});

export default router;
