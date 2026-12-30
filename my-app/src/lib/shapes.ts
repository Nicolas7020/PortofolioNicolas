/**
 * Solid models described as simple parts, then sampled into small cells.
 * Only surface cells are kept, so each shape is a shell of a few thousand blocks.
 */
export type ShapeName = "cube" | "excavator" | "truck" | "book" | "field";

export interface Shape {
  /** xyz per cell */
  positions: Float32Array;
  /** Outward direction per cell, used by the idle motion of the cube */
  normals: Float32Array;
  count: number;
}

export const CELL = 0.066;

type Inside = (x: number, y: number, z: number) => boolean;
type Vec3 = [number, number, number];

const box = ([cx, cy, cz]: Vec3, [hx, hy, hz]: Vec3, angle = 0): Inside => {
  const c = Math.cos(-angle);
  const s = Math.sin(-angle);
  return (x, y, z) => {
    const dx = x - cx;
    const dy = y - cy;
    return Math.abs(dx * c - dy * s) <= hx && Math.abs(dx * s + dy * c) <= hy && Math.abs(z - cz) <= hz;
  };
};

/** A beam in the side view, from a to b, with rounded ends. */
const beam = (ax: number, ay: number, bx: number, by: number, r: number, cz: number, hz: number): Inside => {
  const ux = bx - ax;
  const uy = by - ay;
  const len = ux * ux + uy * uy || 1;
  return (x, y, z) => {
    if (Math.abs(z - cz) > hz) return false;
    const t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / len));
    return Math.hypot(x - ax - ux * t, y - ay - uy * t) <= r;
  };
};

const any = (...parts: Inside[]): Inside => (x, y, z) => parts.some((part) => part(x, y, z));
const cut = (solid: Inside, ...holes: Inside[]): Inside => (x, y, z) =>
  solid(x, y, z) && !holes.some((hole) => hole(x, y, z));

function sample(inside: Inside, [mx, my, mz]: Vec3, cell = CELL): Shape {
  const nx = Math.ceil(mx / cell);
  const ny = Math.ceil(my / cell);
  const nz = Math.ceil(mz / cell);
  const sx = nx * 2 + 3;
  const sy = ny * 2 + 3;
  const sz = nz * 2 + 3;
  const grid = new Uint8Array(sx * sy * sz);
  const at = (i: number, j: number, k: number) => (i * sy + j) * sz + k;

  for (let i = 1; i < sx - 1; i++)
    for (let j = 1; j < sy - 1; j++)
      for (let k = 1; k < sz - 1; k++)
        if (inside((i - nx - 1) * cell, (j - ny - 1) * cell, (k - nz - 1) * cell)) grid[at(i, j, k)] = 1;

  const positions: number[] = [];
  const normals: number[] = [];
  for (let i = 1; i < sx - 1; i++)
    for (let j = 1; j < sy - 1; j++)
      for (let k = 1; k < sz - 1; k++) {
        if (!grid[at(i, j, k)]) continue;
        const x = grid[at(i - 1, j, k)] - grid[at(i + 1, j, k)];
        const y = grid[at(i, j - 1, k)] - grid[at(i, j + 1, k)];
        const z = grid[at(i, j, k - 1)] - grid[at(i, j, k + 1)];
        const open =
          !grid[at(i - 1, j, k)] || !grid[at(i + 1, j, k)] ||
          !grid[at(i, j - 1, k)] || !grid[at(i, j + 1, k)] ||
          !grid[at(i, j, k - 1)] || !grid[at(i, j, k + 1)];
        if (!open) continue;
        positions.push((i - nx - 1) * cell, (j - ny - 1) * cell, (k - nz - 1) * cell);
        const l = Math.hypot(x, y, z) || 1;
        normals.push(x / l, y / l, z / l);
      }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), count: positions.length / 3 };
}

const excavator = () => {
  const track = (z: number) =>
    cut(
      beam(-1.45, -1.25, 0.95, -1.25, 0.34, z, 0.24),
      beam(-1.3, -1.25, 0.8, -1.25, 0.14, z + Math.sign(z) * 0.24, 0.1)
    );
  return any(
    track(0.72),
    track(-0.72),
    box([-0.25, -1.1, 0], [0.55, 0.18, 0.5]),
    box([-0.25, -0.85, 0], [0.4, 0.1, 0.4]),
    // upper body and counterweight
    box([-0.5, -0.42, 0], [1.15, 0.33, 0.78]),
    beam(-1.55, -0.3, -1.55, -0.2, 0.34, 0, 0.78),
    box([-0.95, -0.02, -0.1], [0.6, 0.12, 0.6]),
    // cab, with window openings
    cut(
      box([0.2, 0.38, 0.45], [0.46, 0.56, 0.35]),
      box([0.2, 0.42, 0.45], [0.36, 0.4, 0.6]),
      box([0.35, 0.42, 0.45], [0.6, 0.4, 0.24])
    ),
    // boom, stick, hydraulics
    beam(0.35, -0.25, 1.25, 1.35, 0.17, -0.22, 0.15),
    beam(1.25, 1.35, 2.35, 1.0, 0.15, -0.22, 0.15),
    beam(2.05, 1.32, 2.85, -0.45, 0.11, -0.22, 0.12),
    beam(0.8, -0.2, 1.45, 0.95, 0.055, -0.22, 0.06),
    beam(1.35, 1.6, 2.05, 1.38, 0.055, -0.22, 0.06),
    // bucket
    cut(
      beam(2.62, -0.72, 2.75, -0.85, 0.42, -0.22, 0.42),
      beam(2.42, -0.78, 2.5, -0.9, 0.34, -0.22, 0.33),
      box([2.2, -0.9, -0.22], [0.25, 0.6, 0.6])
    )
  );
};

