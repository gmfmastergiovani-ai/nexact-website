import "./styles/site17.css";
import Link from "next/link";
import { bdHref } from "./deployment";
import "./styles/foundation.css";
import "./styles/beyond.css";
import "./styles/visual.css";
import "./styles/archive.css";
import "./styles/account.css";
import "./styles/guidance.css";
export default function BeyondLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bd-root">
      <a className="bd-skip-link" href="#conteudo-principal">
        Ir para o conteúdo principal
      </a>
      <header className="bd-header">
        <Link className="bd-wordmark" href={bdHref()}>
          <span aria-hidden="true" className="bd-mark">
            ✳
          </span>
          <span>
            BEYOND
            <br />
            DISCOVERY
          </span>
        </Link>
        <nav aria-label="Beyond Discovery">
          <Link href={bdHref("archive")}>
            Expedition Archive <span aria-hidden="true">↗</span>
          </Link>
          <Link href={bdHref("account")}>Minha conta</Link>
        </nav>
      </header>
      <main id="conteudo-principal">{children}</main>
      <footer className="bd-footer">
        <span>BEYOND DISCOVERY</span>
        <p>A descoberta é apenas o começo.</p>
        <span>Arquivo em desenvolvimento · P0</span>
      </footer>
    </div>
  );
}
