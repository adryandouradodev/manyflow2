import { Topbar } from "@/app/components/ui";

export const metadata = { title: "Exclusão de dados – Many Direct (ManyFlow)" };

export default function ExclusaoDeDados() {
  return (
    <>
    <Topbar />
    <main className="legal">
      <h1>Exclusão de dados</h1>
      <p>
        O ManyFlow guarda apenas os dados da conta conectada (identificador, nome de usuário, token
        criptografado e mensagens configuradas). Não guardamos comentários nem mensagens de quem interage.
      </p>
      <p>Para remover o acesso do app à sua conta:</p>
      <ol>
        <li>Abra o Instagram e vá em Perfil → menu ≡ → Configurações e privacidade.</li>
        <li>Toque em Apps e sites.</li>
        <li>Remova o ManyFlow.</li>
      </ol>
      <p>O administrador também pode remover a conta no painel, o que apaga esses dados na hora.</p>
      <p>
        Se quiser confirmação por escrito, envie um pedido pelo direct da conta que usa o ManyFlow
        e respondemos em até 30 dias.
      </p>

      <hr className="divider" />

      <h1>Data deletion (English)</h1>
      <p>
        Many Direct (ManyFlow) only stores data about the connected account (ID, username, encrypted token and configured
        messages) and aggregate delivery counters. Comment and message content is not stored.
      </p>
      <ol>
        <li>Open Instagram → Profile → menu → Settings and privacy → Apps and websites.</li>
        <li>Remove Many Direct. This revokes access immediately.</li>
        <li>Or ask the account administrator to remove the account in the dashboard, which deletes the stored data at once.</li>
      </ol>
      <p>Written requests can be sent by Direct message to the account that uses the app and are answered within 30 days.</p>
    </main>
    </>
  );
}
