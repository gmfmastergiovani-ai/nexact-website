import { bdHref } from "../deployment";
import Link from "next/link";
export default function MissingArchive() {
  return (
    <div className="bd-page">
      <p className="bd-eyebrow">Registro não encontrado</p>
      <h1>Este caminho não está no arquivo.</h1>
      <p>
        Confira o endereço ou o QR do seu material. Nenhum conteúdo foi
        desbloqueado.
      </p>
      <Link className="bd-button" href={bdHref("archive")}>
        Voltar ao Expedition Archive →
      </Link>
    </div>
  );
}
