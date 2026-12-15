import * as THREE from 'three';
import {
  CraterSpec,
  evaluateCraters,
  fbm3,
  generateCraters,
  noise3,
  ridged3,
} from './noise';

export interface PlanetaryTextureSet {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  cloudMap?: THREE.CanvasTexture;
  nightMap?: THREE.CanvasTexture;
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n | 0;
}

function mixRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    c1[0] + (c2[0] - c1[0]) * k,
    c1[1] + (c2[1] - c1[1]) * k,
    c1[2] + (c2[2] - c1[2]) * k,
  ];
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createCanvasTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function buildPlanetTextures(
  id: string,
  anisotropy = 4
): PlanetaryTextureSet {
  const w = 512;
  const h = 256;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const colorCtx = colorCanvas.getContext('2d')!;
  const colorImg = colorCtx.createImageData(w, h);
  const cData = colorImg.data;

  const needBump = ['mercury', 'earth', 'mars', 'ceres', 'pluto'].includes(id);
  const bumpCanvas = needBump ? document.createElement('canvas') : null;
  if (bumpCanvas) {
    bumpCanvas.width = w;
    bumpCanvas.height = h;
  }
  const bumpCtx = bumpCanvas ? bumpCanvas.getContext('2d')! : null;
  const bumpImg = bumpCtx ? bumpCtx.createImageData(w, h) : null;
  const bData = bumpImg ? bumpImg.data : null;

  const isEarth = id === 'earth';
  const roughCanvas = isEarth ? document.createElement('canvas') : null;
  if (roughCanvas) {
    roughCanvas.width = w;
    roughCanvas.height = h;
  }
  const roughCtx = roughCanvas ? roughCanvas.getContext('2d')! : null;
  const roughImg = roughCtx ? roughCtx.createImageData(w, h) : null;
  const rData = roughImg ? roughImg.data : null;

  const nightCanvas = isEarth ? document.createElement('canvas') : null;
  if (nightCanvas) {
    nightCanvas.width = w;
    nightCanvas.height = h;
  }
  const nightCtx = nightCanvas ? nightCanvas.getContext('2d')! : null;
  const nightImg = nightCtx ? nightCtx.createImageData(w, h) : null;
  const nData = nightImg ? nightImg.data : null;

  const craters: CraterSpec[] =
    id === 'mercury'
      ? generateCraters(85, 101, 0.04, 0.24)
      : id === 'mars'
        ? generateCraters(45, 202, 0.03, 0.16)
        : id === 'ceres'
          ? generateCraters(60, 303, 0.04, 0.2)
          : id === 'pluto'
            ? generateCraters(25, 404, 0.04, 0.14)
            : [];

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (0.5 - v) * Math.PI; // +pi/2 at north pole, -pi/2 at south pole
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const u = px / w;
      const lon = u * Math.PI * 2 - Math.PI;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const idx = (py * w + px) * 4;
      let rgb: [number, number, number] = [180, 180, 180];
      let bumpVal = 128;

      if (id === 'mercury') {
        const base = fbm3(nx * 3.5, ny * 3.5, nz * 3.5, 4, 11);
        const cr = evaluateCraters(nx, ny, nz, craters);
        const shade = Math.max(0.25, Math.min(1.0, 0.52 + base * 0.35 + cr.height * 0.42 + cr.ray * 0.48));
        rgb = [172 * shade, 166 * shade, 158 * shade];
        bumpVal = clampByte(128 + cr.height * 160 + (base - 0.5) * 45);
      } else if (id === 'venus') {
        const swirl = fbm3(nx * 2.5, ny * 5.2, nz * 2.5, 4, 22);
        const band = Math.sin(lat * 7.0 + swirl * 4.2) * 0.5 + 0.5;
        const fine = fbm3(nx * 6.0 + swirl, ny * 8.0, nz * 6.0, 3, 27);
        const c1 = mixRgb([204, 156, 86], [240, 208, 138], band * 0.65 + fine * 0.35);
        rgb = mixRgb(c1, [248, 232, 188], smoothstep(0.65, 0.98, Math.abs(sinLat)));
      } else if (id === 'earth') {
        const cont = fbm3(nx * 2.1, ny * 2.1, nz * 2.1, 5, 33);
        const detail = ridged3(nx * 6.5, ny * 6.5, nz * 6.5, 4, 39);
        const moisture = fbm3(nx * 3.4 + 4.0, ny * 3.4, nz * 3.4, 3, 45);
        const seaLevel = 0.515;
        const polarIce = smoothstep(0.76, 0.89, Math.abs(sinLat) + (cont - 0.5) * 0.14);

        if (polarIce > 0.5) {
          rgb = mixRgb([216, 228, 240], [246, 250, 255], polarIce);
          bumpVal = 136;
          if (rData) {
            rData[idx] = rData[idx + 1] = rData[idx + 2] = 175;
            rData[idx + 3] = 255;
          }
        } else if (cont < seaLevel) {
          // Ocean bathymetry
          const shelf = smoothstep(seaLevel - 0.08, seaLevel, cont);
          rgb = mixRgb([11, 34, 78], [28, 96, 158], shelf);
          bumpVal = 112;
          if (rData) {
            rData[idx] = rData[idx + 1] = rData[idx + 2] = 44; // Shiny ocean specular glint
            rData[idx + 3] = 255;
          }
        } else {
          // Land biomes: lush forest, savanna/desert, alpine peaks
          const elev = smoothstep(seaLevel, 0.78, cont);
          const arid = smoothstep(0.45, 0.72, moisture) * (1 - Math.abs(sinLat) * 0.9);
          const forest = mixRgb([34, 88, 42], [68, 118, 52], detail);
          const desert = mixRgb([178, 148, 96], [202, 174, 122], detail);
          let land = mixRgb(forest, desert, arid);
          if (elev > 0.55) {
            land = mixRgb(land, [132, 126, 118], smoothstep(0.55, 0.82, elev));
          }
          if (elev > 0.82) {
            land = mixRgb(land, [238, 242, 248], smoothstep(0.82, 0.96, elev));
          }
          rgb = land;
          bumpVal = clampByte(132 + elev * 95 + detail * 28);
          if (rData) {
            rData[idx] = rData[idx + 1] = rData[idx + 2] = 218;
            rData[idx + 3] = 255;
          }
          // Subtle warm coastal/continental night city lights
          if (nData && elev < 0.45 && Math.abs(sinLat) < 0.72) {
            const cityNoise = noise3(nx * 24, ny * 24, nz * 24, 91);
            const cluster = fbm3(nx * 7, ny * 7, nz * 7, 2, 95);
            if (cityNoise > 0.74 && cluster > 0.5) {
              const glow = (cityNoise - 0.74) * 3.8;
              nData[idx] = clampByte(255 * glow);
              nData[idx + 1] = clampByte(195 * glow);
              nData[idx + 2] = clampByte(105 * glow);
              nData[idx + 3] = 255;
            }
          }
        }
        if (nData && nData[idx + 3] === 0) {
          nData[idx] = nData[idx + 1] = nData[idx + 2] = 0;
          nData[idx + 3] = 255;
        }
      } else if (id === 'mars') {
        const terrain = fbm3(nx * 2.8, ny * 2.8, nz * 2.8, 5, 55);
        const ridge = ridged3(nx * 5.2, ny * 5.2, nz * 5.2, 3, 59);
        const cr = evaluateCraters(nx, ny, nz, craters);
        // Dark basaltic maria regions
        const basalt = smoothstep(0.42, 0.62, terrain);
        const dusty = mixRgb([124, 52, 34], [210, 102, 62], basalt);
        rgb = mixRgb(dusty, [224, 138, 88], ridge * 0.35);
        // Polar CO2 ice caps
        const cap = smoothstep(0.84, 0.93, Math.abs(sinLat) + (terrain - 0.5) * 0.08);
        rgb = mixRgb(rgb, [242, 238, 232], cap);
        bumpVal = clampByte(128 + cr.height * 120 + (ridge - 0.5) * 65);
      } else if (id === 'ceres') {
        const rock = fbm3(nx * 3.8, ny * 3.8, nz * 3.8, 4, 66);
        const cr = evaluateCraters(nx, ny, nz, craters);
        const shade = Math.max(0.25, Math.min(1.0, 0.45 + rock * 0.35 + cr.height * 0.4));
        rgb = [148 * shade, 145 * shade, 140 * shade];
        // Bright Occator salt faculae near equator
        const occatorDist = Math.hypot(nx - 0.96, ny - 0.18, nz - 0.19);
        if (occatorDist < 0.07) {
          rgb = mixRgb(rgb, [245, 248, 255], 1 - occatorDist / 0.07);
        }
        bumpVal = clampByte(128 + cr.height * 150 + (rock - 0.5) * 40);
      } else if (id === 'jupiter') {
        const turb = fbm3(nx * 3.8, ny * 11.0, nz * 3.8, 4, 71);
        const eddies = fbm3(nx * 8.0 + turb * 2.2, ny * 16.0, nz * 8.0, 3, 77);
        const latWarp = lat + (turb - 0.5) * 0.18 + (eddies - 0.5) * 0.06;
        const band = Math.sin(latWarp * 16.0) * 0.5 + 0.5;
        const subBand = Math.cos(latWarp * 31.0 + eddies * 1.4) * 0.5 + 0.5;

        const cream: [number, number, number] = [235, 218, 192];
        const ochre: [number, number, number] = [202, 138, 86];
        const umber: [number, number, number] = [144, 86, 54];
        let col = mixRgb(ochre, cream, band);
        col = mixRgb(col, umber, smoothstep(0.6, 0.95, subBand) * 0.55);

        // Polar dusky blue-slate haze
        col = mixRgb(col, [118, 114, 122], smoothstep(0.68, 0.96, Math.abs(sinLat)));

        // Great Red Spot at lat ~ -22 deg
        const dLon = Math.atan2(Math.sin(lon - 0.8), Math.cos(lon - 0.8));
        const dLat = lat + 0.38;
        const grsDist = Math.sqrt((dLon / 0.24) ** 2 + (dLat / 0.13) ** 2);
        if (grsDist < 1.1) {
          const swirlRing = Math.sin(grsDist * 7.5 + eddies * 3.0) * 0.5 + 0.5;
          const grsColor = mixRgb([196, 72, 46], [228, 122, 82], swirlRing);
          col = mixRgb(col, grsColor, smoothstep(1.1, 0.35, grsDist));
        }
        rgb = col;
      } else if (id === 'saturn') {
        const turb = fbm3(nx * 2.5, ny * 9.0, nz * 2.5, 3, 81);
        const latWarp = lat + (turb - 0.5) * 0.07;
        const band = Math.sin(latWarp * 18.0) * 0.5 + 0.5;
        const soft = Math.cos(latWarp * 9.0) * 0.5 + 0.5;
        let col = mixRgb([196, 170, 120], [238, 220, 172], band * 0.65 + soft * 0.35);
        // Subtle olive-slate polar hexagon cap
        col = mixRgb(col, [142, 148, 136], smoothstep(0.76, 0.97, Math.abs(sinLat)));
        rgb = col;
      } else if (id === 'uranus') {
        const subtle = fbm3(nx * 2.2, ny * 6.0, nz * 2.2, 3, 88);
        const band = Math.sin(lat * 8.0 + subtle * 0.5) * 0.5 + 0.5;
        let col = mixRgb([112, 206, 224], [156, 232, 242], band * 0.45 + 0.3);
        col = mixRgb(col, [186, 244, 250], smoothstep(0.65, 0.98, sinLat) * 0.45);
        rgb = col;
      } else if (id === 'neptune') {
        const turb = fbm3(nx * 3.4, ny * 8.0, nz * 3.4, 4, 93);
        const band = Math.sin(lat * 11.0 + turb * 1.6) * 0.5 + 0.5;
        let col = mixRgb([28, 66, 168], [62, 122, 234], band * 0.7 + turb * 0.3);
        // High-altitude bright white methane cirrus streaks
        const cirrus = ridged3(nx * 6.0, ny * 16.0, nz * 6.0, 3, 99);
        if (cirrus > 0.76) {
          col = mixRgb(col, [214, 232, 255], (cirrus - 0.76) * 3.5);
        }
        // Great Dark Spot
        const dLon = Math.atan2(Math.sin(lon + 1.1), Math.cos(lon + 1.1));
        const dLat = lat + 0.34;
        const gds = Math.sqrt((dLon / 0.22) ** 2 + (dLat / 0.12) ** 2);
        if (gds < 1.0) {
          col = mixRgb(col, [18, 36, 108], smoothstep(1.0, 0.2, gds) * 0.85);
        }
        rgb = col;
      } else if (id === 'pluto') {
        const ice = fbm3(nx * 3.2, ny * 3.2, nz * 3.2, 4, 107);
        const cr = evaluateCraters(nx, ny, nz, craters);
        // Warm tan ice plains + dark reddish Cthulhu Macula equatorial tholins
        const tholin = smoothstep(0.38, 0.64, ice) * (1 - Math.abs(sinLat) * 0.75);
        let col = mixRgb([212, 194, 174], [116, 62, 48], tholin * 0.85);
        // Bright heart-shaped Tombaugh Regio / Sputnik Planitia
        const dLon = Math.atan2(Math.sin(lon - 0.3), Math.cos(lon - 0.3));
        const dLat = lat - 0.12;
        const heartLobe1 = Math.hypot((dLon + 0.18) / 0.26, (dLat - 0.05) / 0.28);
        const heartLobe2 = Math.hypot((dLon - 0.18) / 0.24, (dLat + 0.02) / 0.26);
        const heart = Math.min(heartLobe1, heartLobe2);
        if (heart < 1.0) {
          col = mixRgb(col, [242, 236, 226], smoothstep(1.0, 0.35, heart));
        }
        const crShade = 1 + cr.height * 0.25;
        rgb = [col[0] * crShade, col[1] * crShade, col[2] * crShade];
        bumpVal = clampByte(128 + cr.height * 120 + (ice - 0.5) * 40);
      }

      cData[idx] = clampByte(rgb[0]);
      cData[idx + 1] = clampByte(rgb[1]);
      cData[idx + 2] = clampByte(rgb[2]);
      cData[idx + 3] = 255;

      if (bData) {
        bData[idx] = bData[idx + 1] = bData[idx + 2] = bumpVal;
        bData[idx + 3] = 255;
      }
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  const map = createCanvasTexture(colorCanvas, true, anisotropy);

  let bumpMap: THREE.CanvasTexture | undefined;
  if (bumpCanvas && bumpCtx && bumpImg) {
    bumpCtx.putImageData(bumpImg, 0, 0);
    bumpMap = createCanvasTexture(bumpCanvas, false, anisotropy);
  }

  let roughnessMap: THREE.CanvasTexture | undefined;
  if (roughCanvas && roughCtx && roughImg) {
    roughCtx.putImageData(roughImg, 0, 0);
    roughnessMap = createCanvasTexture(roughCanvas, false, anisotropy);
  }

  let nightMap: THREE.CanvasTexture | undefined;
  if (nightCanvas && nightCtx && nightImg) {
    nightCtx.putImageData(nightImg, 0, 0);
    nightMap = createCanvasTexture(nightCanvas, true, anisotropy);
  }

  // Earth cloud cover texture
  let cloudMap: THREE.CanvasTexture | undefined;
  if (isEarth) {
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = w;
    cloudCanvas.height = h;
    const cloudCtx = cloudCanvas.getContext('2d')!;
    const cloudImg = cloudCtx.createImageData(w, h);
    const clData = cloudImg.data;
    for (let py = 0; py < h; py++) {
      const lat = (0.5 - py / (h - 1)) * Math.PI;
      const cosLat = Math.cos(lat);
      const sinLat = Math.sin(lat);
      for (let px = 0; px < w; px++) {
        const lon = (px / w) * Math.PI * 2 - Math.PI;
        const nx = cosLat * Math.cos(lon);
        const ny = sinLat;
        const nz = cosLat * Math.sin(lon);
        const warp = fbm3(nx * 2.6, ny * 2.6, nz * 2.6, 3, 141);
        const cl = fbm3(nx * 4.5 + warp * 1.4, ny * 5.2, nz * 4.5 - warp, 4, 149);
        const alpha = smoothstep(0.5, 0.78, cl);
        const idx = (py * w + px) * 4;
        clData[idx] = 248;
        clData[idx + 1] = 251;
        clData[idx + 2] = 255;
        clData[idx + 3] = clampByte(alpha * 220);
      }
    }
    cloudCtx.putImageData(cloudImg, 0, 0);
    cloudMap = createCanvasTexture(cloudCanvas, true, anisotropy);
  }

  return { map, bumpMap, roughnessMap, cloudMap, nightMap };
}

