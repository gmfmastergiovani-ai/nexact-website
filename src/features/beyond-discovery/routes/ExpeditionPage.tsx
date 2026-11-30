import { playtestEnabled } from "../playtest/runtime.server";
import { canAccessExpedition } from "../account/context.server";
import { AccessRequired } from "../account/AccessRequired";
import { bdHref } from "../deployment";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Experience } from "../Experience";
import { getExpedition } from "../registry";
export const metadata = { title: "Expedição" };
export default async function ExpeditionPage({
  params,
}: {
  params: Promise<{ expedition: string }>;
}) {
  const { expedition: id } = await params;
  const expedition = getExpedition(id);
  if (!expedition) notFound();
  if (!(await canAccessExpedition(expedition.id))) return <AccessRequired />;
  return (
    <div className="bd-page bd-expedition-page">
      <Link className="bd-breadcrumb" href={bdHref("archive")}>
        ← Expedition Archive
      </Link>
      <p className="bd-eyebrow">
        {expedition.id} / Series {expedition.series.id} / {expedition.status}
      </p>
      <h1>{expedition.title}</h1>
      <p className="bd-lead">
        Series {expedition.series.id} · {expedition.series.title}
        <br />
        {expedition.estimatedDuration} · {expedition.playerCount} · O arquivo
        digital acompanha seus materiais físicos.
      </p>
      <Experience
        playtest={playtestEnabled()}
        key={expedition.id}
        expedition={expedition}
      />
    </div>
  );
}