const truck = () => {
  const wheel = (x: number, z: number) =>
    cut(beam(x, -0.85, x, -0.85, 0.6, z, 0.24), beam(x, -0.85, x, -0.85, 0.26, z + Math.sign(z) * 0.24, 0.1));
  return any(
    wheel(-1.05, 0.72), wheel(-1.05, -0.72),
    wheel(1.3, 0.72), wheel(1.3, -0.72),
    box([0.1, -0.6, 0], [1.75, 0.16, 0.42]),
    // open dump body, tilted slightly back, with the canopy over the cab
    cut(
      box([-0.75, 0.3, 0], [1.45, 0.52, 1.05], -0.1),
      box([-0.8, 0.52, 0], [1.3, 0.54, 0.92], -0.1),
      box([-2.1, -0.3, 0], [0.45, 0.4, 1.2], 0.6)
    ),
    box([1.15, 0.98, 0], [0.85, 0.07, 1.05], 0.06),
    box([0.62, 0.6, 0], [0.08, 0.45, 1.05], -0.1),
    // engine deck, grille, cab
    cut(
      box([1.4, -0.2, 0], [0.62, 0.32, 0.72]),
      ...[-0.36, -0.18, 0, 0.18].map((y) => box([2.05, y - 0.12, 0], [0.12, 0.04, 0.5]))
    ),
    cut(
      box([1.25, 0.45, 0.42], [0.42, 0.42, 0.36]),
      box([1.25, 0.5, 0.42], [0.33, 0.27, 0.6]),
      box([1.4, 0.5, 0.42], [0.5, 0.27, 0.26])
    ),
    box([2.05, -0.62, 0], [0.12, 0.1, 0.85])
  );
};

const book = () => {
  // height of an open page at distance d from the spine
  const page = (d: number) => 0.42 * Math.sqrt(Math.max(0, Math.min(1, d / 0.45))) * (1 - 0.32 * d * d * 0.28);
  // a page caught mid-turn, drawn as a bent line in the side view
  const leaf = (...points: [number, number][]): Inside =>
    any(...points.slice(1).map(([x, y], i) => beam(points[i][0], points[i][1], x, y, 0.05, 0, 1.32)));
  return any(
    // cover
    box([0, -0.14, 0], [2.15, 0.06, 1.48]),
    // page blocks
    (x, y, z) => Math.abs(x) < 1.98 && Math.abs(z) < 1.32 && y > -0.08 && y < page(Math.abs(x)),
    leaf([0, 0.1], [0.06, 0.6], [0.24, 1.05], [0.56, 1.42], [0.98, 1.66]),
    leaf([0, 0.1], [-0.2, 0.62], [-0.62, 0.98], [-1.15, 1.12], [-1.68, 1.06])
  );
};

const field = (): Shape => {
  const cols = 116;
  const rows = 74;
  const gap = 0.19;
  const positions = new Float32Array(cols * rows * 3);
  const normals = new Float32Array(cols * rows * 3);
  for (let i = 0, n = 0; i < cols; i++)
    for (let j = 0; j < rows; j++, n += 3) {
      positions[n] = (i - cols / 2) * gap;
      positions[n + 2] = (j - rows / 2) * gap;
      normals[n + 1] = 1;
    }
  return { positions, normals, count: cols * rows };
};

export function buildShape(name: ShapeName, coarse: boolean): Shape {
  const cell = coarse ? CELL * 1.5 : CELL;
  switch (name) {
    case "cube": {
      // Push outward from the centre, so faces stay joined along the edges.
      const cube = sample(box([0, 0, 0], [1.36, 1.36, 1.36]), [1.45, 1.45, 1.45], cell);
      return { ...cube, normals: cube.positions.map((v) => v / 1.36) };
    }
    case "excavator":
      return sample(excavator(), [3.3, 2, 1.2], cell);
    case "truck":
      return sample(truck(), [2.6, 1.6, 1.2], cell);
    case "book":
      return sample(book(), [2.3, 2.4, 1.6], cell);
    case "field":
      return field();
  }
}
