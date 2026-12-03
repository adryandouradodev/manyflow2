/** Esqueleto exibido enquanto o painel carrega (navegação parece instantânea). */
export default function Loading() {
  return (
    <main className="shell" style={{ paddingTop: 96 }} aria-busy="true" aria-label="Carregando">
      <div className="stack-lg">
        <div className="stack">
          <div className="skeleton line" style={{ width: 90 }} />
          <div className="skeleton title" />
        </div>
        <div className="skeleton" style={{ height: 76 }} />
        <div className="grid-2">
          <div className="skeleton block" />
          <div className="skeleton block" />
        </div>
      </div>
    </main>
  );
}
