# ManyFlow

Quem comenta num post do Instagram recebe uma DM automática. Usa só a API oficial da Meta, com a
**configuração da API com login unificado** (apps novos da Meta não têm mais o login do Instagram).

## Variáveis de ambiente (Vercel → Settings → Environment Variables)

| Nome | O que é |
|---|---|
| `APP_URL` | `https://many-flow3.vercel.app` |
| `META_VERIFY_TOKEN` | O mesmo "Verificar token" do webhook na Meta |
| `META_APP_ID` | ID do app (topo do painel da Meta) |
| `META_APP_SECRET` | **Obrigatória.** Chave secreta do app (Configurações do app → Básico). Sem ela o webhook recusa todos os eventos |
| `META_LOGIN_CONFIG_ID` | ID da configuração do login unificado |
| `IG_ACCESS_TOKEN` | Token de usuário do sistema (não expira) |
| `KEYWORDS` | Opcional. Ex.: `cardapio,promo`. Vazio = qualquer comentário |
| `DM_MESSAGE` | Texto da DM enviada para quem comentou |
| `COMMENT_REPLY` | Opcional. Resposta pública no comentário |
| `DM_AUTO_REPLY` | Opcional. Resposta para quem manda DM |
| `GRAPH_VERSION` | Opcional. Padrão `v27.0` |

Depois de mudar variáveis, faça um redeploy.

## Rotas

- `GET/POST /api/webhook` – verificação e eventos (`comments`, `messages`)
- `GET /api/oauth/start` – inicia o login unificado (gera o `state` anti-CSRF)
- `GET /api/oauth/callback` – confere o `state`, gera o token e liga os webhooks da conta
- `GET /api/subscribe?key=META_VERIFY_TOKEN` – liga os webhooks usando o `IG_ACCESS_TOKEN`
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
