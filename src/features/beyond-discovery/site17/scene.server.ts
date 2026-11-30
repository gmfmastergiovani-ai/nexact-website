import "server-only";
import type { AuthoritativeSnapshot } from "../authority-model";
import { permits } from "../progress";
import type { SceneConfig, SceneHotspot, Volume, Vec3 } from "./model";
const volumes: Volume[] = [];
function box(
  position: Vec3,
  size: Vec3,
  source: string,
  classification: Volume["classification"] = "NEUTRAL_RECONSTRUCTION",
  material: Volume["material"] = "stone",
) {
  volumes.push({
    id: "v" + String(volumes.length + 1).padStart(3, "0"),
    position,
    size,
    material,
    source,
    classification,
  });
}
// Metric footprints are from annotated D05 values; vertical dimensions and masonry are interpretation.
function room(
  x: number,
  z: number,
  w: number,
  d: number,
  openNorth: [number, number] | null,
  openSouth: [number, number] | null,
) {
  box([x, -0.12, z], [w, 0.24, d], "D05", "DOCUMENTED", "floor");
  const height = 2.6,
    t = 0.25;
  box([x - w / 2 - t / 2, height / 2, z], [t, height, d], "D05");
  box([x + w / 2 + t / 2, height / 2, z], [t, height, d], "D05");
  for (const [edge, opening] of [
    [z - d / 2, openNorth],
    [z + d / 2, openSouth],
  ] as const) {
    if (!opening) box([x, height / 2, edge], [w, height, t], "D05");
    else {
      const [center, width] = opening;
      const left = x - w / 2,
        right = x + w / 2,
        a = center - width / 2,
        b = center + width / 2;
      if (a > left)
        box([(left + a) / 2, height / 2, edge], [a - left, height, t], "D05");
      if (right > b)
        box([(b + right) / 2, height / 2, edge], [right - b, height, t], "D05");
    }
  }
}
room(0, -5.2, 1.45, 6.8, [0, 1.45], [0, 1.45]);
room(0, 0, 4.2, 3.6, [0, 1.45], [1.425, 1.35]);
room(-4.25, 0, 3.2, 2.65, null, null);
room(1.425, 4.225, 1.35, 4.85, [1.425, 1.35], [1.425, 1.35]);
room(1.425, 8.85, 5.1, 4.4, [1.425, 1.35], null);
// Open stone sarcophagus, no lid, contents, inscriptions or invented artifacts (D09).
box(
  [1.425, 0.14, 9.25],
  [2.6, 0.28, 1.5],
  "D09",
  "SUPPORTED_INFERENCE",
  "dark",
);
box([1.425, 0.65, 8.6], [2.6, 1.02, 0.2], "D09", "SUPPORTED_INFERENCE");
box([1.425, 0.65, 9.9], [2.6, 1.02, 0.2], "D09", "SUPPORTED_INFERENCE");
box([0.225, 0.65, 9.25], [0.2, 1.02, 1.1], "D09", "SUPPORTED_INFERENCE");
box([2.625, 0.65, 9.25], [0.2, 1.02, 1.1], "D09", "SUPPORTED_INFERENCE");
const hotspots: (SceneHotspot & {
  rule: { checkpoints?: string[]; milestones?: string[] };
})[] = [
  {
    id: "h01",
    position: [0, 0.4, -7.8],
    label: "Entrada",
    description:
      "O registro de entrada mostra a passagem para a antecâmara. A disposição do modelo segue a planta de campo.",
    reference: "D05 · D07",
    rule: { checkpoints: ["01"] },
  },
  {
    id: "h02",
    position: [0, 0.4, 0],
    label: "Antecâmara",
    description:
      "A antecâmara articula o percurso representado na planta. A fotografia registra superfícies pétreas e blocos deslocados; seus detalhes não foram reproduzidos individualmente.",
    reference: "D05 · D08",
    rule: { checkpoints: ["01"] },
  },
  {
    id: "h03",
    position: [-4.25, 0.4, 0],
    label: "Câmara lateral",
    description:
      "Volume registrado na planta de campo. A altura é interpretativa; a conexão com os outros espaços não foi detalhada por falta de documentação suficiente.",
    reference: "D05",
    rule: { checkpoints: ["01"] },
  },
  {
    id: "h04",
    position: [1.425, 1.2, 9.25],
    label: "Sarcófago",
    description:
      "A fotografia documenta um sarcófago aberto e vazio. O modelo conserva essa condição e simplifica sua superfície.",
    reference: "D09 · D10",
    rule: { checkpoints: ["01"] },
  },
  {
    id: "h05",
    position: [-1.1, 1.2, 8.85],
    label: "Parede oeste",
    description:
      "A elevação de campo registra esta face da câmara funerária. As inscrições permanecem nos documentos físicos; aqui a superfície recebe tratamento neutro.",
    reference: "D13",
    rule: { checkpoints: ["01"] },
  },
  {
    id: "h06",
    position: [2.9, 0.4, 7.4],
    label: "Consulta ao acervo",
    description:
      "Revisite as anotações de conferência junto dos documentos que já consultou. Esta reconstrução acompanha a leitura física.",
    reference: "D05 · D06",
    relatedArchiveEntry: "fa-04",
    rule: { milestones: ["envelope-ii-read"] },
  },
];
export function projectSite17(s: AuthoritativeSnapshot): SceneConfig | null {
  if (
    s.progress.expeditionId !== "BD-101" ||
    !permits({ checkpoints: ["01"] }, s.progress)
  )
    return null;
  return {
    sceneId: "site17-main",
    epoch: s.epoch,
    revision: s.revision,
    state: s.completed
      ? "ARCHIVED"
      : permits({ milestones: ["envelope-ii-read"] }, s.progress)
        ? "EXPANDED"
        : "AVAILABLE",
    volumes: structuredClone(volumes),
    hotspots: hotspots
      .filter((h) => permits(h.rule, s.progress))
      .map(({ rule, ...safe }) => {
        void rule;
        return structuredClone(safe);
      }),
    views: [
      {
        id: "general",
        label: "Visão geral",
        target: [-1, 0, 1.2],
        position: [15, 19, 21],
      },
      {
        id: "entrance",
        label: "Entrada",
        target: [0, 0, -5.2],
        position: [8, 12, -15],
      },
      {
        id: "antechamber",
        label: "Antecâmara",
        target: [-1, 0, 0],
        position: [10, 13, 11],
      },
      {
        id: "burial",
        label: "Câmara funerária",
        target: [1.425, 0, 8.85],
        position: [10, 12, 18],
      },
    ],
    camera: {
      minDistance: 8,
      maxDistance: 42,
      minPolarAngle: 0.2,
      maxPolarAngle: 1.0,
      panMin: [-5, 0, -7],
      panMax: [3, 0, 10],
    },
    environment: {
      background: "#242823",
      stone: "#a18e70",
      floor: "#776d58",
      light: 3,
    },
    disclosure:
      "O modelo combina registros documentais e reconstrução interpretativa. Áreas sem documentação suficiente receberam tratamento conservador. Alturas, superfícies e iluminação são interpretativas; a cobertura foi omitida para facilitar a observação. O 3D não substitui os documentos físicos e não deve ser utilizado como instrumento de medição.",
  };
}
