"use client";
export default function ArchiveError({ reset }: { reset: () => void }) {
  return (
    <div className="bd-page">
      <h1>Não foi possível abrir o arquivo.</h1>
      <p role="alert">
        Confira sua conexão e tente novamente. O progresso salvo neste navegador
        permanece disponível.
      </p>
      <button className="bd-button" onClick={reset}>
        Tentar novamente
      </button>
    </div>
  );
}
