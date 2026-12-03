import { Topbar } from "@/app/components/ui";

export const metadata = { title: "Política de Privacidade – Many Direct (ManyFlow)" };

export default function Privacidade() {
  return (
    <>
      <Topbar />
      <main className="legal">
        <h1>Política de Privacidade</h1>
        <p>
          Esta política explica como o <strong>Many Direct</strong> (também chamado de ManyFlow), disponível em
          many-flow3.vercel.app, usa os dados recebidos da Meta (Instagram) quando o dono de uma conta profissional
          do Instagram conecta essa conta ao app. Atualizada em 3 de dezembro de 2026.
        </p>

        <h2>O que o app faz</h2>
        <p>
          O dono da conta escolhe posts e palavras-chave no painel. Quando alguém comenta nesse post, o app responde
          ao comentário e envia a mensagem configurada no direct de quem comentou, usando apenas a API oficial da Meta.
        </p>

        <h2>Dados recebidos da Meta</h2>
        <ul>
          <li>Da conta conectada: ID da conta profissional, nome de usuário, token de acesso e a lista de posts (ID, legenda, miniatura, link, data e número de comentários).</li>
          <li>De quem interage: ID do Instagram, nome de usuário e texto do comentário ou da mensagem, recebidos por webhook.</li>
        </ul>

        <h2>Como usamos</h2>
        <ul>
          <li>Mostrar os posts da conta no painel para o dono escolher onde a automação vale.</li>
          <li>Comparar o texto do comentário com as palavras-chave configuradas.</li>
          <li>Responder ao comentário e enviar a mensagem privada configurada pelo dono.</li>
          <li>Exibir contadores de envios (quantas mensagens foram enviadas, falhas e data).</li>
        </ul>
        <p>Não usamos os dados para publicidade, criação de perfis, venda ou treinamento de modelos.</p>

        <h2>O que armazenamos e por quanto tempo</h2>
        <ul>
          <li>Conta conectada: ID, nome de usuário, token de acesso (criptografado com AES-256-GCM) e as mensagens e palavras-chave configuradas — até a conta ser desconectada.</li>
          <li>Automações por post: ID do post, trecho da legenda, link e miniatura — até a automação ou a conta ser removida.</li>
          <li>Contadores de envio: conta, post, tipo de resposta, sucesso e data, <strong>sem identificar quem comentou</strong> — até a conta ser removida.</li>
          <li>Comentários e mensagens de quem interage <strong>não são armazenados</strong>; são processados na hora. Registros técnicos do servidor podem conter trechos do evento por até 24 horas.</li>
        </ul>

        <h2>Operadores (provedores de serviço)</h2>
        <ul>
          <li><strong>Vercel Inc.</strong> — hospedagem do site e processamento dos webhooks.</li>
          <li><strong>Supabase Inc.</strong> — banco de dados onde ficam os dados listados acima.</li>
        </ul>
        <p>Nenhum outro terceiro recebe os dados. Não compartilhamos dados com autoridades sem ordem judicial válida.</p>

        <h2>Segurança</h2>
        <p>
          Tokens ficam criptografados, o banco só é acessível pelo servidor, o painel é protegido por senha e todos
          os webhooks têm a assinatura da Meta verificada.
        </p>

        <h2>Seus direitos e exclusão</h2>
        <p>
          O dono da conta pode desconectar a qualquer momento no painel (o que apaga os dados na hora) ou removendo o
          app em Instagram → Configurações → Apps e sites. Veja a página de <a href="/exclusao-de-dados">exclusão de dados</a>.
          Pedidos de acesso, correção ou exclusão podem ser feitos pelo direct da conta que usa o app e são atendidos em até 30 dias,
          conforme a LGPD (Lei 13.709/2018).
        </p>

        <h2>Termos</h2>
        <p>O uso do app também é regido pelos <a href="/termos">Termos de Uso</a>.</p>

        <hr className="divider" />

        <h1>Privacy Policy (English)</h1>
        <p>
          <strong>Many Direct</strong> (also called ManyFlow) lets the owner of an Instagram professional account connect it through
          Facebook Login for Business, choose posts and keywords, and automatically reply to comments and send the requested
          information by private message, using only Meta&apos;s official APIs.
        </p>
        <ul>
          <li><strong>Data received:</strong> connected account ID, username, access token and media list; commenter Instagram ID, username and comment or message text (via webhooks).</li>
          <li><strong>Use:</strong> show posts in the dashboard, match keywords, reply to comments, send the configured private reply and show delivery counters. No advertising, profiling, sale or model training.</li>
          <li><strong>Storage:</strong> account data and encrypted token until disconnection; post automations until removed; aggregate counters (account, post, type, success, timestamp) without identifying commenters. Comment and message text is not stored; server logs may keep event excerpts for up to 24 hours.</li>
          <li><strong>Processors:</strong> Vercel Inc. (hosting) and Supabase Inc. (database). No other third parties.</li>
          <li><strong>Deletion:</strong> disconnect in the dashboard or remove the app in Instagram → Settings → Apps and websites. Requests are answered within 30 days. See <a href="/exclusao-de-dados">data deletion</a>.</li>
        </ul>
      </main>
    </>
  );
}
