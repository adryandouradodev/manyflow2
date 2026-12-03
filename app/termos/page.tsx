import { Topbar } from "@/app/components/ui";

export const metadata = { title: "Termos de Uso – Many Direct (ManyFlow)" };

export default function Termos() {
  return (
    <>
      <Topbar />
      <main className="legal">
        <h1>Termos de Uso</h1>
        <p>
          Estes termos regem o uso do <strong>Many Direct</strong> (ManyFlow), ferramenta que responde automaticamente
          comentários do Instagram com mensagens privadas. Ao conectar uma conta, você concorda com estes termos e com a{" "}
          <a href="/privacidade">Política de Privacidade</a>. Atualizado em 3 de dezembro de 2026.
        </p>

        <h2>Quem pode usar</h2>
        <p>
          Donos ou administradores autorizados de contas profissionais do Instagram (Empresa ou Criador de conteúdo),
          conectadas pelo Login do Facebook para Empresas.
        </p>

        <h2>Uso permitido</h2>
        <ul>
          <li>Responder a pessoas que comentaram nos seus posts ou enviaram mensagem para a sua conta.</li>
          <li>Enviar apenas o conteúdo que a pessoa pediu ou que tem relação direta com o comentário dela.</li>
          <li>Respeitar as Políticas da Plataforma Meta, os Termos de Uso do Instagram e as regras de mensagens (1 resposta privada por comentário em até 7 dias; respostas a DMs em até 24 horas).</li>
        </ul>

        <h2>Uso proibido</h2>
        <ul>
          <li>Spam, mensagens em massa não solicitadas ou conteúdo enganoso, ilegal ou ofensivo.</li>
          <li>Conectar contas que você não tem autorização para gerenciar.</li>
          <li>Tentar burlar limites da Meta ou usar o app para coletar dados de terceiros.</li>
        </ul>

        <h2>Responsabilidades</h2>
        <p>
          Você é responsável pelas mensagens e palavras-chave que configura. O app é fornecido &quot;como está&quot;; a entrega
          das mensagens depende da disponibilidade da API da Meta.
        </p>

        <h2>Encerramento</h2>
        <p>
          Você pode desconectar sua conta a qualquer momento no painel ou em Instagram → Configurações → Apps e sites.
          Podemos suspender contas que violem estes termos ou as políticas da Meta.
        </p>

        <hr className="divider" />

        <h1>Terms of Service (English)</h1>
        <p>
          Many Direct (ManyFlow) automatically replies to Instagram comments with private messages. It may only be used by owners
          or authorized managers of Instagram professional accounts, to answer people who commented or messaged the account first,
          in compliance with Meta Platform Terms, Instagram Terms of Use and messaging rules. Spam, unsolicited bulk messages and
          misleading content are prohibited. Users are responsible for the messages they configure and may disconnect at any time.
          We may suspend accounts that violate these terms or Meta policies. See also our <a href="/privacidade">Privacy Policy</a>.
        </p>
      </main>
    </>
  );
}
