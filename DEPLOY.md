# Deploy — usar o food-calc fora de casa (HTTPS)

Três peças na nuvem: **Backend (Render)** + **Frontend (Vercel)** + **MongoDB (Atlas, já configurado)**.

> Faça na ordem: **backend primeiro** (para ter a URL), depois o frontend.

## 1. Backend no Render

1. Acesse https://dashboard.render.com → **New** → **Blueprint**.
2. Conecte o repositório `francisdiasbr/food-calc`. O Render lê o `render.yaml` automaticamente.
3. Preencha as env vars (valores estão no seu `packages/backend/.env` local — **nunca** commitar):
   - `MONGODB_URI` → sua connection string do Atlas
   - `EDAMAM_APP_ID`
   - `EDAMAM_APP_KEY`
4. **Apply** / Deploy. Ao final, copie a URL do serviço, algo como
   `https://food-calc-backend.onrender.com`.
5. Teste: abra `https://food-calc-backend.onrender.com/health` → deve responder `{"status":"ok"}`.

> ⚠️ No plano **free**, o backend dorme após ~15 min sem uso. A 1ª chamada do dia
> leva ~30-50s para acordar. Para evitar, veja "Manter acordado" abaixo.

### Atlas — liberar acesso do Render
No MongoDB Atlas → **Network Access** → adicione `0.0.0.0/0` (permite o IP dinâmico do Render).

## 2. Frontend no Vercel

1. Acesse https://vercel.com → **Add New** → **Project** → importe `francisdiasbr/food-calc`.
2. O `vercel.json` na raiz já define build (`npm run build:frontend`), output
   (`packages/frontend/dist`) e o rewrite de SPA. Não precisa mexer.
3. Em **Environment Variables**, adicione:
   - `VITE_API_URL` = a URL do Render do passo 1 (ex: `https://food-calc-backend.onrender.com`)
     > É lida em **build time** — se mudar depois, precisa **redeploy**.
4. **Deploy**. Ao final você terá algo como `https://food-calc-amber.vercel.app` (URL real do projeto).

## 3. Instalar no celular

Abra a URL da Vercel no celular (qualquer rede, 4G incluso) e adicione à tela inicial:
- **iPhone (Safari):** Compartilhar → "Adicionar à Tela de Início"
- **Android (Chrome):** menu ⋮ → "Instalar app" (agora funciona, é HTTPS)

## Atualizações futuras
`git push` na `main` → Vercel e Render **redeployam sozinhos**. Sem passos manuais.

## (Opcional) Manter o backend acordado
Para o free tier não dormir, crie um cron gratuito (ex: https://cron-job.org) que faça
GET em `https://food-calc-backend.onrender.com/health` a cada 10 min.
