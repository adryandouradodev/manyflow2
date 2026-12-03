# ManyFlow

Quem comenta num post do Instagram recebe uma DM automática. Usa só a API oficial da Meta, com a
**configuração da API com login unificado** (Login do Facebook para Empresas).

Suporta **várias contas do Instagram** e **automação por post**: no painel `/painel` (protegido por senha)
você escolhe um post da conta e define palavras-chave, a DM e a resposta pública só para ele.

## 1. Banco de dados (Supabase, plano gratuito)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, execute em ordem [`supabase/schema.sql`](supabase/schema.sql),
   [`supabase/002_post_rules.sql`](supabase/002_post_rules.sql) e
   [`supabase/003_dispatches.sql`](supabase/003_dispatches.sql) (contadores de disparos).
3. Em **Project Settings → API**, copie a *Project URL* e a chave **service_role** (secreta).

Os tokens ficam criptografados (AES-256-GCM) e a tabela só é acessível pelo servidor.

## 2. Variáveis de ambiente (Vercel → Settings → Environment Variables)

| Nome | O que é |
|---|---|
| `APP_URL` | `https://many-flow3.vercel.app` |
| `META_APP_ID` | ID do app (topo do painel da Meta) |
| `META_APP_SECRET` | **Obrigatória.** Chave secreta do app (Configurações do app → Básico). Sem ela o webhook recusa todos os eventos |
| `META_LOGIN_CONFIG_ID` | ID da configuração do login unificado |
| `META_VERIFY_TOKEN` | O mesmo "Verificar token" do webhook na Meta |
| `SUPABASE_URL` | Project URL do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave service_role do Supabase (marque como Sensitive) |
| `TOKEN_ENCRYPTION_KEY` | 32 bytes em base64: `openssl rand -base64 32` (Sensitive). Não troque depois: os tokens salvos deixam de abrir |
| `ADMIN_PASSWORD` | Senha do painel (Sensitive) |
| `GRAPH_VERSION` | Opcional. Padrão `v27.0` |

**Modo antigo (opcional):** `IG_ACCESS_TOKEN`, `KEYWORDS`, `DM_MESSAGE`, `COMMENT_REPLY` e `DM_AUTO_REPLY`
continuam funcionando para uma conta que não esteja no banco. Também viram os valores iniciais de contas novas.

Depois de mudar variáveis, faça um redeploy.

## 3. Conectar contas

1. Abra `/painel` e entre com a `ADMIN_PASSWORD`.
2. **Conectar Instagram** → no login da Meta, escolha o portfólio empresarial e as contas → as contas aparecem no painel com os webhooks ligados.
3. Para contas de outro portfólio, repita escolhendo o outro portfólio, ou use **adicionar com um token de usuário do sistema**.
4. Abra a conta e clique num post para criar a automação dele (palavras-chave, DM e resposta pública).
5. **Regra geral** da conta: vale para posts sem automação própria. Desligue "Responder em todos os posts"
   para disparar **só** nos posts escolhidos.

O painel mostra quantas DMs cada conta e cada post já enviaram (total, últimos 7 dias, respostas públicas
e falhas). Só são guardados conta, post, tipo, sucesso e data — nada de quem comentou.

Prioridade no webhook de comentários: automação do post (se existir) → regra geral (se "todos os posts"
estiver ligado) → ignora. Uma automação de post pausada bloqueia o envio naquele post.

## Rotas

- `/painel` – contas conectadas (exige login)
- `/painel/conta/[id]` – regra geral da conta e grade de posts
- `/painel/conta/[id]/post/[mediaId]` – automação de um post
- `/entrar` – login do painel
- `GET/POST /api/webhook` – verificação e eventos (`comments`, `messages`) de todas as contas
- `GET /api/oauth/start` – inicia o login unificado (exige login no painel; gera o `state` anti-CSRF)
- `GET /api/oauth/callback` – confere o `state`, salva as contas e liga os webhooks
- `GET /api/subscribe?key=META_VERIFY_TOKEN` – religa os webhooks de todas as contas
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
