import {
  ACESFilmicToneMapping,
  BoxGeometry,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { buildShape, CELL, type Shape, type ShapeName } from "@/lib/shapes";

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where the model sits for each shape. `turn` is the rotation swept while its panel scrolls by. */
const POSES: Record<ShapeName, { x: number; y: number; z: number; tilt: number; yaw: number; turn: number }> = {
  cube: { x: 1.5, y: 0.25, z: 0, tilt: 0.42, yaw: 0.7, turn: 1.1 },
  excavator: { x: 0.25, y: 0.45, z: 0.4, tilt: 0.2, yaw: -0.95, turn: 1.1 },
  truck: { x: 0.45, y: 0.35, z: 0.9, tilt: 0.24, yaw: -0.68, turn: 1.0 },
  book: { x: 0.75, y: 0.05, z: -0.7, tilt: 0.42, yaw: -0.5, turn: 0.9 },
  field: { x: 0, y: -1.9, z: -2.5, tilt: 0.12, yaw: -0.25, turn: 0.35 },
};

/** A dark studio: black room, a few softboxes. Everything the metal shows comes from here. */
function studio(renderer: WebGLRenderer) {
  const room = new Scene();
  const geometry = new BoxGeometry();
  const light = (power: number, position: [number, number, number], scale: [number, number, number]) => {
    const mesh = new Mesh(geometry, new MeshBasicMaterial({ color: new Color().setScalar(power) }));
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  light(16, [0, 9, 1], [9, 4, 0.1]);
  light(26, [-9, 2.5, 3], [1.8, 9, 0.1]);
  light(12, [9, 1, 6], [2.2, 7, 0.1]);
  light(5, [1, 2, 10], [1.4, 8, 0.1]);
  light(10, [5, 3, -9], [7, 2, 0.1]);
  light(0.6, [0, -9, 0], [14, 14, 0.1]);
  const pmrem = new PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.02).texture;
  pmrem.dispose();
  room.traverse((o) => o instanceof Mesh && (o.material as MeshBasicMaterial).dispose());
  geometry.dispose();
  return texture;
}

export interface Stage {
  render(time: number, panels: DOMRect[]): void;
  resize(): void;
  point(x: number, y: number): void;
  dispose(): void;
}

export function createStage(canvas: HTMLCanvasElement, names: ShapeName[], still: boolean): Stage {
  const coarse = window.innerWidth < 860;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;

  const scene = new Scene();
  const environment = studio(renderer);
  scene.environment = environment;
  const key = new DirectionalLight(0xffffff, 3.2);
  key.position.set(-4, 6, 5);
  scene.add(key);

  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.z = 10;

  const shapes: Shape[] = names.map((name) => buildShape(name, coarse));
  const total = Math.max(...shapes.map((s) => s.count));
  const cell = coarse ? CELL * 1.5 : CELL;
  const size = cell * 0.93;

  const geometry = coarse ? new BoxGeometry(1, 1, 1) : new RoundedBoxGeometry(1, 1, 1, 1, 0.14);
  const material = new MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.27 });
  const mesh = new InstancedMesh(geometry, material, total);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  const matrix = mesh.instanceMatrix.array as Float32Array;
  const group = new Group();
  group.add(mesh);
  scene.add(group);

  // Per-block constants: metal tone, stagger, tumble, and the detour it takes between shapes.
  const seed = new Float32Array(total * 4);
  const tone = new Color();
  for (let i = 0; i < total; i++) {
    seed[i * 4] = Math.random();
    seed[i * 4 + 1] = Math.random() * 2 - 1;
    seed[i * 4 + 2] = Math.random() * 2 - 1;
    seed[i * 4 + 3] = Math.random() * 2 - 1;
    mesh.setColorAt(i, tone.setScalar(0.07 + Math.random() ** 3 * 0.3));
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let width = 0;
  let height = 0;
  let fit = 1;
  let narrow = false;
  let settled = "";
  // Resolution steps down on machines that cannot keep up.
  let quality = 1;
  let last = 0;
  let slow = 0;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75) * quality);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    narrow = camera.aspect < 0.9;
    fit = Math.min(1, Math.max(0.46, camera.aspect / 1.45));
    settled = "";
  };

  /** Offset added on top of a resting position: the breathing cube and the rolling field. */
  const idle = (name: ShapeName, x: number, y: number, z: number, time: number) => {
    if (name === "cube") {
      const wave = Math.sin(x * 2.1 + time * 0.7) + Math.sin(y * 2.4 - time * 0.55) + Math.sin(z * 2.2 + time * 0.6);
      return Math.max(0, wave - 0.4) * 0.16;
    }
    if (name === "field") return Math.sin(x * 0.62 + time * 0.6) * 0.34 + Math.sin(z * 0.8 - time * 0.45) * 0.3;
    return 0;
  };

  const place = (a: number, b: number, t: number, time: number) => {
    const from = shapes[a];
    const to = shapes[b];
    for (let i = 0; i < total; i++) {
      const s = i * 4;
      // Map each block onto both shapes in order, so neighbours travel together.
      const hasA = i < from.count;
      const hasB = i < to.count;
      const ia = (hasA ? i : i % from.count) * 3;
      const ib = (hasB ? i : i % to.count) * 3;
      const local = t <= 0 ? 0 : t >= 1 ? 1 : smooth(clamp((t - seed[s] * 0.38) / 0.62));
      const arc = Math.sin(local * Math.PI);

      let ax = from.positions[ia], ay = from.positions[ia + 1], az = from.positions[ia + 2];
      let bx = to.positions[ib], by = to.positions[ib + 1], bz = to.positions[ib + 2];
      if (local < 1) {
        const d = idle(names[a], ax, ay, az, time);
        if (d) { ax += from.normals[ia] * d; ay += from.normals[ia + 1] * d; az += from.normals[ia + 2] * d; }
      }
      if (local > 0) {
        const d = idle(names[b], bx, by, bz, time);
        if (d) { bx += to.normals[ib] * d; by += to.normals[ib + 1] * d; bz += to.normals[ib + 2] * d; }
      }

      const x = mix(ax, bx, local) + seed[s + 1] * arc * 1.5;
      const y = mix(ay, by, local) + seed[s + 2] * arc * 1.1;
      const z = mix(az, bz, local) + seed[s + 3] * arc * 1.5;
      const scale = size * mix(hasA ? 1 : 0, hasB ? 1 : 0, local) * (1 - arc * 0.35);

      const rx = arc * seed[s + 1] * 3;
      const ry = arc * seed[s + 3] * 3;
      const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
      const m = i * 16;
      matrix[m] = cy * scale; matrix[m + 1] = sx * sy * scale; matrix[m + 2] = -cx * sy * scale;
      matrix[m + 4] = 0; matrix[m + 5] = cx * scale; matrix[m + 6] = sx * scale;
      matrix[m + 8] = sy * scale; matrix[m + 9] = -sx * cy * scale; matrix[m + 10] = cx * cy * scale;
      matrix[m + 12] = x; matrix[m + 13] = y; matrix[m + 14] = z; matrix[m + 15] = 1;
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  const render = (ms: number, panels: DOMRect[]) => {
    if (!panels.some((r) => r.bottom > 0 && r.top < height)) return;
    const time = still ? 0 : ms / 1000;

    const gap = ms - last;
    last = ms;
    if (gap < 250) slow = Math.max(0, slow + (gap > 26 ? 1 : -1));
    if (slow > 45 && quality > 0.5) {
      quality -= 0.25;
      slow = 0;
      resize();
    }

    let index = 0;
    let t = 1;
    for (let i = 1; i < panels.length; i++) {
      const progress = clamp((height - panels[i].top) / (height * 1.15));
      if (progress > 0) {
        index = i;
        t = progress;
      }
    }
    const previous = Math.max(0, index - 1);
    const progressOf = (i: number) => clamp((height - panels[i].top) / (panels[i].height + height));
    const eased = smooth(t);

    const moving = names[index] === "cube" || names[index] === "field" || t < 1;
    const state = `${index}:${t}`;
    if (moving || state !== settled) {
      place(previous, index, index === 0 ? 1 : t, time);
      settled = state;
    }

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const A = POSES[names[previous]];
    const B = POSES[names[index]];
    const spin = (i: number) => {
      const p = POSES[names[i]];
      const drift = names[i] === "cube" ? time * 0.12 : names[i] === "field" ? 0 : Math.sin(time * 0.35) * 0.05;
      return p.yaw + (progressOf(i) - 0.5) * p.turn + drift;
    };
    const offset = narrow ? 0 : 1;
    const lift = narrow ? 0.55 : 0;
    group.position.set(
      mix(A.x, B.x, eased) * offset,
      mix(A.y + (names[previous] === "field" ? 0 : lift), B.y + (names[index] === "field" ? 0 : lift), eased),
      mix(A.z, B.z, eased)
    );
    group.rotation.set(
      mix(A.tilt, B.tilt, eased) + pointer.y * 0.12,
      mix(spin(previous), spin(index), eased) + pointer.x * 0.22,
      0
    );
    const fitOf = (name: ShapeName) => (name === "field" ? 1 : fit);
    group.scale.setScalar(mix(fitOf(names[previous]), fitOf(names[index]), eased));

    renderer.render(scene, camera);
  };

  resize();
  return {
    render,
    resize,
    point(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      environment.dispose();
      mesh.dispose();
      renderer.dispose();
    },
  };
}
