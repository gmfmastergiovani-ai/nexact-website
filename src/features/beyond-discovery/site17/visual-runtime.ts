import { archaeologicalSurfaces } from "./archaeological-surfaces";
import {
  Scene,
  WebGLRenderer,
  Mesh,
  BoxGeometry,
  MeshStandardMaterial,
  InstancedMesh,
  Matrix4,
  Color,
  HemisphereLight,
  DirectionalLight,
  PlaneGeometry,
  LatheGeometry,
  Vector2,
  Vector3,
  Texture,
  SRGBColorSpace,
  ACESFilmicToneMapping,
  PCFSoftShadowMap,
  BufferGeometry,
  Group,
  CanvasTexture,
  NoColorSpace,
  RepeatWrapping,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { neutralStone } from "./surfaces";
import { FIDELITY, initialFidelity, MATERIAL_STYLE } from "./fidelity";
import type { ViewMode } from "./interior-model";
import type { Fidelity } from "./fidelity";
import type { SceneConfig, Vec3 } from "./model";
export function buildVisual(
  scene: Scene,
  renderer: WebGLRenderer,
  canvas: HTMLCanvasElement,
  config: SceneConfig,
  render: () => void,
) {
  const started = performance.now();
  let mode: ViewMode = config.interior ? "INTERIOR" : "ARCHIVE";
  const upper = new Group();
  const wholeWalls = new Group();
  scene.add(upper, wholeWalls);
  let disposed = false,
    abort = new AbortController(),
    generation = 0;
  let quality: Fidelity = initialFidelity(canvas.getBoundingClientRect().width);
  const textures: Texture[] = [];
  const maps = neutralStone(256);
  const materials = {
    stone: new MeshStandardMaterial({
      ...MATERIAL_STYLE.stone,
      map: maps.map,
      normalMap: maps.normalMap,
      normalScale: maps.normalScale,
      roughnessMap: maps.roughnessMap,
    }),
    floor: new MeshStandardMaterial({
      ...MATERIAL_STYLE.floor,
      color: "#918773",
      map: maps.map,
      normalMap: maps.normalMap,
      normalScale: new Vector2(0.65, 0.65),
    }),
    dark: new MeshStandardMaterial({
      ...MATERIAL_STYLE.stone,
      color: "#5e5646",
      map: maps.map,
    }),
    vessel: new MeshStandardMaterial({
      ...MATERIAL_STYLE.vessel,
      color: "#8c8066",
      map: maps.map,
      normalMap: maps.normalMap,
    }),
    joint: new MeshStandardMaterial({ color: "#5e5748", roughness: 1 }),
  };
  const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.045),
    cube = new BoxGeometry(1, 1, 1);
  const geometries: BufferGeometry[] = [rounded, cube];
  const instances: InstancedMesh[] = [];
  const owned: Mesh[] = [];
  const matrix = new Matrix4();
  const blocks: { p: Vec3; s: Vec3 }[] = [];
  const joints: { p: Vec3; s: Vec3 }[] = [];
  for (const v of config.volumes) {
    if (v.material !== "stone" || v.source === "D09") {
      const mesh = new Mesh(
        v.material === "stone" ? rounded : cube,
        materials[v.material],
      );
      mesh.position.set(...v.position);
      mesh.scale.set(...v.size);
      mesh.name = v.id;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      owned.push(mesh);
      continue;
    }
    const [w, fullHeight, d] = v.size,
      bottom = v.position[1] - fullHeight / 2,
      h = Math.min(fullHeight, 1.55 - bottom);
    // Cutaway and every structural bounding volume are the BD09 originals. Wear is strictly inset.
    joints.push({
      p: [v.position[0], bottom + h / 2, v.position[2]],
      s: [w - 0.025, h - 0.015, d - 0.025],
    });
    const alongX = w > d,
      length = alongX ? w : d,
      rows = Math.ceil(h / 0.55);
    for (let row = 0; row < rows; row++) {
      const step = 1.0,
        offset = row % 2 ? 0.45 : 0;
      let start = -offset;
      while (start < length) {
        const lo = Math.max(0, start),
          hi = Math.min(length, start + step);
        if (hi - lo > 0.03) {
          const mid = (lo + hi) / 2 - length / 2;
          blocks.push({
            p: [
              v.position[0] + (alongX ? mid : 0),
              bottom + ((row + 0.5) * h) / rows,
              v.position[2] + (alongX ? 0 : mid),
            ],
            s: [
              (alongX ? hi - lo : w) - 0.012,
              h / rows - 0.009,
              (alongX ? d : hi - lo) - 0.012,
            ],
          });
        }
        start += step;
      }
    }
  }
  const walls = config.volumes.filter(
    (v) => v.material === "stone" && v.source !== "D09",
  );
  const whole = new InstancedMesh(cube, materials.stone, walls.length);
  walls.forEach((v, i) => {
    matrix.makeScale(...v.size);
    matrix.setPosition(...v.position);
    whole.setMatrixAt(i, matrix);
  });
  whole.castShadow = whole.receiveShadow = true;
  wholeWalls.add(whole);
  instances.push(whole);
  for (const e of config.interior?.envelope || []) {
    const mesh = new Mesh(
      e.kind === "lintel" ? rounded : cube,
      materials.stone,
    );
    mesh.name = e.id;
    mesh.position.set(...e.position);
    mesh.scale.set(...e.size);
    mesh.castShadow = mesh.receiveShadow = true;
    upper.add(mesh);
    owned.push(mesh);
  }
  const backing = new InstancedMesh(cube, materials.joint, joints.length);
  backing.receiveShadow = true;
  joints.forEach((b, i) => {
    matrix.makeScale(...b.s);
    matrix.setPosition(...b.p);
    backing.setMatrixAt(i, matrix);
  });
  scene.add(backing);
  instances.push(backing);
  const masonry = new InstancedMesh(rounded, materials.stone, blocks.length);
  masonry.name = "v000";
  masonry.castShadow = true;
  masonry.receiveShadow = true;
  blocks.forEach((b, i) => {
    matrix.makeScale(...b.s);
    matrix.setPosition(...b.p);
    masonry.setMatrixAt(i, matrix);
    masonry.setColorAt(
      i,
      new Color("#ffffff").multiplyScalar(0.88 + ((i * 17) % 19) / 100),
    );
  });
  scene.add(masonry);
  instances.push(masonry);
  const appearance = config.appearance;
  // Objects retain identical presence across quality levels, including mobile.
  const profile = [
    new Vector2(0.02, -0.5),
    new Vector2(0.33, -0.47),
    new Vector2(0.45, -0.29),
    new Vector2(0.5, 0.08),
    new Vector2(0.38, 0.3),
    new Vector2(0.22, 0.36),
    new Vector2(0.22, 0.45),
    new Vector2(0.28, 0.47),
    new Vector2(0.28, 0.5),
    new Vector2(0.18, 0.5),
    new Vector2(0.16, 0.37),
  ];
  const vesselGeometry = new LatheGeometry(profile, 20);
  geometries.push(vesselGeometry);
  const fragments =
    appearance?.objects.filter((o) => o.kind !== "vessel") || [];
  if (fragments.length) {
    const rubble = new InstancedMesh(
      rounded,
      materials.stone,
      fragments.length,
    );
    rubble.castShadow = true;
    rubble.receiveShadow = true;
    fragments.forEach((o, i) => {
      matrix.makeRotationY(o.rotation);
      matrix.scale(new Vector3(...o.size));
      matrix.setPosition(...o.position);
      rubble.setMatrixAt(i, matrix);
      rubble.setColorAt(
        i,
        new Color("#ffffff").multiplyScalar(0.85 + (i % 7) * 0.03),
      );
    });
    scene.add(rubble);
    instances.push(rubble);
  }
  for (const o of appearance?.objects.filter((o) => o.kind === "vessel") ||
    []) {
    const mesh = new Mesh(vesselGeometry, materials.vessel);
    mesh.position.set(...o.position);
    mesh.scale.set(...o.size);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    owned.push(mesh);
  }
  const panelMaterials: MeshStandardMaterial[] = [];
  const panels: Mesh[] = [];
  for (const s of [
    ...(appearance?.panels || []),
    ...(config.interior?.surfaces.slice(appearance?.panels.length || 0) || []),
  ]) {
    const g = new PlaneGeometry(...s.size);
    geometries.push(g);
    const m = new MeshStandardMaterial({
      ...MATERIAL_STYLE.carved,
      color: "#8c816c",
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    panelMaterials.push(m);
    const mesh = new Mesh(g, m);
    panels.push(mesh);
    mesh.name = s.id;
    mesh.position.set(...s.position);
    mesh.rotation.y = s.rotation;
    mesh.receiveShadow = true;
    mesh.visible = false;
    scene.add(mesh);
    owned.push(mesh);
  }
  const aoCanvas = document.createElement("canvas");
  aoCanvas.width = aoCanvas.height = 128;
  const ac = aoCanvas.getContext("2d")!;
  const ai = ac.createImageData(128, 128);
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const dx = Math.max(0, Math.abs(x - 63.5) - 43),
        dy = Math.max(0, Math.abs(y - 63.5) - 35);
      const alpha = Math.exp(-(dx * dx + dy * dy) / 105) * 0.24;
      ai.data.set([0, 0, 0, alpha * 255], (y * 128 + x) * 4);
    }
  ac.putImageData(ai, 0, 0);
  const aoMap = new CanvasTexture(aoCanvas);
  aoMap.colorSpace = SRGBColorSpace;
  const aoMaterial = new MeshStandardMaterial({
    map: aoMap,
    transparent: true,
    depthWrite: false,
    roughness: 1,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const aoGeometry = new PlaneGeometry(3.05, 1.95);
  geometries.push(aoGeometry);
  const sarcophagus = config.volumes.find(
    (v) => v.source === "D09" && v.material === "dark",
  );
  if (sarcophagus) {
    const contact = new Mesh(aoGeometry, aoMaterial);
    contact.rotation.x = -Math.PI / 2;
    contact.position.set(
      sarcophagus.position[0],
      0.008,
      sarcophagus.position[2],
    );
    scene.add(contact);
    owned.push(contact);
  }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const ambient = new HemisphereLight("#e2ded0", "#5b5142", 1.35);
  scene.add(ambient);
  const light = new DirectionalLight("#fff1d8", 3.2);
  light.position.set(-5, 13, -8);
  light.target.position.set(0, 0, 3);
  light.shadow.camera.left = -14;
  light.shadow.camera.right = 14;
  light.shadow.camera.top = 17;
  light.shadow.camera.bottom = -17;
  light.shadow.camera.near = 0.5;
  light.shadow.camera.far = 50;
  light.shadow.bias = -0.0003;
  light.shadow.normalBias = 0.02;
  scene.add(light, light.target);
  const fill = new DirectionalLight("#c3c7c6", 0.5);
  fill.position.set(8, 6, 14);
  scene.add(fill);
  const archaeological = config.interior
    ? archaeologicalSurfaces(scene, renderer, canvas, config, render)
    : null;
  const previousMaterials = new Map(owned.map((mesh) => [mesh, mesh.material]));
  function applyMode() {
    const interior = mode === "INTERIOR" && !!config.interior;
    wholeWalls.visible = upper.visible = interior && !archaeological;
    if (archaeological) {
      archaeological.root.visible = interior;
      for (const mesh of owned) {
        const volume = config.volumes.find((v) => v.id === mesh.name);
        if (volume?.source === "D09") mesh.visible = !interior;
        if (volume?.material === "floor")
          mesh.material = interior
            ? archaeological.floorMaterial
            : previousMaterials.get(mesh)!;
      }
    }
    masonry.visible = backing.visible = !interior;
    scene.background = new Color(
      interior ? "#292820" : config.environment.background,
    );
    ambient.intensity = interior ? 1.65 : 1.35;
    ambient.groundColor.set(interior ? "#b5a88e" : "#5b5142");
    fill.intensity = interior ? 0.35 : 0.5;
    light.intensity = interior ? 1.4 : 3.2;
    renderer.toneMappingExposure = interior ? 1.2 : 1.15;
    const surfaces = interior
      ? config.interior!.surfaces
      : appearance?.panels || [];
    surfaces.forEach((p, i) => {
      const mesh = panels[i];
      if (!mesh) return;
      mesh.position.set(...p.position);
      mesh.rotation.y = p.rotation;
      const old = appearance!.panels[i] || p;
      mesh.scale.set(p.size[0] / old.size[0], p.size[1] / old.size[1], 1);
      const m = panelMaterials[i];
      m.transparent = interior;
      m.depthWrite = !interior;
      m.needsUpdate = true;
    });
    panels.forEach((p, i) => {
      if (i >= surfaces.length) p.visible = false;
    });
    canvas.dataset.mode = mode;
  }
  function setStation(position: Vec3, target: Vec3) {
    if (mode !== "INTERIOR") return;
    // Directional light is a conservative approximation of passage-side diffuse light.
    light.position.set(position[0] - 0.32, 2.12, position[2] - 0.25);
    light.target.position.set(target[0], 0.85, target[2]);
    Object.assign(light.shadow.camera, {
      left: -6,
      right: 6,
      top: 6,
      bottom: -6,
      near: 0.05,
      far: 24,
    });
    light.shadow.camera.updateProjectionMatrix();
    render();
  }
  applyMode();
  async function setQuality(next: Fidelity) {
    quality = next;
    const ticket = ++generation;
    abort.abort();
    abort = new AbortController();
    const signal = abort.signal;
    const q = FIDELITY[next];
    renderer.shadowMap.enabled = q.shadowSize > 0;
    light.castShadow = q.shadowSize > 0;
    light.shadow.map?.dispose();
    light.shadow.map = null;
    light.shadow.mapSize.set(q.shadowSize || 512, q.shadowSize || 512);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, q.pixelRatio),
    );
    canvas.dataset.fidelity = next;
    canvas.dataset.detailStatus = "loading";
    canvas.dataset.textureBytes = "0";
    for (const m of Object.values(materials)) {
      m.normalMap = next === "LOW" ? null : maps.normalMap;
      m.needsUpdate = true;
    }
    render();
    if (mode === "INTERIOR" && archaeological) {
      panels.forEach((p) => (p.visible = false));
      textures.splice(0).forEach((t) => {
        (t.image as ImageBitmap)?.close?.();
        t.dispose();
      });
      await archaeological.setQuality(next);
      return;
    }
    archaeological?.cancel();
    const pending: Texture[] = [];
    let bytes = 0,
      memory = (256 * 256 * 4 * 3 * 4) / 3;
    try {
      const interior = mode === "INTERIOR" && !!config.interior;
      const selectedSurfaces = interior
        ? config.interior!.surfaces
        : appearance?.panels || [];
      const sources = selectedSurfaces.flatMap((s, i) =>
        interior
          ? [
              config.interior!.surfaces[i].asset,
              config.interior!.surfaces[i].normal,
              config.interior!.surfaces[i].roughness,
            ]
          : [s.asset],
      );
      if (interior) sources.push("q00", "n00", "r00");
      const loaded = await Promise.all(
        sources.map(async (asset, index) => {
          const response = await fetch(
            appearance!.assetBase +
              "?asset=" +
              encodeURIComponent(asset) +
              "&quality=" +
              next,
            { credentials: "same-origin", cache: "no-store", signal },
          );
          if (!response.ok) throw Error("asset-unavailable");
          const blob = await response.blob();
          bytes += blob.size;
          const bitmap = await createImageBitmap(blob, {
            imageOrientation: "flipY",
          });
          if (disposed || ticket !== generation || signal.aborted) {
            bitmap.close();
            throw Error("cancelled");
          }
          const t = new Texture(bitmap);
          t.colorSpace =
            !interior || index % 3 === 0 ? SRGBColorSpace : NoColorSpace;
          t.anisotropy = Math.min(
            q.anisotropy,
            renderer.capabilities.getMaxAnisotropy(),
          );
          t.needsUpdate = true;
          pending.push(t);
          memory += (bitmap.width * bitmap.height * 4 * 4) / 3;
          return t;
        }),
      );
      if (disposed || ticket !== generation) throw Error("cancelled");
      textures.splice(0).forEach((t) => {
        (t.image as ImageBitmap)?.close?.();
        t.dispose();
      });
      textures.push(...loaded);
      panelMaterials.forEach((m, i) => {
        if (i >= selectedSurfaces.length) {
          panels[i].visible = false;
          return;
        }
        m.map = loaded[interior ? i * 3 : i];
        m.normalMap = interior ? loaded[i * 3 + 1] : null;
        m.normalScale.set(
          next === "LOW" ? 0.08 : 0.18,
          next === "LOW" ? 0.08 : 0.18,
        );
        m.roughnessMap = interior ? loaded[i * 3 + 2] : null;
        m.color.set(interior ? "#ffffff" : "#d9d2c0");
        m.needsUpdate = true;
        panels[i].visible = true;
      });
      if (interior)
        for (const t of loaded.slice(-3)) {
          t.wrapS = t.wrapT = RepeatWrapping;
          t.repeat.set(8, 8);
          t.needsUpdate = true;
        }
      for (const [name, m] of Object.entries(materials)) {
        if (name === "joint") continue;
        m.map = interior ? loaded[loaded.length - 3] : maps.map;
        m.normalMap =
          next === "LOW"
            ? null
            : interior
              ? loaded[loaded.length - 2]
              : maps.normalMap;
        m.roughnessMap = interior
          ? loaded[loaded.length - 1]
          : maps.roughnessMap;
        m.normalScale.set(0.28, 0.28);
        m.needsUpdate = true;
      }
      canvas.dataset.detailStatus = "ready";
      canvas.dataset.textureBytes = String(bytes);
      canvas.dataset.textureMemory = String(
        Math.round(memory + q.shadowSize ** 2 * 8 + (128 * 128 * 4 * 4) / 3),
      );
      canvas.dataset.materialCount = String(
        Object.keys(materials).length + panelMaterials.length + 1,
      );
      canvas.dataset.textureCount = String(4 + loaded.length);
      canvas.dataset.detailReadyMs = String(
        Math.round(performance.now() - started),
      );
      render();
    } catch {
      if (ticket === generation) abort.abort();
      pending
        .filter((t) => !textures.includes(t))
        .forEach((t) => {
          (t.image as ImageBitmap)?.close?.();
          t.dispose();
        });
      if (!disposed && ticket === generation) {
        canvas.dataset.detailStatus = "fallback";
        render();
      }
    }
  }
  void setQuality(quality);
  return {
    setQuality,
    setMode(next: ViewMode) {
      if (next === mode) return;
      mode = next;
      applyMode();
      panels.forEach((p) => (p.visible = false));
      if (mode === "ARCHIVE") {
        light.position.set(-5, 13, -8);
        light.target.position.set(0, 0, 3);
        Object.assign(light.shadow.camera, {
          left: -14,
          right: 14,
          top: 17,
          bottom: -17,
          near: 0.5,
          far: 50,
        });
        light.shadow.camera.updateProjectionMatrix();
      }
      void setQuality(quality);
    },
    setStation,
    getQuality: () => quality,
    dispose() {
      disposed = true;
      generation++;
      abort.abort();
      textures.forEach((t) => {
        (t.image as ImageBitmap)?.close?.();
        t.dispose();
      });
      archaeological?.dispose();
      maps.dispose();
      aoMap.dispose();
      aoMaterial.dispose();
      scene.remove(upper, wholeWalls);
      geometries.forEach((g) => g.dispose());
      instances.forEach((i) => {
        scene.remove(i);
        i.dispose();
      });
      owned.forEach((m) => scene.remove(m));
      Object.values(materials).forEach((m) => m.dispose());
      panelMaterials.forEach((m) => m.dispose());
      light.shadow.map?.dispose();
      scene.remove(ambient, light, light.target, fill);
    },
  };
}
