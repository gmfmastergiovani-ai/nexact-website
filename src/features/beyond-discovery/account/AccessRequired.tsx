import Link from "next/link";
import { bdHref } from "../deployment";
export function AccessRequired() {
  return (
    <section className="bd-page bd-account-page">
      <p className="bd-eyebrow">Beyond Discovery Account</p>
      <h1>Sua expedição começa no mundo físico.</h1>
      <p>
        Entre na sua conta e ative o código da sua unidade para abrir o arquivo
        da expedição.
      </p>
      <div className="bd-account-links">
        <Link className="bd-button" href={bdHref("account", "login")}>
          Entrar na conta
        </Link>
        <Link href={bdHref("account", "activate")}>Ativar uma expedição</Link>
        <Link href={bdHref("archive")}>Conhecer as expedições</Link>
      </div>
    </section>
  );
}
