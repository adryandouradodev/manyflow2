import Link from "next/link";
import { Topbar } from "@/app/components/ui";

export default function Home() {
  return (
    <>
      <Topbar actions={<Link className="btn btn-ghost btn-sm" href="/painel">Painel</Link>} />
      <main className="hero">
        <div>
          <span className="eyebrow">Automação para Instagram</span>
          <h1>Comentário vira <em>conversa</em> no direct.</h1>
          <p>Escolha o post, defina as palavras-chave e o ManyFlow responde cada comentário com uma mensagem privada. Só API oficial da Meta.</p>
          <Link className="btn btn-solid" href="/painel">Abrir painel</Link>
        </div>
      </main>
      <footer className="footer">
        <a href="/privacidade">Privacidade</a> · <a href="/termos">Termos</a> · <a href="/exclusao-de-dados">Exclusão de dados</a>
      </footer>
    </>
  );
}
