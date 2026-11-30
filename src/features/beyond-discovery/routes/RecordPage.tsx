import { playtestEnabled } from "../playtest/runtime.server";
import { canAccessExpedition } from "../account/context.server";
import { AccessRequired } from "../account/AccessRequired";
import { bdHref } from "../deployment";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordExperience } from "../RecordExperience";
import { getExpedition } from "../registry";
export const metadata = {
  title: "Registro do acervo",
  description: "Consulta ao arquivo complementar da expedição.",
};
export default async function RecordPage({
  params,
}: {
  params: Promise<{ expedition: string; record: string }>;
}) {
  const { expedition, record } = await params;
  const e = getExpedition(expedition);
  if (!e || !/^fa-\d{2}$/.test(record)) notFound();
  if (!(await canAccessExpedition(e.id))) return <AccessRequired />;
  return (
    <div className="bd-page">
      <Link className="bd-breadcrumb" href={bdHref("archive", expedition)}>
        ← Voltar à expedição
      </Link>
      <h1>Registro do acervo</h1>
      <RecordExperience
        playtest={playtestEnabled()}
        expedition={e}
        recordId={record}
      />
    </div>
  );
}
