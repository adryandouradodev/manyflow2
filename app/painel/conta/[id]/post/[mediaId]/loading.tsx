export default function Loading() {
  return (
    <main className="shell" style={{ paddingTop: 96 }} aria-busy="true" aria-label="Carregando post">
      <div className="stack-lg">
        <div className="skeleton title" />
        <div className="skeleton" style={{ height: 76 }} />
        <div className="split">
          <div className="skeleton square" />
          <div className="skeleton" style={{ height: 380 }} />
        </div>
      </div>
    </main>
  );
}
