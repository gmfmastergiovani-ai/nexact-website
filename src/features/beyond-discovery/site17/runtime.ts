import {
  Scene,
  Color,
  PerspectiveCamera,
  WebGLRenderer,
  Vector3,
  Spherical,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildVisual } from "./visual-runtime";
import { boundedLook } from "./interior-model";
import type { ViewMode, ViewState } from "./interior-model";
import { FIDELITY } from "./fidelity";
import type { Fidelity } from "./fidelity";
import { clampTarget, qualityProfile } from "./model";
import type { SceneConfig, SceneInteraction, Vec3 } from "./model";
export function mountSite17(
  canvas: HTMLCanvasElement,
  config: SceneConfig,
  onFailure: () => void,
  options: {
    state?: ViewState;
    quality?: Fidelity;
    onState?: (state: ViewState) => void;
  } = {},
) {
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
  });
  if (!context) throw new Error("webgl-unavailable");
  const renderer = new WebGLRenderer({ canvas, context, antialias: true });
  const scene = new Scene();
  scene.background = new Color(config.environment.background);
  // Consistent horizontal cutaway. This is a viewing convention, never a claimed missing roof.

  const camera = new PerspectiveCamera(43, 1, 0.1, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = false;
  controls.autoRotate = false;
  controls.screenSpacePanning = false;
  controls.minDistance = config.camera.minDistance;
  controls.maxDistance = config.camera.maxDistance;
  controls.minPolarAngle = config.camera.minPolarAngle;
  controls.maxPolarAngle = config.camera.maxPolarAngle;
  let disposed = false,
    rendering = false;
  let state: ViewState = options.state || {
    mode: config.interior ? "INTERIOR" : "ARCHIVE",
    station: "entrance",
    yaw: 0,
    pitch: 0,
  };
  let archivePose: { position: Vec3; target: Vec3 } | null = null;
  const emit = () => options.onState?.({ ...state });
  const clamp = () => {
    if (state.mode === "INTERIOR") return;
    const old = controls.target.clone();
    controls.target.fromArray(
      clampTarget(
        controls.target.toArray() as Vec3,
        config.camera.panMin,
        config.camera.panMax,
      ),
    );
    camera.position.add(controls.target.clone().sub(old));
  };
  function render() {
    if (disposed || rendering) return;
    rendering = true;
    try {
      clamp();
      renderer.render(scene, camera);
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
      canvas.dataset.triangles = String(renderer.info.render.triangles);
    } catch {
      onFailure();
    } finally {
      rendering = false;
    }
  }
  const visual = buildVisual(scene, renderer, canvas, config, render);
  function interiorLook() {
    const station = config.interior?.stations.find(
      (s) => s.id === state.station,
    );
    if (!station) return;
    const look = boundedLook(station, state.yaw, state.pitch);
    state = { ...state, ...look };
    const delta = new Vector3(...station.lookTarget).sub(
      new Vector3(...station.position),
    );
    const yaw = Math.atan2(delta.x, delta.z) + look.yaw;
    const pitch =
      Math.atan2(delta.y, Math.hypot(delta.x, delta.z)) + look.pitch;
    camera.position.set(...station.position);
    camera.lookAt(
      camera.position
        .clone()
        .add(
          new Vector3(
            Math.sin(yaw) * Math.cos(pitch),
            Math.sin(pitch),
            Math.cos(yaw) * Math.cos(pitch),
          ),
        ),
    );
    canvas.dataset.station = station.id;
    emit();
    render();
  }
  function station(id: string) {
    if (!config.interior?.stations.some((s) => s.id === id)) return;
    state = { ...state, station: id, yaw: 0, pitch: 0 };
    const at = config.interior.stations.find((s) => s.id === id)!;
    visual.setStation(at.position, at.lookTarget);
    interiorLook();
  }
  function setMode(mode: ViewMode) {
    if (mode === "INTERIOR" && !config.interior) return;
    if (state.mode === "ARCHIVE")
      archivePose = {
        position: camera.position.toArray() as Vec3,
        target: controls.target.toArray() as Vec3,
      };
    state = { ...state, mode };
    controls.enabled = mode === "ARCHIVE";
    visual.setMode(mode);
    camera.fov = mode === "INTERIOR" ? config.interior!.fov : 43;
    camera.near = mode === "INTERIOR" ? 0.06 : 0.1;
    camera.updateProjectionMatrix();
    if (mode === "INTERIOR") {
      const at =
        config.interior!.stations.find((s) => s.id === state.station) ||
        config.interior!.stations[0];
      state.station = at.id;
      visual.setStation(at.position, at.lookTarget);
      interiorLook();
    } else if (archivePose) {
      controls.target.set(...archivePose.target);
      camera.position.set(...archivePose.position);
      controls.update();
      render();
    } else view("general");
    emit();
  }
  function view(id: string) {
    const v = config.views.find((v) => v.id === id) || config.views[0];
    controls.target.set(...v.target);
    camera.position.set(...v.position);
    controls.update();
    render();
  }
  function resize() {
    if (disposed) return;
    const rect = canvas.getBoundingClientRect(),
      q = qualityProfile(rect.width, window.devicePixelRatio);
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        FIDELITY[visual.getQuality()].pixelRatio,
      ),
    );
    renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false);
    camera.aspect = Math.max(1, rect.width) / Math.max(1, rect.height);
    camera.updateProjectionMatrix();
    canvas.dataset.quality = q.name;
    render();
  }
  function lost(e: Event) {
    e.preventDefault();
    onFailure();
  }
  canvas.addEventListener("webglcontextlost", lost);
  controls.addEventListener("change", render);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  if (state.mode === "INTERIOR") setMode("INTERIOR");
  else {
    visual.setMode("ARCHIVE");
    view("general");
  }
  if (options.quality) void visual.setQuality(options.quality);
  resize();
  let pointer: { id: number; x: number; y: number } | null = null;
  const down = (e: PointerEvent) => {
    if (state.mode !== "INTERIOR" || e.button !== 0) return;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!pointer || e.pointerId !== pointer.id || state.mode !== "INTERIOR")
      return;
    state.yaw -= (e.clientX - pointer.x) * 0.004;
    state.pitch += (e.clientY - pointer.y) * 0.003;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    interiorLook();
  };
  const up = () => {
    pointer = null;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  function interact(command: SceneInteraction) {
    if (disposed) return;
    if (state.mode === "INTERIOR") {
      if (command.type === "reset") {
        state.yaw = state.pitch = 0;
        interiorLook();
        return;
      }
      if (command.type === "view") {
        station(command.id === "general" ? "entrance" : command.id);
        return;
      }
      if (command.type === "orbit") {
        state.yaw += command.horizontal;
        state.pitch -= command.vertical;
        interiorLook();
        return;
      }
      if (
        command.type === "activate" ||
        command.type === "select" ||
        command.type === "focus"
      ) {
        const h = config.hotspots.find((h) => h.id === command.id);
        if (!h) return;
        if (h.id === "h01") station("entrance");
        else if (h.id === "h02") station("antechamber");
        else if (h.id === "h04" || h.id === "h05" || h.id === "h06") {
          station("burial");
          const at = config.interior!.stations.find((s) => s.id === "burial")!;
          const base = Math.atan2(
            at.lookTarget[0] - at.position[0],
            at.lookTarget[2] - at.position[2],
          );
          state.yaw =
            Math.atan2(
              h.position[0] - at.position[0],
              h.position[2] - at.position[2],
            ) - base;
          interiorLook();
        }
      }
      return; // Interior never translates camera or exposes metric zoom/pan.
    }
    if (command.type === "reset") {
      view("general");
      return;
    }
    if (command.type === "view") {
      view(command.id);
      return;
    }
    if (
      command.type === "activate" ||
      command.type === "select" ||
      command.type === "focus"
    ) {
      const h = config.hotspots.find((h) => h.id === command.id);
      if (!h) return;
      const delta = camera.position.clone().sub(controls.target);
      controls.target.set(h.position[0], 0, h.position[2]);
      camera.position.copy(controls.target).add(delta);
      clamp();
      controls.update();
      render();
      return;
    }
    const spherical = new Spherical().setFromVector3(
      camera.position.clone().sub(controls.target),
    );
    if (command.type === "orbit") {
      spherical.theta += command.horizontal;
      spherical.phi = Math.min(
        controls.maxPolarAngle,
        Math.max(controls.minPolarAngle, spherical.phi + command.vertical),
      );
    }
    if (command.type === "zoom")
      spherical.radius = Math.min(
        controls.maxDistance,
        Math.max(controls.minDistance, spherical.radius * command.factor),
      );
    if (command.type === "pan")
      controls.target.add(new Vector3(command.horizontal, 0, command.vertical));
    controls.target.fromArray(
      clampTarget(
        controls.target.toArray() as Vec3,
        config.camera.panMin,
        config.camera.panMax,
      ),
    );
    camera.position
      .copy(controls.target)
      .add(new Vector3().setFromSpherical(spherical));
    controls.update();
    render();
  }
  return {
    interact,
    setMode,
    setStation: station,
    getState: () => ({ ...state }),
    setQuality(quality: Fidelity) {
      void visual.setQuality(quality);
      resize();
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      controls.dispose();
      canvas.removeEventListener("webglcontextlost", lost);
      visual.dispose();
      renderer.dispose();
    },
  };
}
