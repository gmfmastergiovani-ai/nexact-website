import { playtestEnabled } from "../playtest/runtime.server";
import { canAccessExpedition } from "../account/context.server";
import { AccessRequired } from "../account/AccessRequired";
import { bdHref } from "../deployment";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Experience } from "../Experience";
import { getExpedition } from "../registry";
export const metadata = { title: "Checkpoint" };
export default async function CheckpointPage({
  params,
}: {
  params: Promise<{ expedition: string; checkpoint: string }>;
}) {
  const { expedition: id, checkpoint } = await params;
  const expedition = getExpedition(id);
  if (
    !expedition ||
    !expedition.checkpoints.some((entry) => entry.id === checkpoint)
  )
    notFound();
  if (!(await canAccessExpedition(expedition.id))) return <AccessRequired />;
  return (
    <div className="bd-page bd-expedition-page">
      <Link className="bd-breadcrumb" href={bdHref("archive")}>
        ← Expedition Archive
      </Link>
      <p className="bd-eyebrow">
        {expedition.id} / Checkpoint {checkpoint} / Field verification
      </p>
      <h1>
        Conferir. Interpretar.
        <br />
        <em>Continuar.</em>
      </h1>
      <Experience
        playtest={playtestEnabled()}
        key={expedition.id + checkpoint}
        expedition={expedition}
        checkpointId={checkpoint}
      />
    </div>
  );
}
