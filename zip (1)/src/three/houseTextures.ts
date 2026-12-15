import * as THREE from 'three';
import { fbm2D } from './noise';

export interface HouseMaterialLibrary {
  sunWeatheredLarch: THREE.MeshStandardMaterial;
  charredTimberFrame: THREE.MeshStandardMaterial;
  slateShingles: THREE.MeshStandardMaterial;
  alpineStoneChimney: THREE.MeshStandardMaterial;
  alpineMeadowGrass: THREE.MeshStandardMaterial;
  alpineDirtPath: THREE.MeshStandardMaterial;
  snowCapMountain: THREE.MeshStandardMaterial;
  snowBlockIce: THREE.MeshPhysicalMaterial;
  clearIceWindow: THREE.MeshPhysicalMaterial;
  galicianGranite: THREE.MeshStandardMaterial;
  ryeStrawThatch: THREE.MeshStandardMaterial;
  whitewashLime: THREE.MeshStandardMaterial;
  trulliStoneRoof: THREE.MeshStandardMaterial;
  cobbleCourtyard: THREE.MeshStandardMaterial;
  palafitoBlue: THREE.MeshStandardMaterial;
  palafitoYellow: THREE.MeshStandardMaterial;
  palafitoTimberPier: THREE.MeshStandardMaterial;
  corrugatedRoofMetal: THREE.MeshStandardMaterial;
  zuluWovenThatch: THREE.MeshStandardMaterial;
  savannaGround: THREE.MeshStandardMaterial;
  yurtWoolFelt: THREE.MeshStandardMaterial;
  yurtVermilionWood: THREE.MeshStandardMaterial;
  steppePrairieGrass: THREE.MeshStandardMaterial;
  charredCedar: THREE.MeshStandardMaterial;
  shikkuiPlaster: THREE.MeshStandardMaterial;
  kayaThatchRoof: THREE.MeshStandardMaterial;
  shojiPaperWarm: THREE.MeshStandardMaterial;
  torajaCarvedWood: THREE.MeshStandardMaterial;
  torajaBambooRoof: THREE.MeshStandardMaterial;
  paintedTipiCanvas: THREE.MeshStandardMaterial;
  lodgepolePineWood: THREE.MeshStandardMaterial;
  foliageCanopy: THREE.MeshStandardMaterial;
  barkWood: THREE.MeshStandardMaterial;
  windowGlass: THREE.MeshPhysicalMaterial;
  wroughtIron: THREE.MeshStandardMaterial;
  mistSpriteTex: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function finColor(
  c: HTMLCanvasElement,
  rx: number,
  ry: number,
  aniso: number
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

function finData(
  c: HTMLCanvasElement,
  rx: number,
  ry: number,
  aniso: number
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

/**
 * Generates seamless Sobel Tangent-Space NormalMap + RoughnessMap directly from a scalar height buffer.
 */
function buildNormalAndRoughnessCanvases(
  heightBuf: Float32Array,
  roughBuf: Float32Array,
  size: number,
  strength: number
): { normalCanvas: HTMLCanvasElement; roughCanvas: HTMLCanvasElement } {
  const [nc, nCtx] = makeCanvas(size, size);
  const [rc, rCtx] = makeCanvas(size, size);
  const nImg = nCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const sampleH = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heightBuf[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;

      let nx = -dX;
      let ny = dY; // OpenGL +Y up
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      nImg.data[idx] = clampByte((nx * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = clampByte((ny * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = clampByte((nz * 0.5 + 0.5) * 255);
      nImg.data[idx + 3] = 255;

      const rv = clampByte(roughBuf[y * size + x] * 255);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  return { normalCanvas: nc, roughCanvas: rc };
}

interface PBRTextureSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

/** Sun-darkened Alpine larch planks, weathered shingles, or charred Japanese cedar */
function createHorizontalWoodPBR(
  rgbA: [number, number, number],
  rgbB: [number, number, number],
  plankRows: number,
  seed: number,
  aniso: number,
  rx: number,
  ry: number,
  baseRough = 0.84,
  scallopShingles = false,
  corrugatedMetal = false
): PBRTextureSet {
  const size = 512;
  const [cc, cCtx] = makeCanvas(size, size);
  const cImg = cCtx.createImageData(size, size);
  const hBuf = new Float32Array(size * size);
  const rBuf = new Float32Array(size * size);
  const rowH = size / plankRows;

  for (let y = 0; y < size; y++) {
    const rIdx = Math.floor(y / rowH);
    const ly = (y - rIdx * rowH) / rowH;
    const plankShift = ((rIdx * 7919) ^ seed) & 255;

    for (let x = 0; x < size; x++) {
      const pIdx = y * size + x;
      const idx = pIdx * 4;

      if (corrugatedMetal) {
        const wave = Math.sin((x / size) * Math.PI * 2 * 28);
        const rustPatch = fbm2D(x * 0.035, y * 0.035, 3, 2, 0.5, seed + 5);
        const isRust = rustPatch > 0.28;
        const seam = ly < 0.05;
        let r = 132 + wave * 22 + rustPatch * 16;
        let g = 140 + wave * 22 + rustPatch * 14;
        let b = 148 + wave * 21 + rustPatch * 12;
        if (isRust) {
          const rt = clampByte((rustPatch - 0.28) * 320) / 255;
          r = THREE.MathUtils.lerp(r, 128, rt * 0.72);
          g = THREE.MathUtils.lerp(g, 68, rt * 0.72);
          b = THREE.MathUtils.lerp(b, 42, rt * 0.72);
        }
        if (seam) {
          r *= 0.65;
          g *= 0.65;
          b *= 0.65;
        }
        cImg.data[idx] = clampByte(r);
        cImg.data[idx + 1] = clampByte(g);
        cImg.data[idx + 2] = clampByte(b);
        cImg.data[idx + 3] = 255;
        hBuf[pIdx] = seam ? 0.1 : 0.5 + wave * 0.42;
        rBuf[pIdx] = isRust ? 0.88 : 0.36 + (1 - wave) * 0.14;
        continue;
      }

      const grain = fbm2D((x + plankShift) * 0.032, y * 0.26, 4, 2, 0.52, seed);
      const fine = fbm2D(x * 0.14, y * 0.85, 2, 2, 0.5, seed + 13);
      const t = THREE.MathUtils.clamp(0.5 + 0.45 * grain + 0.15 * fine, 0, 1);
      const tone = ((plankShift % 36) - 18) * 0.75;

      let seam = ly < 0.06 || ly > 0.96;
      let scallopVal = 1;
      if (scallopShingles) {
        const colW = size / 14;
        const sx = (x + (rIdx % 2) * (colW * 0.5)) % size;
        const lx = (sx % colW) / colW;
        const notch = Math.sin(lx * Math.PI);
        seam = ly < 0.07 || lx < 0.04 || lx > 0.96;
        scallopVal = 0.75 + 0.25 * notch;
      }

      let r = THREE.MathUtils.lerp(rgbA[0], rgbB[0], t) + tone;
      let g = THREE.MathUtils.lerp(rgbA[1], rgbB[1], t) + tone * 0.85;
      let b = THREE.MathUtils.lerp(rgbA[2], rgbB[2], t) + tone * 0.72;

      // Sun-bleaching & subtle resin/crack darkening
      if (fine < -0.42) {
        r *= 0.72;
        g *= 0.72;
        b *= 0.72;
      }

      let h = (0.55 + grain * 0.22 + fine * 0.1 + ly * 0.12) * scallopVal;
      let rough = baseRough - t * 0.1;

      if (seam) {
        r *= 0.52;
        g *= 0.5;
        b *= 0.48;
        h = 0.08;
        rough = 0.96;
      }

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;
      hBuf[pIdx] = h;
      rBuf[pIdx] = THREE.MathUtils.clamp(rough, 0.2, 0.98);
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  const { normalCanvas, roughCanvas } = buildNormalAndRoughnessCanvases(
    hBuf,
    rBuf,
    size,
    corrugatedMetal ? 3.5 : 4.2
  );
  return {
    map: finColor(cc, rx, ry, aniso),
    normalMap: finData(normalCanvas, rx, ry, aniso),
    roughnessMap: finData(roughCanvas, rx, ry, aniso),
  };
}

/** Realistic Masonry, Split Valais Slate, Galician Granite & Trulli Chiancarelle Slabs */
function createStoneMasonryPBR(
  baseRgb: [number, number, number],
  rows: number,
  cols: number,
  seed: number,
  aniso: number,
  rx: number,
  ry: number,
  options: {
    baseRough?: number;
    mossy?: boolean;
    chalkSymbols?: boolean;
    iceJoints?: boolean;
    irregJitter?: number;
  } = {}
): PBRTextureSet {
  const size = 512;
  const [cc, cCtx] = makeCanvas(size, size);
  const cImg = cCtx.createImageData(size, size);
  const hBuf = new Float32Array(size * size);
  const rBuf = new Float32Array(size * size);
  const rowH = size / rows;
  const colW = size / cols;
  const jitterAmt = options.irregJitter ?? 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const pIdx = y * size + x;
      const idx = pIdx * 4;

      const warpY = y + fbm2D(x * 0.035, y * 0.035, 2, 2, 0.5, seed) * rowH * jitterAmt;
      const rIdx = Math.floor(warpY / rowH);
      const ly = ((warpY % rowH) + rowH) % rowH / rowH;

      const xShift = (rIdx % 2) * (colW * 0.5) + ((rIdx * 37) % 19);
      const warpX = x + xShift + fbm2D(x * 0.03, y * 0.04, 2, 2, 0.5, seed + 7) * colW * jitterAmt;
      const cIdx = Math.floor(warpX / colW);
      const lx = ((warpX % colW) + colW) % colW / colW;

      const hash = ((rIdx * 73856093) ^ (cIdx * 19349663) ^ seed) & 255;
      const blockTone = ((hash / 255) - 0.5) * 42;
      const micro = fbm2D(x * 0.075, y * 0.075, 3, 2, 0.55, seed + 19);
      const grain = fbm2D(x * 0.22, y * 0.22, 2, 2, 0.5, seed + 41);

      const isGap = ly < 0.075 || lx < 0.055;
      const bevel = Math.min(ly / 0.18, (1 - ly) / 0.14, lx / 0.14, (1 - lx) / 0.14, 1);

      let r = baseRgb[0] + blockTone + micro * 24 + grain * 10 - (1 - ly) * 14;
      let g = baseRgb[1] + blockTone * 0.96 + micro * 22 + grain * 10 - (1 - ly) * 14;
      let b = baseRgb[2] + blockTone * 0.92 + micro * 20 + grain * 10 - (1 - ly) * 12;

      let h = isGap ? 0.06 : 0.45 + bevel * 0.35 + micro * 0.18 + ly * 0.14;
      let rough = (options.baseRough ?? 0.85) - (hash & 15) * 0.008 + micro * 0.08;

      if (options.mossy && !isGap && micro > 0.15 && (hash & 3) === 0) {
        const mt = THREE.MathUtils.clamp((micro - 0.15) * 2.2, 0, 0.65);
        r = THREE.MathUtils.lerp(r, 82, mt);
        g = THREE.MathUtils.lerp(g, 108, mt);
        b = THREE.MathUtils.lerp(b, 64, mt);
        rough = 0.95;
      }

      if (options.iceJoints) {
        if (isGap) {
          r = 148;
          g = 196;
          b = 228;
          rough = 0.22;
        } else {
          r += 8;
          g += 10;
          b += 14;
        }
      } else if (isGap) {
        r -= 44;
        g -= 42;
        b -= 38;
        rough = 0.97;
      }

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;
      hBuf[pIdx] = h;
      rBuf[pIdx] = THREE.MathUtils.clamp(rough, 0.15, 0.98);
    }
  }

  cCtx.putImageData(cImg, 0, 0);

  if (options.chalkSymbols) {
    cCtx.strokeStyle = 'rgba(246, 244, 238, 0.92)';
    cCtx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const cx = (i + 0.5) * (size / 4);
      const cy = size * 0.45;
      cCtx.beginPath();
      cCtx.arc(cx, cy, 18, 0, Math.PI * 2);
      cCtx.stroke();
      cCtx.beginPath();
      cCtx.moveTo(cx, cy - 26);
      cCtx.lineTo(cx, cy + 26);
      cCtx.moveTo(cx - 22, cy);
      cCtx.lineTo(cx + 22, cy);
      cCtx.stroke();
    }
  }

  const { normalCanvas, roughCanvas } = buildNormalAndRoughnessCanvases(hBuf, rBuf, size, 4.8);
  return {
    map: finColor(cc, rx, ry, aniso),
    normalMap: finData(normalCanvas, rx, ry, aniso),
    roughnessMap: finData(roughCanvas, rx, ry, aniso),
  };
}

/** Multi-strand Braided & Bundled Thatch PBR (Rye, Kaya Miscanthus, Zulu Reed, Toraja Bamboo) */
function createThatchPBR(
  darkRgb: [number, number, number],
  lightRgb: [number, number, number],
  seed: number,
  aniso: number,
  layeredTiers: boolean,
  rx: number,
  ry: number
): PBRTextureSet {
  const size = 512;
  const [cc, cCtx] = makeCanvas(size, size);
  const cImg = cCtx.createImageData(size, size);
  const hBuf = new Float32Array(size * size);
  const rBuf = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const tierFrac = layeredTiers ? (y % 44) / 44 : 0;
    const isBind = layeredTiers && y % 44 < 4;

    for (let x = 0; x < size; x++) {
      const pIdx = y * size + x;
      const idx = pIdx * 4;
      const straw = fbm2D(x * 0.22, y * 0.032, 3, 2, 0.55, seed);
      const strand = Math.sin(x * 0.95 + straw * 4.5) * 0.5 + 0.5;
      const cluster = fbm2D(x * 0.045, y * 0.045, 2, 2, 0.5, seed + 23);
      const t = THREE.MathUtils.clamp(0.45 + straw * 0.35 + strand * 0.25, 0, 1);

      let r = THREE.MathUtils.lerp(darkRgb[0], lightRgb[0], t) + cluster * 18 - tierFrac * 22;
      let g = THREE.MathUtils.lerp(darkRgb[1], lightRgb[1], t) + cluster * 15 - tierFrac * 20;
      let b = THREE.MathUtils.lerp(darkRgb[2], lightRgb[2], t) + cluster * 11 - tierFrac * 14;

      let h = 0.4 + strand * 0.36 + straw * 0.2 + (1 - tierFrac) * 0.14;
      let rough = 0.92 - strand * 0.08;

      if (isBind) {
        r *= 0.65;
        g *= 0.63;
        b *= 0.58;
        h = 0.85;
        rough = 0.97;
      }

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;
      hBuf[pIdx] = h;
      rBuf[pIdx] = rough;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  const { normalCanvas, roughCanvas } = buildNormalAndRoughnessCanvases(hBuf, rBuf, size, 5.2);
  return {
    map: finColor(cc, rx, ry, aniso),
    normalMap: finData(normalCanvas, rx, ry, aniso),
    roughnessMap: finData(roughCanvas, rx, ry, aniso),
  };
}

/** Organic Ground Terrain, Lime Plaster & Pressed Wool Felt PBR */
function createOrganicTerrainPBR(
  darkRgb: [number, number, number],
  lightRgb: [number, number, number],
  seed: number,
  aniso: number,
  repeat: number,
  baseRough = 0.93,
  normalStr = 3.2
): PBRTextureSet {
  const size = 256;
  const [cc, cCtx] = makeCanvas(size, size);
  const cImg = cCtx.createImageData(size, size);
  const hBuf = new Float32Array(size * size);
  const rBuf = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const pIdx = y * size + x;
      const idx = pIdx * 4;
      const patch = 0.5 + 0.5 * fbm2D((x / size) * 6, (y / size) * 6, 4, 2, 0.52, seed);
      const blade = (((x * 1664525 + y * 1013904223 + seed) & 63) - 31) * 0.7;

      cImg.data[idx] = clampByte(THREE.MathUtils.lerp(darkRgb[0], lightRgb[0], patch) + blade);
      cImg.data[idx + 1] = clampByte(
        THREE.MathUtils.lerp(darkRgb[1], lightRgb[1], patch) + blade * 0.92
      );
      cImg.data[idx + 2] = clampByte(
        THREE.MathUtils.lerp(darkRgb[2], lightRgb[2], patch) + blade * 0.68
      );
      cImg.data[idx + 3] = 255;

      hBuf[pIdx] = patch * 0.72 + (blade / 32) * 0.25;
      rBuf[pIdx] = THREE.MathUtils.clamp(baseRough - patch * 0.08, 0.35, 0.98);
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  const { normalCanvas, roughCanvas } = buildNormalAndRoughnessCanvases(hBuf, rBuf, size, normalStr);
  return {
    map: finColor(cc, repeat, repeat, aniso),
    normalMap: finData(normalCanvas, repeat, repeat, aniso),
    roughnessMap: finData(roughCanvas, repeat, repeat, aniso),
  };
}

/** Detailed Great Plains Painted Teepee Canvas / Stitched Buffalo Hide (1024x1024) */
function createPaintedTipiCanvasPBR(aniso: number): PBRTextureSet {
  const size = 1024;
  const [cc, ctx] = makeCanvas(size, size);

  // Warm sun-tanned hide base gradient (darker smoke-patina crown fading to warm bone-cream)
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, '#5a3b22'); // Woodsmoke weathered crown
  bg.addColorStop(0.18, '#2b4f7c'); // Indigo sky band
  bg.addColorStop(0.24, '#e6d4b2'); // Sun-cured canvas cream
  bg.addColorStop(0.76, '#dfc9a2');
  bg.addColorStop(0.79, '#a84722'); // Red-ochre earth band
  bg.addColorStop(1, '#7c3217');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Hand-stitched vertical hide panel seams
  ctx.strokeStyle = 'rgba(72, 44, 22, 0.28)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 8; i++) {
    const sx = (i / 8) * size;
    ctx.beginPath();
    ctx.moveTo(sx, size * 0.18);
    ctx.lineTo(sx, size * 0.95);
    ctx.stroke();
  }

  // Painted sacred earth ochre chevrons & morning-star medallions
  for (let i = 0; i < 4; i++) {
    const cx = (i + 0.5) * (size / 4);
    const cy = size * 0.49;

    // Cobalt halo
    ctx.fillStyle = '#1e3a6d';
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();

    // Inner vermilion sun
    ctx.fillStyle = '#b4532a';
    ctx.beginPath();
    ctx.arc(cx, cy, 31, 0, Math.PI * 2);
    ctx.fill();

    // Ochre star core
    ctx.fillStyle = '#e5a93b';
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower mountain peak silhouettes along terracotta earth skirt
  ctx.fillStyle = '#e7d7b8';
  for (let i = 0; i < 12; i++) {
    const x0 = (i / 12) * size;
    const xM = x0 + size / 24;
    const x1 = x0 + size / 12;
    ctx.beginPath();
    ctx.moveTo(x0, size);
    ctx.lineTo(xM, size * 0.81);
    ctx.lineTo(x1, size);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle organic cloth/hide weathering noise overlay
  const img = ctx.getImageData(0, 0, size, size);
  const hBuf = new Float32Array(size * size);
  const rBuf = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const pIdx = y * size + x;
      const idx = pIdx * 4;
      const weave = ((x % 6 === 0 ? 1 : 0) ^ (y % 6 === 0 ? 1 : 0)) ? 0.14 : 0;
      const dirt = fbm2D(x * 0.015, y * 0.015, 3, 2, 0.5, 19) * 16;
      img.data[idx] = clampByte(img.data[idx] + dirt);
      img.data[idx + 1] = clampByte(img.data[idx + 1] + dirt * 0.9);
      img.data[idx + 2] = clampByte(img.data[idx + 2] + dirt * 0.75);
      hBuf[pIdx] = 0.5 + weave + (dirt / 32) * 0.25;
      rBuf[pIdx] = 0.91;
    }
  }
  ctx.putImageData(img, 0, 0);

  const { normalCanvas, roughCanvas } = buildNormalAndRoughnessCanvases(hBuf, rBuf, size, 2.5);
  return {
    map: finColor(cc, 1, 1, aniso),
    normalMap: finData(normalCanvas, 1, 1, aniso),
    roughnessMap: finData(roughCanvas, 1, 1, aniso),
  };
}

/** Intricate Toraja Carved Polychrome Pa'ssura Facade PBR */
function createTorajaFacadePBR(aniso: number): PBRTextureSet {
  const size = 512;
  const [cc, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#1b1411';
  ctx.fillRect(0, 0, size, size);

  const bands = 6;
  const bh = size / bands;
  const cols = ['#8c231c', '#d3972c', '#ece5d4', '#1d1815'];
  for (let r = 0; r < bands; r++) {
    ctx.fillStyle = cols[r % cols.length];
    ctx.fillRect(0, r * bh + 5, size, bh - 10);
    ctx.strokeStyle = '#140f0c';
    ctx.lineWidth = 4;
    for (let x = 0; x < size; x += 48) {
      ctx.beginPath();
      ctx.arc(x + 24, r * bh + bh / 2, bh * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 24, r * bh + bh / 2, bh * 0.14, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const hBuf = new Float32Array(size * size);
  const rBuf = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const pIdx = y * size + x;
      const groove = y % Math.floor(bh) < 7 || x % 48 < 4;
      const cx = (x % 48) - 24;
      const cy = (y % bh) - bh * 0.5;
      const dist = Math.hypot(cx, cy);
      const ring = Math.abs(dist - bh * 0.28) < 3.5;
      hBuf[pIdx] = groove || ring ? 0.15 : 0.78;
      rBuf[pIdx] = groove ? 0.94 : 0.68;
    }
  }

  const { normalCanvas, roughCanvas } = buildNormalAndRoughnessCanvases(hBuf, rBuf, size, 4.5);
  return {
    map: finColor(cc, 2, 2, aniso),
    normalMap: finData(normalCanvas, 2, 2, aniso),
    roughnessMap: finData(roughCanvas, 2, 2, aniso),
  };
}

/** Authentic Japanese Shoji Lattice Grid Over Translucent Washi Rice Paper */
function createShojiLatticePBR(aniso: number): {
  map: THREE.Texture;
  emissiveMap: THREE.Texture;
} {
  const size = 256;
  const [cc, ctx] = makeCanvas(size, size);
  const [ec, eCtx] = makeCanvas(size, size);

  ctx.fillStyle = '#f9eed2';
  ctx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#ffd580';
  eCtx.fillRect(0, 0, size, size);

  // Subtle vertical rice-paper fiber texture
  ctx.fillStyle = 'rgba(180, 150, 95, 0.08)';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect((i * 29) % size, 0, 2, size);
  }

  // Dark Cedar Kumiko Grid Frame (outer border + 4x6 muntins)
  const drawGrid = (targetCtx: CanvasRenderingContext2D, col: string) => {
    targetCtx.fillStyle = col;
    targetCtx.fillRect(0, 0, size, 14);
    targetCtx.fillRect(0, size - 14, size, 14);
    targetCtx.fillRect(0, 0, 14, size);
    targetCtx.fillRect(size - 14, 0, 14, size);
    for (let c = 1; c < 4; c++) {
      targetCtx.fillRect((c * size) / 4 - 4, 0, 8, size);
    }
    for (let r = 1; r < 6; r++) {
      targetCtx.fillRect(0, (r * size) / 6 - 3, size, 6);
    }
  };
  drawGrid(ctx, '#2a1c14');
  drawGrid(eCtx, '#000000');

  return {
    map: finColor(cc, 1, 1, aniso),
    emissiveMap: finColor(ec, 1, 1, aniso),
  };
}

function createMistTex(): THREE.CanvasTexture {
  const size = 128;
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(242, 248, 255, 0.52)');
  g.addColorStop(0.45, 'rgba(224, 234, 248, 0.2)');
  g.addColorStop(1, 'rgba(220, 232, 248, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

export function createHouseMaterialLibrary(maxAnisotropy: number): HouseMaterialLibrary {
  const texs: THREE.Texture[] = [];
  const mats: THREE.Material[] = [];

  const track = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };
  const trackPBR = (s: PBRTextureSet) => {
    texs.push(s.map, s.normalMap, s.roughnessMap);
    return s;
  };

  // Matched accurately to real Valais chalet photo: warm chestnut timber planks + dark timber joinery + silver-grey slate slabs
  const larchPBR = trackPBR(createHorizontalWoodPBR([92, 52, 24], [138, 82, 40], 11, 11, maxAnisotropy, 2, 2, 0.82));
  const darkTimberPBR = trackPBR(createHorizontalWoodPBR([44, 28, 18], [68, 44, 26], 6, 15, maxAnisotropy, 2, 2, 0.88));
  const slatePBR = trackPBR(createStoneMasonryPBR([112, 118, 124], 14, 9, 17, maxAnisotropy, 3, 3, { mossy: true, baseRough: 0.72 }));
  const chimneyPBR = trackPBR(createStoneMasonryPBR([118, 115, 108], 10, 6, 23, maxAnisotropy, 2, 3, { mossy: true, irregJitter: 0.34, baseRough: 0.88 }));
  const meadowPBR = trackPBR(createOrganicTerrainPBR([56, 92, 30], [116, 146, 46], 29, maxAnisotropy, 18, 0.94, 3.0));
  const dirtPathPBR = trackPBR(createOrganicTerrainPBR([108, 88, 66], [142, 118, 88], 31, maxAnisotropy, 8, 0.96, 3.6));
  const snowCapPBR = trackPBR(createOrganicTerrainPBR([218, 228, 240], [248, 252, 255], 37, maxAnisotropy, 8, 0.72, 2.8));
  const iceBlockPBR = trackPBR(createStoneMasonryPBR([182, 212, 234], 9, 10, 41, maxAnisotropy, 3, 2, { iceJoints: true, baseRough: 0.32 }));
  const galicianPBR = trackPBR(createStoneMasonryPBR([108, 106, 100], 10, 8, 43, maxAnisotropy, 5, 2, { mossy: true, irregJitter: 0.36, baseRough: 0.9 }));
  const ryeStrawPBR = trackPBR(createThatchPBR([132, 96, 46], [184, 142, 74], 47, maxAnisotropy, false, 4, 3));
  const whitewashPBR = trackPBR(createOrganicTerrainPBR([226, 224, 214], [246, 244, 236], 53, maxAnisotropy, 4, 0.88, 2.2));
  const trulliRoofPBR = trackPBR(createStoneMasonryPBR([122, 120, 116], 18, 12, 59, maxAnisotropy, 4, 3, { mossy: true, chalkSymbols: true, irregJitter: 0.25 }));
  const cobblePBR = trackPBR(createStoneMasonryPBR([132, 126, 118], 14, 14, 61, maxAnisotropy, 12, 12, { irregJitter: 0.2, baseRough: 0.84 }));
  const palaBluePBR = trackPBR(createHorizontalWoodPBR([34, 96, 162], [62, 138, 206], 18, 67, maxAnisotropy, 3, 3, 0.72, true));
  const palaYellowPBR = trackPBR(createHorizontalWoodPBR([194, 144, 32], [232, 180, 56], 18, 71, maxAnisotropy, 3, 3, 0.72, true));
  const pierWoodPBR = trackPBR(createHorizontalWoodPBR([68, 58, 48], [96, 84, 70], 6, 73, maxAnisotropy, 2, 3, 0.9));
  const zincPBR = trackPBR(createHorizontalWoodPBR([112, 120, 128], [148, 156, 164], 8, 79, maxAnisotropy, 3, 3, 0.55, false, true));
  const zuluThatchPBR = trackPBR(createThatchPBR([118, 92, 52], [168, 138, 86], 83, maxAnisotropy, true, 5, 4));
  const savannaPBR = trackPBR(createOrganicTerrainPBR([128, 108, 58], [176, 148, 84], 89, maxAnisotropy, 16, 0.95, 3.2));
  const yurtFeltPBR = trackPBR(createOrganicTerrainPBR([222, 216, 202], [242, 238, 228], 97, maxAnisotropy, 4, 0.93, 2.0));
  const steppePBR = trackPBR(createOrganicTerrainPBR([82, 112, 46], [136, 148, 68], 101, maxAnisotropy, 18, 0.94, 3.0));
  const cedarPBR = trackPBR(createHorizontalWoodPBR([46, 32, 24], [74, 52, 38], 10, 103, maxAnisotropy, 3, 2, 0.84));
  const shikkuiPBR = trackPBR(createOrganicTerrainPBR([222, 218, 210], [238, 235, 228], 107, maxAnisotropy, 3, 0.9, 1.8));
  const kayaThatchPBR = trackPBR(createThatchPBR([102, 82, 52], [154, 126, 80], 109, maxAnisotropy, true, 5, 4));
  const torajaPBR = trackPBR(createTorajaFacadePBR(maxAnisotropy));
  const tipiPBR = trackPBR(createPaintedTipiCanvasPBR(maxAnisotropy));
  const canopyPBR = trackPBR(createOrganicTerrainPBR([36, 74, 30], [74, 114, 46], 113, maxAnisotropy, 3, 0.88, 2.6));
  const barkPBR = trackPBR(createHorizontalWoodPBR([56, 42, 30], [82, 62, 46], 6, 127, maxAnisotropy, 2, 4, 0.92));

  const shojiSet = createShojiLatticePBR(maxAnisotropy);
  texs.push(shojiSet.map, shojiSet.emissiveMap);

  const mistSpriteTex = createMistTex();
  texs.push(mistSpriteTex);

  const stdPBR = (
    pbr: PBRTextureSet,
    opts: Partial<THREE.MeshStandardMaterialParameters> = {}
  ) =>
    track(
      new THREE.MeshStandardMaterial({
        map: pbr.map,
        normalMap: pbr.normalMap,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: pbr.roughnessMap,
        roughness: 1.0,
        metalness: 0.02,
        ...opts,
      })
    );

  return {
    sunWeatheredLarch: stdPBR(larchPBR),
    charredTimberFrame: stdPBR(darkTimberPBR),
    slateShingles: stdPBR(slatePBR, { normalScale: new THREE.Vector2(1.4, 1.4), metalness: 0.05 }),
    alpineStoneChimney: stdPBR(chimneyPBR, { normalScale: new THREE.Vector2(1.5, 1.5) }),
    alpineMeadowGrass: stdPBR(meadowPBR, { metalness: 0.0 }),
    alpineDirtPath: stdPBR(dirtPathPBR, { metalness: 0.0 }),
    snowCapMountain: stdPBR(snowCapPBR, { metalness: 0.02 }),
    snowBlockIce: track(
      new THREE.MeshPhysicalMaterial({
        map: iceBlockPBR.map,
        normalMap: iceBlockPBR.normalMap,
        normalScale: new THREE.Vector2(1.25, 1.25),
        roughnessMap: iceBlockPBR.roughnessMap,
        roughness: 1.0,
        metalness: 0.02,
        clearcoat: 0.55,
        clearcoatRoughness: 0.25,
      })
    ),
    clearIceWindow: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xdbeafe,
        roughness: 0.14,
        metalness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.72,
        emissive: 0xffb74d,
        emissiveIntensity: 0.55,
      })
    ),
    galicianGranite: stdPBR(galicianPBR, { normalScale: new THREE.Vector2(1.5, 1.5) }),
    ryeStrawThatch: stdPBR(ryeStrawPBR, { normalScale: new THREE.Vector2(1.45, 1.45), metalness: 0 }),
    whitewashLime: stdPBR(whitewashPBR, { normalScale: new THREE.Vector2(0.85, 0.85), metalness: 0 }),
    trulliStoneRoof: stdPBR(trulliRoofPBR, { normalScale: new THREE.Vector2(1.4, 1.4) }),
    cobbleCourtyard: stdPBR(cobblePBR, { normalScale: new THREE.Vector2(1.3, 1.3) }),
    palafitoBlue: stdPBR(palaBluePBR),
    palafitoYellow: stdPBR(palaYellowPBR),
    palafitoTimberPier: stdPBR(pierWoodPBR),
    corrugatedRoofMetal: stdPBR(zincPBR, { metalness: 0.42 }),
    zuluWovenThatch: stdPBR(zuluThatchPBR, { normalScale: new THREE.Vector2(1.45, 1.45), metalness: 0 }),
    savannaGround: stdPBR(savannaPBR, { metalness: 0 }),
    yurtWoolFelt: stdPBR(yurtFeltPBR, { metalness: 0 }),
    yurtVermilionWood: track(
      new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        roughness: 0.56,
        metalness: 0.04,
      })
    ),
    steppePrairieGrass: stdPBR(steppePBR, { metalness: 0 }),
    charredCedar: stdPBR(cedarPBR),
    shikkuiPlaster: stdPBR(shikkuiPBR, { normalScale: new THREE.Vector2(0.8, 0.8), metalness: 0 }),
    kayaThatchRoof: stdPBR(kayaThatchPBR, { normalScale: new THREE.Vector2(1.5, 1.5), metalness: 0 }),
    shojiPaperWarm: track(
      new THREE.MeshStandardMaterial({
        map: shojiSet.map,
        emissiveMap: shojiSet.emissiveMap,
        emissive: new THREE.Color(0xfbbf24),
        emissiveIntensity: 0.42,
        roughness: 0.72,
      })
    ),
    torajaCarvedWood: stdPBR(torajaPBR, { normalScale: new THREE.Vector2(1.4, 1.4) }),
    torajaBambooRoof: stdPBR(kayaThatchPBR, { normalScale: new THREE.Vector2(1.4, 1.4), color: 0x8b7e6d }),
    paintedTipiCanvas: stdPBR(tipiPBR, { side: THREE.DoubleSide, metalness: 0 }),
    lodgepolePineWood: stdPBR(larchPBR, { color: 0xcba982 }),
    foliageCanopy: stdPBR(canopyPBR, { metalness: 0 }),
    barkWood: stdPBR(barkPBR, { metalness: 0 }),
    windowGlass: track(
      new THREE.MeshPhysicalMaterial({
        color: 0x1e293b,
        roughness: 0.08,
        metalness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.16,
      })
    ),
    wroughtIron: track(
      new THREE.MeshStandardMaterial({
        color: 0x262626,
        roughness: 0.46,
        metalness: 0.85,
      })
    ),
    mistSpriteTex,
    dispose: () => {
      texs.forEach((t) => t.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}
