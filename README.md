# ManyFlow

Quem comenta num post do Instagram recebe uma DM automática. Usa só a API oficial da Meta (login do Instagram).

## Variáveis de ambiente (Vercel → Settings → Environment Variables)

| Nome | O que é |
|---|---|
| `APP_URL` | `https://many-flow3.vercel.app` |
| `META_VERIFY_TOKEN` | O mesmo "Verificar token" do webhook na Meta |
| `IG_APP_ID` | ID do app do Instagram (topo do caso de uso na Meta) |
| `IG_APP_SECRET` | Chave secreta do app do Instagram |
| `IG_ACCESS_TOKEN` | Token gerado em "Conectar Instagram" (ou no painel da Meta) |
| `KEYWORDS` | Opcional. Ex.: `cardapio,promo`. Vazio = qualquer comentário |
| `DM_MESSAGE` | Texto da DM enviada para quem comentou |
| `COMMENT_REPLY` | Opcional. Resposta pública no comentário |
| `DM_AUTO_REPLY` | Opcional. Resposta para quem manda DM |

Depois de mudar variáveis, faça um redeploy.

## Rotas

- `GET/POST /api/webhook` – verificação e eventos (`comments`, `messages`)
- `GET /api/oauth/callback` – troca o código do login por um token de 60 dias
- `POST /api/oauth/deauthorize`
- `/privacidade`, `/exclusao-de-dados`

## Testar a verificação

```
https://many-flow3.vercel.app/api/webhook?hub.mode=subscribe&hub.verify_token=SEU_TOKEN&hub.challenge=12345
```
Deve mostrar só `12345`.

## Rodar localmente

```
npm install
npm run dev
```
