import type { Expedition } from "./model";
export const basePath = "/beyonddiscovery";
export const expeditionPath = (id: string) =>
  `${basePath}/archive/${id.toLowerCase()}`;
export const checkpointPath = (id: string, checkpoint: string) =>
  `${expeditionPath(id)}/checkpoint/${checkpoint}`;
// P0 FIXTURE — NOT CANONICAL GAME CONTENT.
// Only metadata and explicitly fictitious unlock content may enter the client bundle.
export const expeditions: Expedition[] = [
  {
    id: "BD-101",
    series: { id: "100", title: "Tombs & Funerary Complexes" },
    title: "A Tumba que Não Existia",
    subtitle: "Uma experiência física de exploração e interpretação.",
    status: "DEVELOPMENT / P0",
    estimatedDuration: "120–180 minutos",
    playerCount: "1–5 explorers",
    stages: [
      { id: "initial", label: "Archive Initial", completeAfter: "01" },
      {
        id: "envelope-ii",
        label: "Envelope II",
        availableAfter: "01",
        completeAfter: "02",
      },
      {
        id: "envelope-iii",
        label: "Envelope III",
        availableAfter: "02",
        completeAfter: "03",
      },
      {
        id: "envelope-iv",
        label: "Envelope IV",
        availableAfter: "03",
        completeAfter: "04",
      },
      {
        id: "final",
        label: "Final",
        availableAfter: "04",
        completeAfter: "05",
      },
    ],
    checkpoints: [
      {
        id: "01",
        title: "Conferência de campo",
        prompt: "Informe o código do cartão de demonstração.",
        success: "CHECKPOINT VERIFIED — Continue sua expedição.",
      },
    ],
    media: [
      {
        id: "BD-101-DEMO-AUDIO",
        expedition: "BD-101",
        type: "audio",
        title: "Field Recording / Test Record 01",
        description:
          "Demonstração sonora local. Um sinal de teste, sem voz ou narrativa da expedição.",
        source: "/beyond-discovery/test-record-01.wav",
        transcript:
          "Sinal sintetizado de três segundos, com dois tons suaves. Não contém fala nem conteúdo canônico.",
        unlockCondition: "01",
      },
      {
        id: "BD-101-DEMO-MEDIA",
        expedition: "BD-101",
        type: "document",
        title: "Registro de demonstração",
        description:
          "Espaço reservado para um documento digital de apoio. Nenhum arquivo de jogo está associado.",
        source: null,
        unlockCondition: "01",
      },
    ],
    unlockables: [
      {
        id: "demo-record",
        title: "Registro disponível",
        unlockAfter: "01",
        content:
          "Validação concluída. Este registro demonstra um desbloqueio; não contém informações da história. Volte aos materiais sobre a mesa.",
      },
    ],
    endings: [
      {
        id: "publish",
        title: "PUBLISH",
        unlockAfter: "01",
        content:
          "Escolha PUBLISH registrada apenas nesta demonstração. O epílogo canônico não foi incorporado.",
      },
      {
        id: "preserve",
        title: "PRESERVE",
        unlockAfter: "01",
        content:
          "Escolha PRESERVE registrada apenas nesta demonstração. O epílogo canônico não foi incorporado.",
      },
    ],
  },
];
export function getExpedition(id: string) {
  return expeditions.find(
    (entry) => entry.id.toLowerCase() === id.toLowerCase(),
  );
}
