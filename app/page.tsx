export default function Home() {
  return (
    <main>
      <h1>ManyFlow</h1>
      <p>Quem comentar nos posts recebe uma mensagem automática no direct.</p>
      <a className="button" href="/painel">Abrir painel</a>
      <p className="muted" style={{ marginTop: 40 }}>
        <a href="/privacidade">Política de Privacidade</a> · <a href="/exclusao-de-dados">Exclusão de dados</a>
      </p>
    </main>
  );
}
