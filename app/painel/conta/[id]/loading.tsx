export default function Loading() {
  return (
    <main className="shell" style={{ paddingTop: 96 }} aria-busy="true" aria-label="Carregando posts">
      <div className="stack-lg">
        <div className="skeleton title" />
        <div className="skeleton" style={{ height: 76 }} />
        <div className="split posts-first">
          <div className="skeleton" style={{ height: 420 }} />
          <section className="post-grid">
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className="skeleton square" />
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
