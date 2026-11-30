import {
  Group,
  Mesh,
  MeshStandardMaterial,
  Texture,
  NoColorSpace,
  Vector2,
  type Scene,
  type WebGLRenderer,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { neutralStone } from "./surfaces";
import {
  wornSolid,
  plainSolid,
  surfaceFaces,
  reliefSurface,
} from "./surface-geometry";
import type { SceneConfig } from "./model";
import { FIDELITY, type Fidelity } from "./fidelity";
const noiseGLSL = `
varying vec3 vStoneWorld;
float stoneNoise(vec3 p){return sin(p.x*2.17+p.z*.93)*sin(p.y*3.21-p.z*1.71)*.5+sin(p.x*8.73+p.y*4.13+p.z*7.07)*.22;}
`;
export function archaeologicalSurfaces(
  scene: Scene,
  renderer: WebGLRenderer,
  canvas: HTMLCanvasElement,
  config: SceneConfig,
  render: () => void,
) {
  const root = new Group();
  root.name = "surface-layer";
  scene.add(root);
  const neutral = neutralStone(256),
    textures: Texture[] = [],
    faces = surfaceFaces(config),
    reliefs: Mesh[] = [];
  const material = new MeshStandardMaterial({
    color: "#b9ac95",
    roughness: 0.93,
    metalness: 0,
    normalMap: neutral.normalMap,
    normalScale: new Vector2(0.34, 0.34),
    vertexColors: true,
  });
  function finish(m: MeshStandardMaterial, photo?: Texture) {
    m.onBeforeCompile = (shader) => {
      shader.uniforms.photoDetail = { value: photo || neutral.map };
      shader.uniforms.photoWeight = { value: photo ? 0.12 : 0 };
      shader.vertexShader = "varying vec3 vStoneWorld;\n" + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvStoneWorld=(modelMatrix*vec4(transformed,1.0)).xyz;",
      );
      shader.fragmentShader =
        noiseGLSL +
        "uniform sampler2D photoDetail; uniform float photoWeight;\n" +
        shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float macroTone=stoneNoise(vStoneWorld*.74);
        float grain=stoneNoise(vStoneWorld*31.0)*.025+stoneNoise(vStoneWorld*89.0)*.015;
        float groundContact=.12*exp(-max(0.0,vStoneWorld.y)*9.0);
        diffuseColor.rgb*=.94+macroTone*.16+grain-groundContact;
        #ifdef USE_BUMPMAP
          diffuseColor.rgb*=1.0+photoWeight*(texture2D(photoDetail,vBumpMapUv).g-.502);
        #endif
      `,
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+stoneNoise(vStoneWorld*9.0)*.04,.84,1.0);",
      );
    };
    m.customProgramCacheKey = () =>
      photo ? "surface-relief-r2" : "surface-base-r2";
  }
  finish(material);
  const floorMaterial = material.clone();
  floorMaterial.vertexColors = false;
  finish(floorMaterial);
  const solids = config.volumes
    .filter((v) => v.material === "stone" || v.material === "dark")
    .map((v) => ({
      id: v.id,
      size: v.size.map((x) => Math.max(0.03, x - 0.03)) as [
        number,
        number,
        number,
      ],
      position: v.position,
      coffin: v.source === "D09",
    }));
  for (const e of config.interior?.envelope || [])
    solids.push({
      id: e.id,
      size: e.size,
      position: e.position,
      coffin: false,
    });
  const pieces = solids.map((v) => {
    try {
      return wornSolid(v.size, v.position, v.coffin);
    } catch {
      return plainSolid(v.size, v.position);
    }
  });
  // Common stone material, merged neutral geometry; unique inscriptions are never instanced.
  const merged = mergeGeometries(pieces);
  pieces.forEach((g) => g.dispose());
  if (!merged) throw Error("surface-merge");
  const body = new Mesh(merged, material);
  body.name = "macro-stone";
  body.castShadow = body.receiveShadow = true;
  root.add(body);
  for (const face of faces) {
    const mesh = new Mesh(reliefSurface(face, "LOW"), material);
    mesh.name = face.id;
    mesh.position.set(...face.position);
    mesh.rotation.y = face.rotation;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    reliefs.push(mesh);
  }
  let generation = 0,
    disposed = false,
    abort = new AbortController();
  const started = performance.now();
  async function setQuality(quality: Fidelity) {
    const ticket = ++generation;
    abort.abort();
    abort = new AbortController();
    const signal = abort.signal;
    canvas.dataset.detailStatus = "loading";
    canvas.dataset.reliefStatus = "loading";
    let bytes = 0,
      memory = (256 * 256 * 4 * 3 * 4) / 3,
      failed = 0;
    const pending: Texture[] = [];
    const loaded = await Promise.all(
      faces.map(async (face) => {
        try {
          const response = await fetch(
            config.appearance!.assetBase +
              "?asset=" +
              face.asset +
              "&quality=" +
              quality,
            { credentials: "same-origin", cache: "no-store", signal },
          );
          if (!response.ok) throw Error("surface-asset");
          const blob = await response.blob();
          bytes += blob.size;
          const bitmap = await createImageBitmap(blob);
          if (disposed || ticket !== generation || signal.aborted) {
            bitmap.close();
            return null;
          }
          const c = document.createElement("canvas");
          c.width = bitmap.width;
          c.height = bitmap.height;
          const cx = c.getContext("2d")!;
          cx.drawImage(bitmap, 0, 0);
          const pixels = cx.getImageData(0, 0, c.width, c.height);
          const texture = new Texture(c);
          texture.colorSpace = NoColorSpace;
          texture.needsUpdate = true;
          texture.anisotropy = Math.min(
            FIDELITY[quality].anisotropy,
            renderer.capabilities.getMaxAnisotropy(),
          );
          pending.push(texture);
          bitmap.close();
          memory += (c.width * c.height * 4 * 4) / 3;
          return { texture, pixels };
        } catch {
          failed++;
          return null;
        }
      }),
    );
    if (disposed || ticket !== generation) {
      pending.forEach((t) => t.dispose());
      return;
    }
    textures.splice(0).forEach((t) => t.dispose());
    textures.push(...pending);
    reliefs.forEach((mesh, i) => {
      const data = loaded[i];
      mesh.geometry.dispose();
      try {
        mesh.geometry = reliefSurface(faces[i], quality, data?.pixels);
      } catch {
        mesh.geometry = reliefSurface(faces[i], "LOW");
        failed++;
      }
      if (mesh.material !== material)
        (mesh.material as MeshStandardMaterial).dispose();
      if (data) {
        const m = material.clone();
        m.bumpMap = data.texture;
        m.bumpScale = 0.028;
        m.normalMap = null;
        finish(m, data.texture);
        mesh.material = m;
      } else mesh.material = material;
    });
    canvas.dataset.detailStatus = failed ? "fallback" : "ready";
    canvas.dataset.reliefStatus = failed ? "fallback" : "ready";
    canvas.dataset.textureBytes = String(bytes);
    canvas.dataset.textureMemory = String(
      Math.round(memory + FIDELITY[quality].shadowSize ** 2 * 8),
    );
    canvas.dataset.materialCount = String(6 + loaded.filter(Boolean).length);
    canvas.dataset.textureCount = String(3 + pending.length);
    canvas.dataset.surfaceGeometryCount = String(solids.length + faces.length);
    canvas.dataset.detailReadyMs = canvas.dataset.reliefReadyMs = String(
      Math.round(performance.now() - started),
    );
    render();
  }
  return {
    root,
    material,
    floorMaterial,
    setQuality,
    cancel() {
      generation++;
      abort.abort();
    },
    dispose() {
      disposed = true;
      generation++;
      abort.abort();
      textures.forEach((t) => t.dispose());
      neutral.dispose();
      merged.dispose();
      reliefs.forEach((m) => {
        m.geometry.dispose();
        if (m.material !== material)
          (m.material as MeshStandardMaterial).dispose();
      });
      floorMaterial.dispose();
      material.dispose();
      scene.remove(root);
    },
  };
}
