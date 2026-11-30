import type { Expedition } from "./model";
import { bdDeployment, bdHref } from "./deployment";
export const basePath = bdDeployment.basePath;
export const expeditionPath = (id: string) =>
  bdHref("archive", id.toLowerCase());
export const checkpointPath = (id: string, checkpoint: string) =>
  bdHref("archive", id.toLowerCase(), "checkpoint", checkpoint);
const cp = (id: string) => ({ checkpoints: [id] });
const milestone = (id: string) => ({ milestones: [id] });
// Public catalogue: no answers, hint payloads, canonical document titles or narrative excerpts.
export const expeditions: Expedition[] = [
  {
    id: "BD-101",
    schemaVersion: 2,
    title: "A Tumba que Não Existia",
    subtitle: "Uma experiência física de exploração e interpretação.",
    series: { id: "100", title: "Tombs & Funerary Complexes" },
    status: "DEVELOPMENT / P0",
    estimatedDuration: "120–150 minutos",
    playerCount: "1–5 explorers",
    documents: { first: 1, last: 40 },
    envelopes: [
      { id: "I", first: 1, last: 14 },
      { id: "II", first: 15, last: 21 },
      { id: "III", first: 22, last: 40 },
    ],
    stages: [
      {
        id: "initial",
        label: "Arquivo inicial",
        unlockRule: {},
        completeRule: cp("01"),
      },
      {
        id: "conference",
        label: "Conferência",
        unlockRule: cp("01"),
        completeRule: milestone("envelope-ii-read"),
      },
      {
        id: "external",
        label: "Investigação externa",
        unlockRule: milestone("envelope-ii-read"),
        completeRule: cp("02"),
      },
      {
        id: "interpretation",
        label: "Interpretação",
        unlockRule: cp("02"),
        completeRule: cp("03"),
      },
      {
        id: "closing",
        label: "Encerramento",
        unlockRule: cp("03"),
        completeRule: milestone("d40-read"),
      },
    ],
    checkpoints: [
      {
        id: "01",
        answerPolicyVersion: 1,
        title: "Conferência dimensional",
        prompt:
          "Qual discrepância, em metros, você encontrou ao comparar os registros físicos?",
        label: "Discrepância em metros",
        physicalReference: "D05 R5 + D06 R4",
        stage: "initial",
        unlockRule: {},
      },
      {
        id: "02",
        answerPolicyVersion: 1,
        title: "Registro de localização",
        prompt:
          "Informe a identificação obtida com a comparação e a sobreposição dos materiais físicos.",
        label: "Identificação encontrada",
        physicalReference: "D22 R2 · D24 · D25 R2 · D26 (transparência física)",
        stage: "external",
        unlockRule: milestone("envelope-ii-read"),
      },
      {
        id: "03",
        answerPolicyVersion: 1,
        title: "Regra final",
        prompt:
          "Que propriedade comum explica a relação entre as referências investigadas? Descreva-a em poucas palavras.",
        label: "Propriedade identificada",
        physicalReference: "D35–D38",
        stage: "interpretation",
        unlockRule: cp("02"),
      },
    ],
    milestones: [
      {
        id: "envelope-ii-read",
        label: "Concluir leitura do Envelope II",
        description:
          "Confirme somente depois de investigar os materiais D15–D21 sobre a mesa. A próxima etapa utiliza o Envelope III.",
        unlockRule: cp("01"),
        stage: "conference",
      },
      {
        id: "d39-read",
        label: "Confirmar leitura de D39",
        description: "Leia D39 antes de prosseguir ao encerramento documental.",
        unlockRule: cp("03"),
        stage: "closing",
      },
      {
        id: "d40-read",
        label: "Concluir expedição após D40",
        description: "Registre o encerramento somente depois de ler D40.",
        unlockRule: milestone("d39-read"),
        stage: "closing",
      },
    ],
    archiveEntries: [
      {
        expeditionId: "BD-101",
        entryId: "initial-guide",
        type: "physical",
        title: "Sua mesa é a expedição",
        content:
          "Comece pelo Envelope I. Leia, compare e interprete os documentos físicos antes de enviar uma descoberta.",
        stage: "initial",
        unlockRule: {},
        spoilerLevel: 0,
        physicalReference: "D01–D14",
        mediaAvailability: "none",
      },
      {
        expeditionId: "BD-101",
        entryId: "conference-guide",
        type: "physical",
        title: "Continue a conferência",
        content:
          "O próximo estágio está disponível. Retorne aos materiais físicos do Envelope II.",
        stage: "conference",
        unlockRule: cp("01"),
        spoilerLevel: 1,
        physicalReference: "D15–D21",
        mediaAvailability: "none",
      },
      {
        expeditionId: "BD-101",
        entryId: "external-guide",
        type: "physical",
        title: "Investigue os materiais externos",
        content:
          "Utilize os materiais físicos indicados. A transparência deve ser manipulada sobre a mesa; este arquivo não calcula sua posição.",
        stage: "external",
        unlockRule: milestone("envelope-ii-read"),
        spoilerLevel: 1,
        physicalReference: "D22–D26",
        mediaAvailability: "none",
      },
      {
        expeditionId: "BD-101",
        entryId: "after-location",
        type: "physical",
        title: "Continue a investigação",
        content:
          "A descoberta foi verificada. D27 e a investigação subsequente estão disponíveis nos materiais físicos. Avance até os registros de interpretação quando os documentos orientarem.",
        stage: "interpretation",
        unlockRule: cp("02"),
        spoilerLevel: 2,
        physicalReference: "D27–D38",
        mediaAvailability: "none",
      },
      {
        expeditionId: "BD-101",
        entryId: "closing-record",
        type: "physical",
        title: "Registro de conclusão",
        content:
          "Sua interpretação foi verificada. Leia o documento físico indicado antes de continuar.",
        stage: "closing",
        unlockRule: cp("03"),
        spoilerLevel: 3,
        physicalReference: "D39",
        mediaAvailability: "none",
      },
      {
        expeditionId: "BD-101",
        entryId: "final-record",
        type: "physical",
        title: "Encerramento documental",
        content:
          "O último documento físico está disponível. Conclua sua leitura sobre a mesa.",
        stage: "closing",
        unlockRule: milestone("d39-read"),
        spoilerLevel: 3,
        physicalReference: "D40",
        mediaAvailability: "none",
      },
    ],
    mediaEntries: [
      {
        expeditionId: "BD-101",
        entryId: "supplementary-media",
        type: "image",
        title: "Acervo complementar",
        stage: "interpretation",
        unlockRule: cp("02"),
        spoilerLevel: 2,
        availability: "planned",
      },
    ],
    completion: milestone("d40-read"),
  },
];
export function getExpedition(id: string) {
  return typeof id === "string"
    ? expeditions.find((e) => e.id.toLowerCase() === id.toLowerCase())
    : undefined;
}
