import "server-only";
import type { SceneConfig, Vec3 } from "./model";
import type { InteriorConfig, EnvelopeElement } from "./interior-model";
import { site17Appearance } from "./appearance.server";
// This supplementary envelope never writes into the frozen structural volumes.
export function site17Interior(config: SceneConfig): InteriorConfig {
  const floors = config.volumes.filter((v) => v.material === "floor");
  const height = 2.6;
  const envelope: EnvelopeElement[] = floors.map((f, i) => ({
    id: `e${i + 1}`,
    room: f.id,
    kind: "ceiling",
    position: [f.position[0], height + 0.08, f.position[2]],
    size: [f.size[0] + 0.5, 0.2, f.size[2] + 0.25],
    source: "D07/D08/D09",
    classification: "NEUTRAL_RECONSTRUCTION",
  }));
  for (const a of floors)
    for (const b of floors) {
      const edge = a.position[2] + a.size[2] / 2;
      if (Math.abs(edge - (b.position[2] - b.size[2] / 2)) > 0.001) continue;
      const left = Math.max(
        a.position[0] - a.size[0] / 2,
        b.position[0] - b.size[0] / 2,
      );
      const right = Math.min(
        a.position[0] + a.size[0] / 2,
        b.position[0] + b.size[0] / 2,
      );
      if (right <= left) continue;
      envelope.push({
        id: `e${envelope.length + 1}`,
        room: a.id,
        kind: "lintel",
        position: [(left + right) / 2, 2.4, edge],
        size: [right - left, 0.4, 0.25],
        source: "D05/D07/D08",
        classification: "SUPPORTED_INFERENCE",
      });
    }
  const stations = [
    {
      id: "entrance",
      label: "Entrada",
      description:
        "Observe as superfícies do corredor e a passagem para a antecâmara.",
      position: [0, 1.6, -4.1] as Vec3,
      lookTarget: [0, 1.35, -1.8] as Vec3,
      yawLimit: 1.38,
      pitchMin: -0.8,
      pitchMax: 0.65,
    },
    {
      id: "antechamber",
      label: "Antecâmara",
      description:
        "Observe o recinto e a passagem que continua em direção à câmara funerária.",
      position: [0.2, 1.6, -1.12] as Vec3,
      lookTarget: [1.425, 1.25, 2.05] as Vec3,
      yawLimit: Math.PI,
      pitchMin: -0.85,
      pitchMax: 0.72,
    },
    {
      id: "burial",
      label: "Câmara funerária",
      description: "Observe o sarcófago aberto e as superfícies da câmara.",
      position: [1.425, 1.6, 7.08] as Vec3,
      lookTarget: [1.425, 1.05, 9.5] as Vec3,
      yawLimit: Math.PI,
      pitchMin: -0.9,
      pitchMax: 0.72,
    },
  ];
  const surfaces = site17Appearance().panels.map((p, i) => ({
    ...p,
    asset: "q" + String(i + 1).padStart(2, "0"),
    normal: "n" + String(i + 1).padStart(2, "0"),
    roughness: "r" + String(i + 1).padStart(2, "0"),
    position:
      i === 6 ? p.position : ([p.position[0], 1.32, p.position[2]] as Vec3),
    size: i === 6 ? p.size : ([p.size[0], 2.34] as [number, number]),
  }));
  surfaces.push({
    id: "s08",
    asset: "q08",
    normal: "n08",
    roughness: "r08",
    position: [-0.675, 1.32, 1.674],
    size: [2.78, 2.34],
    rotation: Math.PI,
  });
  // Burial south plane is on the actual inner face, not suspended in front of it.
  surfaces[4].position[2] = 10.923;
  return {
    stations,
    envelope,
    height,
    fov: 58,
    surfaces,
    disclosure:
      "A exploração interior acrescenta cobertura neutra e altura interpretativa para dar leitura de recinto. A Vista de Arquivo preserva o corte de observação. Formas superiores, iluminação e relevo visual não são medições arqueológicas. Os documentos físicos permanecem a referência.",
  };
}
