import { bdHref, bdAssetUrl } from "../deployment";
import Image from "next/image";
import Link from "next/link";
export default function BeyondLanding() {
  return (
    <>
      <section className="bd-hero bd-visual-hero">
        <Image
          src={bdAssetUrl("expedition-table.png")}
          unoptimized={/^https?:/.test(bdAssetUrl("expedition-table.png"))}
          alt=""
          fill
          sizes="100vw"
          priority
          className="bd-hero-photo"
        />
        <div className="bd-hero-shade" aria-hidden="true" />
        <div className="bd-hero-copy">
          <p className="bd-eyebrow">Beyond Discovery / Physical first</p>
          <h1>
            A descoberta
            <br />é apenas
            <br />
            <em>o começo.</em>
          </h1>
          <p className="bd-intro">
            Sua mesa. Uma expedição.
            <br />
            Histórias que pedem para ser descobertas.
          </p>
          <p>
            Experiências imersivas de exploração onde documentos, mapas,
            fotografias e descobertas transformam sua mesa em uma expedição.
          </p>
          <Link className="bd-button" href={bdHref("archive")}>
            Acessar Expedition Archive <span aria-hidden="true">↗</span>
          </Link>
          <p className="bd-caption">
            EXPLORAÇÃO FÍSICA. DESCOBERTAS QUE VÃO ALÉM.
          </p>
        </div>
        <div className="bd-hero-index" aria-hidden="true">
          <span>FIELD ARCHIVE</span>
          <strong>01 / ∞</strong>
          <span>OBSERVE. INTERPRETE. CONTINUE.</span>
        </div>
      </section>
      <section className="bd-principles" aria-label="Princípios da experiência">
        {["Explorar", "Descobrir", "Interpretar", "Decidir", "Revelar"].map(
          (word, index) => (
            <div key={word}>
              <span>0{index + 1}</span>
              <h2>{word}</h2>
            </div>
          ),
        )}
      </section>
      <section className="bd-editorial bd-physical-story">
        <div>
          <p className="bd-eyebrow">Físico + digital</p>
          <h2>
            Mais que um jogo.
            <br />
            <em>Uma expedição.</em>
          </h2>
        </div>
        <div>
          <p className="bd-lead">
            O papel guarda os vestígios.
            <br />
            Você encontra as conexões.
          </p>
          <p>
            Abra os documentos, espalhe os mapas e compare as fotografias. O
            Expedition Archive acompanha suas descobertas com verificações,
            pistas e registros complementares.
          </p>
          <p>
            Entre quando precisar de uma nova perspectiva. Depois, volte ao que
            está sobre a mesa.
          </p>
          <Link className="bd-text-link" href={bdHref("archive")}>
            Explorar o arquivo de expedições →
          </Link>
        </div>
      </section>
      <section className="bd-landing-invitation">
        <span className="bd-eyebrow">Primeira expedição / BD-101</span>
        <h2>A Tumba que Não Existia</h2>
        <p>Series 100 — Tombs & Funerary Complexes</p>
        <Link
          className="bd-button bd-secondary"
          href={bdHref("archive", "bd-101")}
        >
          Conhecer a expedição →
        </Link>
        <span className="bd-small">
          P0 / DEVELOPMENT · Expedição física em playtest
        </span>
      </section>
    </>
  );
}
