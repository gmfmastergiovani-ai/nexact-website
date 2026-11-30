import "server-only";
import { bdHref } from "./deployment";
import type {
  FieldRecord,
  FieldArchiveSnapshot,
  AvailableRecord,
} from "./archive-model";
import type { AuthoritativeSnapshot } from "./authority-model";
import { permits } from "./progress";
const cp = (id: string) => ({ checkpoints: [id] });
const milestone = (id: string) => ({ milestones: [id] });
const record = (
  entryId: string,
  title: string,
  content: string,
  stage: string,
  unlockRule: FieldRecord["unlockRule"],
  spoilerLevel: number,
  physicalReference: string,
  category: FieldRecord["category"] = "FIELD RECORDS",
  relatedEntries: string[] = [],
): FieldRecord => ({
  entryId,
  expeditionId: "BD-101",
  type: "note",
  title,
  content,
  stage,
  unlockRule,
  spoilerLevel,
  physicalReference,
  category,
  relatedEntries,
  mediaAvailability: "none",
  source: "Arquivo complementar Beyond Discovery",
  author: "Edição Beyond Discovery",
  date: "Edição digital · 2026",
});
// Editorial commentary only. No invented historical quotation, artifact or field photograph.
export const fieldRecords: FieldRecord[] = [
  record(
    "fa-01",
    "Acervo Ellison",
    "Um acervo se lê também pela relação entre suas peças. Preserve a identificação de cada documento e mantenha suas próprias observações junto aos materiais físicos. Este espaço acompanha a consulta, sem substituir o conjunto sobre a mesa.",
    "initial",
    {},
    0,
    "D01–D14",
  ),
  {
    ...record(
      "fa-02",
      "A mesa de investigação",
      "Papel, instrumentos e tempo de observação. Uma composição editorial sobre o gesto de investigar: olhar de novo, aproximar materiais, voltar às próprias notas.",
      "initial",
      {},
      0,
      "D01–D14",
      "MEDIA",
      ["fa-01"],
    ),
    type: "photograph",
    mediaAvailability: "available",
    media: {
      mediaType: "IMAGE",
      asset: bdHref("archive", "bd-101", "media", "fa-02"),
      caption:
        "Composição ilustrativa do acervo visual Beyond Discovery. Não é fotografia histórica nem registro do Site 17.",
      credits: "Acervo visual Beyond Discovery · imagem editorial preexistente",
      width: 1672,
      height: 941,
    },
  },
  record(
    "fa-03",
    "Ler uma expedição",
    "A identificação Harrington Expedition situa o conjunto documental. Autoria, data e suporte fazem parte da leitura de um registro: anote o que pertence ao documento e o que pertence à sua interpretação.",
    "initial",
    {},
    0,
    "D01–D14",
    "FIELD RECORDS",
    ["fa-01"],
  ),
  {
    ...record(
      "fa-04",
      "Caderno de conferência",
      "A primeira verificação abre um tempo de revisão. Mantenha a observação inicial e as novas anotações lado a lado; registre como sua leitura muda ao consultar o Envelope II. O arquivo digital preserva esse momento, sem antecipar a análise dos documentos.",
      "conference",
      cp("01"),
      1,
      "D15–D21",
      "FIELD RECORDS",
      ["fa-01"],
    ),
    mediaAvailability: "available",
    media: {
      mediaType: "EXPERIENCE_3D",
      sceneId: "site17-main",
      desktopEnabled: true,
      mobileEnabled: true,
      vrEnabled: false,
      hotspots: [],
    },
  },
  record(
    "fa-05",
    "Campanha externa",
    "A investigação agora se volta aos registros externos. Fotografia, planta e transparência são suportes diferentes: conserve suas identificações ao compará-los sobre a mesa.",
    "external",
    milestone("envelope-ii-read"),
    1,
    "D22–D26",
    "MAPS",
    ["fa-06"],
  ),
  record(
    "fa-06",
    "Referência R-4",
    "R-4 passa a integrar o índice de consulta. Retome o material físico correspondente sempre que precisar observar seus detalhes; esta ficha reúne a referência sem traçar uma posição ou completar a sobreposição.",
    "external",
    milestone("envelope-ii-read"),
    1,
    "D22 · D24 · D25 · D26",
    "FIELD RECORDS",
    ["fa-05", "fa-07"],
  ),
  record(
    "fa-07",
    "Registro H-3",
    "H-3 foi identificado na investigação física. A referência pode agora ser consultada junto aos registros já abertos. Continue pelos materiais seguintes para construir sua interpretação.",
    "interpretation",
    cp("02"),
    2,
    "D27–D38",
    "FIELD RECORDS",
    ["fa-06", "fa-08"],
  ),
  record(
    "fa-08",
    "Fragmentos S1 / S2 / S3",
    "Preserve a identificação de cada fragmento ao examinar os materiais de interpretação. Este índice aproxima as referências disponíveis para consulta; o significado de suas relações permanece uma questão para sua investigação.",
    "interpretation",
    cp("02"),
    2,
    "D27–D38",
    "EPIGRAPHY",
    ["fa-06", "fa-07"],
  ),
  record(
    "fa-09",
    "Convergência reconhecida",
    "A propriedade identificada foi verificada. O arquivo reúne as referências consultadas até aqui. O relatório físico D39 é o próximo momento de leitura e interpretação.",
    "closing",
    cp("03"),
    3,
    "D39",
    "FIELD RECORDS",
    ["fa-06", "fa-07", "fa-08"],
  ),
  record(
    "fa-10",
    "Interpretação confirmada",
    "A leitura de D39 foi registrada. Suas observações e os registros relacionados permanecem disponíveis enquanto você lê o encerramento físico.",
    "closing",
    milestone("d39-read"),
    3,
    "D40",
    "FIELD RECORDS",
    ["fa-09"],
  ),
  record(
    "fa-11",
    "Expedição arquivada",
    "A leitura final foi registrada. Este conjunto conserva o percurso de consulta: os registros disponíveis e suas relações podem ser revisitados. Os documentos físicos continuam sendo o acervo da investigação.",
    "closing",
    milestone("d40-read"),
    3,
    "D01–D40",
    "FIELD RECORDS",
    ["fa-01", "fa-04", "fa-05", "fa-07", "fa-09", "fa-10"],
  ),
];
export function projectFieldArchive(
  snapshot: AuthoritativeSnapshot,
): FieldArchiveSnapshot {
  const available = fieldRecords.filter(
    (r) =>
      r.expeditionId === snapshot.progress.expeditionId &&
      permits(r.unlockRule, snapshot.progress),
  );
  return {
    epoch: snapshot.epoch,
    revision: snapshot.revision,
    completed: snapshot.completed,
    entries: fieldRecords
      .filter((r) => r.expeditionId === snapshot.progress.expeditionId)
      .map((r) => {
        if (!available.includes(r))
          return { entryId: r.entryId, state: "LOCKED" as const };
        const {
          unlockRule: _rule,
          spoilerLevel: _spoiler,
          relatedEntries,
          ...safe
        } = r;
        void _rule;
        void _spoiler;
        return {
          ...safe,
          state: "AVAILABLE",
          relatedEntries: relatedEntries.flatMap((id) => {
            const related = available.find((a) => a.entryId === id);
            return related ? [{ entryId: id, title: related.title }] : [];
          }),
        } satisfies AvailableRecord;
      }),
    timeline: [
      "fa-01",
      "fa-04",
      "fa-05",
      "fa-07",
      "fa-09",
      "fa-10",
      "fa-11",
    ].map((id) => {
      const r = available.find((r) => r.entryId === id);
      return { id, title: r?.title ?? "Registro reservado", available: !!r };
    }),
  };
}
