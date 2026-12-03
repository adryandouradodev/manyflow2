import { Topbar } from "@/app/components/ui";

export const metadata = { title: "Política de Privacidade – ManyFlow" };

export default function Privacidade() {
  return (
    <>
    <Topbar />
    <main className="legal">
      <h1>Política de Privacidade</h1>
      <p>
        O ManyFlow acessa as contas profissionais do Instagram conectadas pelos próprios donos, com a
        permissão deles, para ler comentários e enviar mensagens diretas automáticas.
      </p>
      <h2>Dados usados</h2>
      <ul>
        <li>Identificador e nome de usuário de quem comenta ou envia mensagem.</li>
        <li>Texto do comentário ou da mensagem, usado só para decidir a resposta automática.</li>
      </ul>
      <h2>Armazenamento</h2>
      <p>
        Não vendemos nem compartilhamos dados com terceiros. De cada conta conectada guardamos apenas o
        identificador, o nome de usuário, o token de acesso (criptografado), as mensagens configuradas e
        contadores de envio (conta, post, tipo, sucesso e data, sem identificar quem comentou).
        Comentários e mensagens de quem interage são processados na hora e não ficam guardados em banco
        de dados, exceto registros técnicos temporários do servidor.
      </p>
      <h2>Termos de uso</h2>
      <p>
        Ao conectar sua conta, você autoriza o envio de mensagens automáticas em seu nome, conforme
        as regras da Meta. Você pode remover o acesso a qualquer momento nas configurações do
        Instagram, em Apps e sites.
      </p>
      <p>
        Para excluir seus dados, veja a página de <a href="/exclusao-de-dados">exclusão de dados</a>.
      </p>
    </main>
    </>
  );
}
