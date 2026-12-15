import * as THREE from 'three';
import { fbm2D } from './noise';

export interface WonderMaterialLibrary {
  makranaMarble: THREE.MeshStandardMaterial;
  marbleTileFloor: THREE.MeshStandardMaterial;
  pietraDuraInlay: THREE.MeshStandardMaterial;
  mughalSandstone: THREE.MeshStandardMaterial;
  gildedBrass: THREE.MeshStandardMaterial;
  gardenLawn: THREE.MeshStandardMaterial;
  romanTravertine: THREE.MeshStandardMaterial;
  romanBrick: THREE.MeshStandardMaterial;
  arenaSand: THREE.MeshStandardMaterial;
  piazzaCobble: THREE.MeshStandardMaterial;
  petraSandstone: THREE.MeshStandardMaterial;
  petraCliffRock: THREE.MeshStandardMaterial;
  desertSand: THREE.MeshStandardMaterial;
  mayaLimestone: THREE.MeshStandardMaterial;
  incaAshlar: THREE.MeshStandardMaterial;
  incaTerraceGrass: THREE.MeshStandardMaterial;
  andeanGranite: THREE.MeshStandardMaterial;
  ichuThatch: THREE.MeshStandardMaterial;
  mingBrick: THREE.MeshStandardMaterial;
  mingStoneFlag: THREE.MeshStandardMaterial;
  mingRoofTile: THREE.MeshStandardMaterial;
  soapstoneMosaic: THREE.MeshStandardMaterial;
  corcovadoGranite: THREE.MeshStandardMaterial;
  foliageCanopy: THREE.MeshStandardMaterial;
  mistSpriteTex: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 4
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function createMarbleMaps(
  aniso: number,
  tiled = false,
  withPietraDura = false
): { map: THREE.Texture; bump: THREE.Texture } {
  const size = 512;
  const [colCanvas, cCtx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);
  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = (x / size) * 5;
      const ny = (y / size) * 5;
      const nWarp = fbm2D(nx, ny, 3, 2.0, 0.5, 11);
      const vein = Math.abs(Math.sin(nx * 2.1 + nWarp * 5.6));
      const fine = fbm2D(nx * 4.5, ny * 4.5, 2, 2.0, 0.5, 31);
      const ivory = 240 + fine * 11 - (1 - vein) * 14;

      let r = ivory;
      let g = ivory - 3;
      let b = ivory - 9;
      let bump = 188 + fine * 22;

      if (tiled) {
        const gx = x % 64;
        const gy = y % 64;
        const tx = Math.floor(x / 64);
        const ty = Math.floor(y / 64);
        const blockTone = (((tx * 17 + ty * 31) % 7) - 3) * 2.5;
        r += blockTone;
        g += blockTone;
        b += blockTone;
        if (gx <= 2 || gy <= 2) {
          r -= 28;
          g -= 28;
          b -= 26;
          bump = 95;
        }
      }

      if (withPietraDura) {
        // Fine dark jasper/jade architectural border arabesque & calligraphic spandrel band
        const mx = (x % 128) / 128;
        const my = (y % 128) / 128;
        const border = mx < 0.08 || mx > 0.92 || my < 0.08 || my > 0.92;
        const lotus = Math.abs(mx - 0.5) + Math.abs(my - 0.5);
        if (border) {
          r = 46;
          g = 52;
          b = 62;
          bump = 160;
        } else if (lotus > 0.34 && lotus < 0.38) {
          r = 165;
          g = 78;
          b = 64;
          bump = 175;
        }
      }

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;

      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = clampByte(bump);
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  const rx = tiled ? 8 : 2;
  return {
    map: finalizeColorTex(colCanvas, rx, rx, aniso),
    bump: finalizeDataTex(bumpCanvas, rx, rx),
  };
}

function createWeatheredMasonryMaps(
  baseRgb: [number, number, number],
  mortarDarken: number,
  rows: number,
  cols: number,
  seed: number,
  aniso: number,
  repeatX = 4,
  repeatY = 3,
  options: { pitted?: boolean; mossy?: boolean; diagonal?: boolean } = {}
): { map: THREE.Texture; bump: THREE.Texture } {
  const size = 512;
  const [colCanvas, cCtx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);
  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  const rowH = size / rows;
  const colW = size / cols;

  for (let y = 0; y < size; y++) {
    const rowIdx = Math.floor(y / rowH);
    const localY = y - rowIdx * rowH;
    const xShift = (rowIdx % 2) * (colW * 0.5);

    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const sx = (x + xShift) % size;
      const colIdx = Math.floor(sx / colW);
      const localX = sx - colIdx * colW;

      const blockHash = ((rowIdx * 73856093) ^ (colIdx * 19349663) ^ (seed * 83492791)) & 255;
      const blockTint = ((blockHash / 255) - 0.5) * 28;
      const macroWeather = fbm2D((x / size) * 5, (y / size) * 5, 3, 2.0, 0.5, seed) * 26;
      const fineGrain = fbm2D((x / size) * 18, (y / size) * 18, 2, 2.0, 0.5, seed + 17) * 14;

      const isMortar = localY < 3 || localX < 3;
      const edgeBevel = localY < 6 || localY > rowH - 3 || localX < 6 || localX > colW - 3;

      let delta = (isMortar ? -mortarDarken : 0) + (edgeBevel && !isMortar ? -10 : 0) + blockTint + macroWeather + fineGrain;
      let r = baseRgb[0] + delta;
      let g = baseRgb[1] + delta * 0.94;
      let b = baseRgb[2] + delta * 0.88;
      let bump = isMortar ? 45 : 178 + fineGrain * 2.2 + macroWeather * 0.8;

      if (options.pitted && !isMortar) {
        // Travertine pitting & rainwater vertical staining
        const pit = ((x * 2654435761) ^ (y * 2246822519) ^ seed) & 127;
        if (pit < 4) {
          r -= 32;
          g -= 30;
          b -= 26;
          bump = 75;
        }
        const streak = fbm2D((x / size) * 14, (y / size) * 2.2, 2, 2, 0.5, seed + 41);
        if (streak > 0.35) {
          const s = (streak - 0.35) * 35;
          r -= s;
          g -= s * 0.95;
          b -= s * 0.9;
        }
      }

      if (options.mossy && !isMortar && macroWeather > 8) {
        const m = Math.min(0.42, (macroWeather - 8) * 0.03);
        r = THREE.MathUtils.lerp(r, 72, m);
        g = THREE.MathUtils.lerp(g, 96, m);
        b = THREE.MathUtils.lerp(b, 56, m);
      }

      if (options.diagonal) {
        const d1 = (x + y) % 32;
        const d2 = (x - y + size) % 32;
        if (d1 < 2 || d2 < 2) {
          r -= 18;
          g -= 18;
          b -= 16;
          bump = 110;
        }
      }

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;

      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = clampByte(bump);
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  return {
    map: finalizeColorTex(colCanvas, repeatX, repeatY, aniso),
    bump: finalizeDataTex(bumpCanvas, repeatX, repeatY),
  };
}

function createNaturalRockMaps(
  rgbA: [number, number, number],
  rgbB: [number, number, number],
  seed: number,
  aniso: number,
  striated: boolean,
  repeatX = 3,
  repeatY = 3
): { map: THREE.Texture; bump: THREE.Texture } {
  const size = 512;
  const [colCanvas, cCtx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);
  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;
      const n1 = fbm2D(u * 5, v * 5, 3, 2, 0.5, seed);
      const n2 = fbm2D(u * 18, v * 18, 2, 2, 0.5, seed + 7);
      const t = striated
        ? 0.5 + 0.5 * Math.sin((v + n1 * 0.24) * Math.PI * 14)
        : 0.5 + 0.5 * n1;
      const grain = n2 * 22 + n1 * 14;

      const r = rgbA[0] * t + rgbB[0] * (1 - t) + grain;
      const g = rgbA[1] * t + rgbB[1] * (1 - t) + grain * 0.9;
      const b = rgbA[2] * t + rgbB[2] * (1 - t) + grain * 0.85;

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;

      const bv = clampByte(130 + t * 65 + grain * 2.1);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  return {
    map: finalizeColorTex(colCanvas, repeatX, repeatY, aniso),
    bump: finalizeDataTex(bumpCanvas, repeatX, repeatY),
  };
}

function createOrganicTurfMaps(
  rgbDark: [number, number, number],
  rgbLight: [number, number, number],
  seed: number,
  aniso: number,
  repeat = 12,
  strawMode = false
): { map: THREE.Texture; bump: THREE.Texture } {
  const size = 256;
  const [colCanvas, cCtx] = makeCanvas(size, size);
  const [bumpCanvas, bCtx] = makeCanvas(size, size);
  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;
      const patch = 0.5 + 0.5 * fbm2D(u * 5, v * 5, 3, 2, 0.5, seed);
      const blades = strawMode
        ? fbm2D(u * 28, v * 5, 2, 2, 0.5, seed + 13) * 26
        : (((x * 1664525 + y * 1013904223 + seed) & 63) - 31) * 0.7;

      const r = THREE.MathUtils.lerp(rgbDark[0], rgbLight[0], patch) + blades;
      const g = THREE.MathUtils.lerp(rgbDark[1], rgbLight[1], patch) + blades * 0.9;
      const b = THREE.MathUtils.lerp(rgbDark[2], rgbLight[2], patch) + blades * 0.6;

      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;

      const bv = clampByte(128 + blades * 2.5 + patch * 40);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  return {
    map: finalizeColorTex(colCanvas, repeat, repeat, aniso),
    bump: finalizeDataTex(bumpCanvas, repeat, repeat),
  };
}

function createMistTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(240, 246, 255, 0.52)');
  grad.addColorStop(0.45, 'rgba(224, 234, 248, 0.22)');
  grad.addColorStop(1, 'rgba(220, 232, 248, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createWonderMaterialLibrary(maxAnisotropy: number): WonderMaterialLibrary {
  const texturesToDispose: THREE.Texture[] = [];
  const materialsToDispose: THREE.Material[] = [];

  const track = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };

  const trackMaps = (maps: { map: THREE.Texture; bump: THREE.Texture }) => {
    texturesToDispose.push(maps.map, maps.bump);
    return maps;
  };

  const marble = trackMaps(createMarbleMaps(maxAnisotropy, false, false));
  const marbleTiled = trackMaps(createMarbleMaps(maxAnisotropy, true, false));
  const pietraDura = trackMaps(createMarbleMaps(maxAnisotropy, false, true));
  const mughalRed = trackMaps(
    createWeatheredMasonryMaps([166, 76, 58], 32, 12, 10, 7, maxAnisotropy, 4, 3)
  );
  const lawnMaps = trackMaps(
    createOrganicTurfMaps([44, 78, 36], [76, 114, 52], 12, maxAnisotropy, 14)
  );
  const travertine = trackMaps(
    createWeatheredMasonryMaps([212, 192, 160], 38, 12, 10, 13, maxAnisotropy, 5, 3, {
      pitted: true,
    })
  );
  const romanBrickMaps = trackMaps(
    createWeatheredMasonryMaps([148, 86, 62], 28, 22, 14, 19, maxAnisotropy, 5, 4)
  );
  const arenaSandMaps = trackMaps(
    createOrganicTurfMaps([184, 152, 104], [208, 178, 130], 21, maxAnisotropy, 8)
  );
  const cobbleMaps = trackMaps(
    createWeatheredMasonryMaps([82, 80, 76], 34, 18, 18, 25, maxAnisotropy, 16, 16)
  );
  const petraFacade = trackMaps(
    createNaturalRockMaps([212, 132, 104], [176, 86, 72], 23, maxAnisotropy, true, 2, 2)
  );
  const petraCliff = trackMaps(
    createNaturalRockMaps([178, 92, 74], [128, 56, 48], 29, maxAnisotropy, true, 4, 3)
  );
  const desertSandMaps = trackMaps(
    createOrganicTurfMaps([168, 102, 76], [198, 132, 96], 33, maxAnisotropy, 14)
  );
  const mayaStone = trackMaps(
    createWeatheredMasonryMaps([194, 186, 166], 32, 14, 10, 37, maxAnisotropy, 4, 3, {
      mossy: true,
      pitted: true,
    })
  );
  const incaStone = trackMaps(
    createWeatheredMasonryMaps([134, 136, 130], 42, 12, 10, 43, maxAnisotropy, 4, 3, {
      mossy: true,
    })
  );
  const incaGrassMaps = trackMaps(
    createOrganicTurfMaps([52, 88, 38], [86, 122, 54], 47, maxAnisotropy, 16)
  );
  const andeanGraniteMaps = trackMaps(
    createNaturalRockMaps([94, 102, 96], [58, 68, 60], 51, maxAnisotropy, false, 10, 10)
  );
  const thatchMaps = trackMaps(
    createOrganicTurfMaps([118, 94, 54], [156, 130, 82], 57, maxAnisotropy, 4, true)
  );
  const mingBrickMaps = trackMaps(
    createWeatheredMasonryMaps([124, 126, 128], 32, 16, 12, 53, maxAnisotropy, 6, 3)
  );
  const mingFlagMaps = trackMaps(
    createWeatheredMasonryMaps([138, 136, 130], 26, 10, 8, 59, maxAnisotropy, 6, 4)
  );
  const soapstone = trackMaps(
    createWeatheredMasonryMaps([224, 226, 220], 14, 20, 20, 61, maxAnisotropy, 4, 4, {
      diagonal: true,
    })
  );
  const graniteMaps = trackMaps(
    createNaturalRockMaps([98, 104, 108], [62, 68, 74], 67, maxAnisotropy, true, 5, 5)
  );
  const canopyMaps = trackMaps(
    createOrganicTurfMaps([34, 68, 32], [68, 106, 46], 71, maxAnisotropy, 3)
  );

  const mistSpriteTex = createMistTexture();
  texturesToDispose.push(mistSpriteTex);

  const makranaMarble = track(
    new THREE.MeshStandardMaterial({
      map: marble.map,
      bumpMap: marble.bump,
      bumpScale: 0.045,
      roughness: 0.22,
      metalness: 0.04,
    })
  );

  const marbleTileFloor = track(
    new THREE.MeshStandardMaterial({
      map: marbleTiled.map,
      bumpMap: marbleTiled.bump,
      bumpScale: 0.065,
      roughness: 0.26,
      metalness: 0.04,
    })
  );

  const pietraDuraInlay = track(
    new THREE.MeshStandardMaterial({
      map: pietraDura.map,
      bumpMap: pietraDura.bump,
      bumpScale: 0.05,
      roughness: 0.28,
      metalness: 0.04,
    })
  );

  const mughalSandstone = track(
    new THREE.MeshStandardMaterial({
      map: mughalRed.map,
      bumpMap: mughalRed.bump,
      bumpScale: 0.16,
      roughness: 0.84,
      metalness: 0.02,
    })
  );

  const gildedBrass = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6b422,
      roughness: 0.22,
      metalness: 0.92,
    })
  );

  const gardenLawn = track(
    new THREE.MeshStandardMaterial({
      map: lawnMaps.map,
      bumpMap: lawnMaps.bump,
      bumpScale: 0.08,
      roughness: 0.94,
      metalness: 0.0,
    })
  );

  const romanTravertine = track(
    new THREE.MeshStandardMaterial({
      map: travertine.map,
      bumpMap: travertine.bump,
      bumpScale: 0.2,
      roughness: 0.8,
      metalness: 0.02,
    })
  );

  const romanBrick = track(
    new THREE.MeshStandardMaterial({
      map: romanBrickMaps.map,
      bumpMap: romanBrickMaps.bump,
      bumpScale: 0.18,
      roughness: 0.88,
      metalness: 0.01,
    })
  );

  const arenaSand = track(
    new THREE.MeshStandardMaterial({
      map: arenaSandMaps.map,
      bumpMap: arenaSandMaps.bump,
      bumpScale: 0.12,
      roughness: 0.94,
      metalness: 0.0,
    })
  );

  const piazzaCobble = track(
    new THREE.MeshStandardMaterial({
      map: cobbleMaps.map,
      bumpMap: cobbleMaps.bump,
      bumpScale: 0.18,
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  const petraSandstone = track(
    new THREE.MeshStandardMaterial({
      map: petraFacade.map,
      bumpMap: petraFacade.bump,
      bumpScale: 0.16,
      roughness: 0.76,
      metalness: 0.02,
    })
  );

  const petraCliffRock = track(
    new THREE.MeshStandardMaterial({
      map: petraCliff.map,
      bumpMap: petraCliff.bump,
      bumpScale: 0.36,
      roughness: 0.93,
      metalness: 0.01,
    })
  );

  const desertSand = track(
    new THREE.MeshStandardMaterial({
      map: desertSandMaps.map,
      bumpMap: desertSandMaps.bump,
      bumpScale: 0.14,
      roughness: 0.96,
      metalness: 0.0,
    })
  );

  const mayaLimestone = track(
    new THREE.MeshStandardMaterial({
      map: mayaStone.map,
      bumpMap: mayaStone.bump,
      bumpScale: 0.22,
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  const incaAshlar = track(
    new THREE.MeshStandardMaterial({
      map: incaStone.map,
      bumpMap: incaStone.bump,
      bumpScale: 0.24,
      roughness: 0.84,
      metalness: 0.03,
    })
  );

  const incaTerraceGrass = track(
    new THREE.MeshStandardMaterial({
      map: incaGrassMaps.map,
      bumpMap: incaGrassMaps.bump,
      bumpScale: 0.12,
      roughness: 0.94,
      metalness: 0.0,
    })
  );

  const andeanGranite = track(
    new THREE.MeshStandardMaterial({
      map: andeanGraniteMaps.map,
      bumpMap: andeanGraniteMaps.bump,
      bumpScale: 0.32,
      roughness: 0.94,
      metalness: 0.01,
    })
  );

  const ichuThatch = track(
    new THREE.MeshStandardMaterial({
      map: thatchMaps.map,
      bumpMap: thatchMaps.bump,
      bumpScale: 0.22,
      roughness: 0.96,
      metalness: 0.0,
    })
  );

  const mingBrick = track(
    new THREE.MeshStandardMaterial({
      map: mingBrickMaps.map,
      bumpMap: mingBrickMaps.bump,
      bumpScale: 0.18,
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  const mingStoneFlag = track(
    new THREE.MeshStandardMaterial({
      map: mingFlagMaps.map,
      bumpMap: mingFlagMaps.bump,
      bumpScale: 0.14,
      roughness: 0.84,
      metalness: 0.02,
    })
  );

  const mingRoofTile = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b424c,
      roughness: 0.56,
      metalness: 0.08,
    })
  );

  const soapstoneMosaic = track(
    new THREE.MeshStandardMaterial({
      map: soapstone.map,
      bumpMap: soapstone.bump,
      bumpScale: 0.07,
      roughness: 0.36,
      metalness: 0.03,
    })
  );

  const corcovadoGranite = track(
    new THREE.MeshStandardMaterial({
      map: graniteMaps.map,
      bumpMap: graniteMaps.bump,
      bumpScale: 0.3,
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const foliageCanopy = track(
    new THREE.MeshStandardMaterial({
      map: canopyMaps.map,
      bumpMap: canopyMaps.bump,
      bumpScale: 0.18,
      roughness: 0.9,
      metalness: 0.0,
    })
  );

  return {
    makranaMarble,
    marbleTileFloor,
    pietraDuraInlay,
    mughalSandstone,
    gildedBrass,
    gardenLawn,
    romanTravertine,
    romanBrick,
    arenaSand,
    piazzaCobble,
    petraSandstone,
    petraCliffRock,
    desertSand,
    mayaLimestone,
    incaAshlar,
    incaTerraceGrass,
    andeanGranite,
    ichuThatch,
    mingBrick,
    mingStoneFlag,
    mingRoofTile,
    soapstoneMosaic,
    corcovadoGranite,
    foliageCanopy,
    mistSpriteTex,
    dispose: () => {
      texturesToDispose.forEach((t) => t.dispose());
      materialsToDispose.forEach((m) => m.dispose());
    },
  };
}
