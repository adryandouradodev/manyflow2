import { Topbar } from "@/app/components/ui";

export const metadata = { title: "Exclusão de dados – ManyFlow" };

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
    </main>
    </>
  );
}
