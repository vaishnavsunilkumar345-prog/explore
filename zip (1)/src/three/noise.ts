// Deterministic 3D gradient noise & fractal terrain utilities for seamless spherical planetary maps

function hash3(ix: number, iy: number, iz: number, seed: number): number {
  let n = (ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 1597334677) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967295;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function noise3(x: number, y: number, z: number, seed = 1): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);

  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);

  const c000 = hash3(ix, iy, iz, seed);
  const c100 = hash3(ix + 1, iy, iz, seed);
  const c010 = hash3(ix, iy + 1, iz, seed);
  const c110 = hash3(ix + 1, iy + 1, iz, seed);
  const c001 = hash3(ix, iy, iz + 1, seed);
  const c101 = hash3(ix + 1, iy, iz + 1, seed);
  const c011 = hash3(ix, iy + 1, iz + 1, seed);
  const c111 = hash3(ix + 1, iy + 1, iz + 1, seed);

  const x00 = lerp(c000, c100, fx);
  const x10 = lerp(c010, c110, fx);
  const x01 = lerp(c001, c101, fx);
  const x11 = lerp(c011, c111, fx);

  const y0 = lerp(x00, x10, fy);
  const y1 = lerp(x01, x11, fy);

  return lerp(y0, y1, fz);
}

export function fbm3(
  x: number,
  y: number,
  z: number,
  octaves = 4,
  seed = 1,
  lacunarity = 2.05,
  gain = 0.5
): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * freq, y * freq, z * freq, seed + i * 17);
    norm += amp;
    amp *= gain;
    freq *= lacunarity;
  }
  return sum / norm;
}

export function fbm2D(
  x: number,
  y: number,
  octaves = 4,
  lacunarity = 2.0,
  gain = 0.5,
  seed = 1
): number {
  return fbm3(x, y, 0.37, octaves, seed, lacunarity, gain) * 2 - 1;
}

export function ridged3(
  x: number,
  y: number,
  z: number,
  octaves = 4,
  seed = 1
): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = noise3(x * freq, y * freq, z * freq, seed + i * 31);
    const r = 1 - Math.abs(n * 2 - 1);
    sum += amp * r * r;
    norm += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return sum / norm;
}

export interface CraterSpec {
  x: number;
  y: number;
  z: number;
  r: number;
  depth: number;
  brightRays?: boolean;
}

export function generateCraters(count: number, seed: number, minR = 0.04, maxR = 0.22): CraterSpec[] {
  const craters: CraterSpec[] = [];
  for (let i = 0; i < count; i++) {
    const u = hash3(i, 1, 3, seed);
    const v = hash3(i, 7, 11, seed);
    const w = hash3(i, 13, 19, seed);
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const sinPhi = Math.sin(phi);
    const r = minR + Math.pow(w, 2.2) * (maxR - minR);
    craters.push({
      x: sinPhi * Math.cos(theta),
      y: Math.cos(phi),
      z: sinPhi * Math.sin(theta),
      r,
      depth: 0.4 + hash3(i, 23, 29, seed) * 0.6,
      brightRays: w > 0.88,
    });
  }
  return craters;
}

export function evaluateCraters(
  nx: number,
  ny: number,
  nz: number,
  craters: CraterSpec[]
): { height: number; ray: number } {
  let h = 0;
  let ray = 0;
  for (let i = 0; i < craters.length; i++) {
    const c = craters[i];
    const dx = nx - c.x;
    const dy = ny - c.y;
    const dz = nz - c.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    const maxD = c.r * 2.2;
    if (d2 > maxD * maxD) continue;
    const d = Math.sqrt(d2) / c.r;
    if (d < 1.0) {
      // Bowl depression
      h -= (1 - d * d) * 0.65 * c.depth;
    } else if (d < 1.32) {
      // Raised crater rim
      const t = (d - 1.0) / 0.32;
      h += Math.sin(t * Math.PI) * 0.28 * c.depth;
    }
    if (c.brightRays && d >= 0.85 && d < 2.2) {
      const fade = 1 - (d - 0.85) / 1.35;
      ray = Math.max(ray, fade * 0.45);
    }
  }
  return { height: h, ray };
}