export function buildMoonTextures(
  kind: string,
  anisotropy = 4
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 256;
  const h = 128;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const colorCtx = colorCanvas.getContext('2d')!;
  const colorImg = colorCtx.createImageData(w, h);
  const cData = colorImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(w, h);
  const bData = bumpImg.data;

  const craters = generateCraters(
    kind === 'europa' || kind === 'titan' ? 8 : 48,
    kind.charCodeAt(0) * 19 + kind.length * 37,
    0.05,
    0.25
  );

  for (let py = 0; py < h; py++) {
    const lat = (0.5 - py / (h - 1)) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2 - Math.PI;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);
      const idx = (py * w + px) * 4;

      const base = fbm3(nx * 3.4, ny * 3.4, nz * 3.4, 4, 211);
      const cr = evaluateCraters(nx, ny, nz, craters);
      let rgb: [number, number, number] = [180, 180, 180];
      let bumpVal = clampByte(128 + cr.height * 140 + (base - 0.5) * 40);

      if (kind === 'luna') {
        const maria = smoothstep(0.46, 0.56, base);
        const tone = 0.34 + maria * 0.42 + cr.height * 0.25 + cr.ray * 0.35;
        rgb = [214 * tone, 214 * tone, 218 * tone];
      } else if (kind === 'io') {
        const sulf = fbm3(nx * 4.5, ny * 4.5, nz * 4.5, 4, 233);
        const lava = smoothstep(0.68, 0.85, ridged3(nx * 5, ny * 5, nz * 5, 3, 241));
        let col = mixRgb([224, 188, 52], [238, 128, 38], sulf);
        col = mixRgb(col, [58, 34, 24], lava * 0.85);
        rgb = col;
      } else if (kind === 'europa') {
        const lineae = ridged3(nx * 7.5, ny * 7.5, nz * 7.5, 3, 257);
        const crack = smoothstep(0.66, 0.9, lineae);
        rgb = mixRgb([232, 235, 238], [156, 108, 86], crack * 0.78);
        bumpVal = clampByte(128 - crack * 55);
      } else if (kind === 'titan') {
        const haze = fbm3(nx * 2.5, ny * 5.0, nz * 2.5, 3, 271);
        rgb = mixRgb([204, 138, 42], [238, 178, 78], haze);
        bumpVal = 128;
      } else if (kind === 'enceladus') {
        const stripe = ridged3(nx * 8.0, ny * 8.0, nz * 8.0, 2, 281);
        const southStripe = stripe * smoothstep(-0.35, -0.85, sinLat);
        rgb = mixRgb([240, 246, 255], [142, 198, 244], smoothstep(0.55, 0.92, southStripe));
      } else if (kind === 'triton') {
        const cantaloupe = ridged3(nx * 6.5, ny * 6.5, nz * 6.5, 3, 293);
        rgb = mixRgb([214, 188, 182], [238, 224, 218], cantaloupe * 0.65 + base * 0.35);
      } else if (kind === 'charon') {
        const polarRed = smoothstep(0.62, 0.92, sinLat);
        const shade = 0.42 + base * 0.38 + cr.height * 0.28;
        rgb = mixRgb([165 * shade, 168 * shade, 174 * shade], [132, 74, 58], polarRed * 0.75);
      } else if (kind === 'phobos' || kind === 'deimos') {
        const shade = 0.32 + base * 0.34 + cr.height * 0.35;
        rgb = [148 * shade, 138 * shade, 128 * shade];
      } else {
        // ganymede, callisto, titania, icy
        const shade = 0.4 + base * 0.36 + cr.height * 0.3 + cr.ray * 0.4;
        rgb = [178 * shade, 176 * shade, 172 * shade];
      }

      cData[idx] = clampByte(rgb[0]);
      cData[idx + 1] = clampByte(rgb[1]);
      cData[idx + 2] = clampByte(rgb[2]);
      cData[idx + 3] = 255;

      bData[idx] = bData[idx + 1] = bData[idx + 2] = bumpVal;
      bData[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  return {
    map: createCanvasTexture(colorCanvas, true, anisotropy),
    bumpMap: createCanvasTexture(bumpCanvas, false, anisotropy),
  };
}

export function buildRingTexture(
  style: 'saturn' | 'uranus' | 'jupiter',
  anisotropy = 4
): THREE.CanvasTexture {
  const width = 512;
  const height = 16;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);
  const data = img.data;

  for (let x = 0; x < width; x++) {
    const t = x / (width - 1); // 0 = inner edge, 1 = outer edge
    let r = 220;
    let g = 200;
    let b = 165;
    let a = 0;

    if (style === 'saturn') {
      const fine = Math.sin(t * 140) * 0.08 + Math.sin(t * 320) * 0.05;
      if (t > 0.06 && t < 0.24) {
        // C Ring (translucent crepe)
        r = 168;
        g = 152;
        b = 128;
        a = 0.22 + fine * 0.5;
      } else if (t >= 0.24 && t < 0.58) {
        // B Ring (bright dense icy bands)
        const bVar = Math.sin(t * 60) * 0.1 + fine;
        r = 236 + bVar * 18;
        g = 216 + bVar * 16;
        b = 178 + bVar * 14;
        a = 0.82 + bVar * 0.2;
      } else if (t >= 0.58 && t < 0.64) {
        // Cassini Division (dark gap)
        a = 0.04;
      } else if (t >= 0.64 && t < 0.89) {
        // A Ring with Encke Gap at ~0.82
        if (t > 0.81 && t < 0.828) {
          a = 0.05;
        } else {
          r = 212;
          g = 196;
          b = 166;
          a = 0.58 + fine * 0.6;
        }
      } else if (t >= 0.93 && t <= 0.96) {
        // Narrow F Ring
        r = 228;
        g = 214;
        b = 188;
        a = 0.45;
      }
    } else if (style === 'uranus') {
      // Narrow icy dusty rings (Epsilon brightest near outer edge)
      r = 165;
      g = 215;
      b = 230;
      if (t > 0.84 && t < 0.92) a = 0.42;
      else if (Math.abs(t - 0.55) < 0.025 || Math.abs(t - 0.68) < 0.02) a = 0.25;
      else a = 0.04;
    } else {
      // Jupiter faint dusty gossamer ring
      r = 195;
      g = 158;
      b = 122;
      a = t > 0.2 && t < 0.9 ? Math.sin(((t - 0.2) / 0.7) * Math.PI) * 0.14 : 0;
    }

    const alphaByte = clampByte(a * 255);
    for (let y = 0; y < height; y++) {
      const idx = (y * width + x) * 4;
      data[idx] = clampByte(r);
      data[idx + 1] = clampByte(g);
      data[idx + 2] = clampByte(b);
      data[idx + 3] = alphaByte;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}
