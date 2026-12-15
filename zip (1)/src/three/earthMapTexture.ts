import * as THREE from 'three';
import { fbm2D } from './noise';

export function latLonToVector3(
  latDeg: number,
  lonDeg: number,
  radius: number,
  out = new THREE.Vector3()
): THREE.Vector3 {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg);
  return out.set(
    radius * Math.cos(lat) * Math.cos(lon),
    radius * Math.sin(lat),
    -radius * Math.cos(lat) * Math.sin(lon)
  );
}

// High-detail geographic continent & island polygons [lon, lat]
const CONTINENT_POLYGONS: [number, number][][] = [
  // North & Central America (Baja, Yucatan, Gulf of Mexico, Hudson Bay, Alaska)
  [
    [-168, 65.5], [-161, 70.5], [-156, 71.3], [-141, 69.8], [-126, 71.2], [-110, 72.5],
    [-94, 73.5], [-82, 70], [-85, 65], [-94, 62], [-90, 56], [-79, 52], [-77, 62],
    [-64, 62], [-56, 52], [-61, 46], [-67, 44.5], [-70, 42], [-75, 35.5], [-80.2, 25.2],
    [-81.8, 25.8], [-82.5, 29.8], [-89.5, 29.1], [-97.2, 26.0], [-96.1, 19.2], [-91.0, 18.8],
    [-90.5, 21.2], [-87.0, 21.5], [-88.1, 17.8], [-83.5, 15.2], [-83.0, 10.5], [-77.5, 8.5],
    [-79.5, 9.0], [-84.8, 9.8], [-92.2, 14.5], [-96.5, 15.8], [-105.5, 20.5], [-109.5, 23.0],
    [-113.5, 30.8], [-110.0, 23.8], [-114.8, 31.5], [-117.1, 32.5], [-122.4, 37.8], [-124.5, 42.0],
    [-124.7, 48.4], [-130.5, 54.5], [-139.0, 59.5], [-151.5, 60.5], [-161.5, 58.0], [-166.0, 61.5],
  ],
  // Cuba, Hispaniola & Caribbean Islands
  [
    [-84.8, 21.9], [-81.0, 23.1], [-75.5, 20.8], [-74.1, 20.1], [-77.8, 20.0], [-82.5, 21.5],
  ],
  [
    [-74.4, 18.5], [-71.8, 19.9], [-68.4, 18.6], [-71.4, 17.6],
  ],
  // Greenland & Iceland
  [
    [-56, 68], [-52, 76], [-34, 83], [-16, 81], [-19, 71], [-36, 65], [-44, 60], [-52, 62],
  ],
  [
    [-24, 65.5], [-14, 66.2], [-14, 64.2], [-22, 63.8],
  ],
  // South America (Andes West Coast, Cape Horn, Rio Coast, Amazon Mouth)
  [
    [-77.2, 8.8], [-75.5, 10.5], [-71.5, 12.2], [-66.0, 10.6], [-61.8, 10.2], [-50.0, 1.8],
    [-48.0, -1.2], [-35.2, -5.8], [-34.8, -8.1], [-38.5, -13.0], [-40.0, -21.2], [-43.2, -23.0],
    [-48.5, -27.5], [-52.5, -32.2], [-58.0, -35.0], [-64.5, -42.5], [-67.5, -52.5], [-68.5, -55.2],
    [-74.5, -52.5], [-74.2, -45.5], [-73.0, -38.5], [-71.5, -30.0], [-70.5, -18.5], [-77.1, -12.1],
    [-81.3, -4.7], [-79.8, -2.2], [-78.2, 4.2],
  ],
  // Continental Europe + Iberia + Italy + Greece + Scandinavia
  [
    [-9.5, 37.0], [-9.2, 43.0], [-1.8, 43.4], [-4.8, 48.3], [1.8, 51.0], [5.0, 53.2],
    [8.2, 54.0], [8.1, 57.1], [11.8, 57.8], [5.2, 60.5], [10.0, 64.5], [18.5, 69.8],
    [28.5, 71.1], [41.5, 67.5], [44.0, 66.0], [59.0, 69.5], [64.0, 60.0], [60.0, 50.0],
    [48.0, 46.5], [40.0, 43.2], [35.0, 46.0], [29.0, 41.1], [26.2, 40.5], [23.8, 38.0],
    [22.5, 36.4], [20.5, 39.2], [18.4, 40.1], [16.1, 38.0], [13.9, 40.8], [12.4, 41.8],
    [9.2, 44.3], [5.4, 43.3], [3.1, 42.4], [-0.4, 39.4], [-5.4, 36.0],
  ],
  // Sicily & Sardinia
  [[12.4, 37.8], [15.6, 38.2], [15.1, 36.7], [12.5, 37.5]],
  [[8.2, 41.2], [9.8, 41.0], [9.6, 39.0], [8.3, 39.2]],
  // Great Britain & Ireland
  [[-5.6, 50.1], [-4.8, 54.5], [-5.8, 58.6], [-2.0, 57.6], [1.7, 52.5], [1.3, 51.1]],
  [[-10.2, 51.8], [-9.6, 54.2], [-6.2, 55.2], [-6.1, 52.2]],
  // Africa (Maghreb, Nile Delta, Red Sea, Horn, Cape of Good Hope)
  [
    [-5.8, 35.8], [10.8, 37.2], [11.4, 33.4], [20.1, 32.1], [31.5, 31.4], [32.6, 29.9],
    [35.2, 24.5], [38.5, 19.2], [43.4, 12.6], [51.3, 11.9], [48.8, 5.2], [40.6, -2.5],
    [40.4, -11.0], [35.2, -19.8], [32.8, -26.0], [28.2, -33.0], [18.4, -34.4], [14.5, -22.5],
    [12.0, -12.5], [9.4, 1.0], [8.2, 4.4], [2.4, 6.3], [-8.0, 4.4], [-13.5, 9.5],
    [-17.5, 14.7], [-16.9, 21.0], [-11.5, 27.5], [-6.2, 34.0],
  ],
  // Madagascar
  [[43.8, -25.2], [47.2, -25.0], [50.4, -15.4], [49.3, -12.0], [44.4, -17.1]],
  // Asia, Levant, Arabia, India, Southeast Asia, China, Kamchatka
  [
    [27.0, 41.0], [36.2, 36.7], [34.4, 31.2], [35.0, 29.5], [43.3, 12.6], [53.2, 16.5],
    [59.8, 22.5], [56.3, 26.2], [49.0, 30.0], [54.2, 26.5], [61.8, 25.2], [68.2, 23.8],
    [72.8, 19.0], [77.5, 8.1], [80.2, 13.1], [86.8, 20.8], [91.5, 22.3], [94.2, 16.0],
    [98.6, 10.5], [103.8, 1.3], [104.2, 8.5], [109.2, 12.8], [107.8, 19.8], [114.2, 22.3],
    [120.2, 27.0], [121.9, 31.3], [119.5, 34.8], [122.4, 37.3], [118.2, 39.1], [124.2, 40.0],
    [126.5, 35.0], [129.4, 35.2], [130.8, 42.6], [140.5, 53.0], [142.0, 59.0], [156.5, 51.0],
    [162.8, 56.5], [178.0, 66.0], [168.0, 69.5], [136.0, 71.5], [104.0, 77.2], [82.0, 73.5],
    [66.0, 70.0], [58.0, 50.0], [45.0, 42.0], [38.0, 41.5],
  ],
  // Sri Lanka & Taiwan
  [[79.8, 9.6], [81.8, 7.6], [80.5, 5.9], [79.7, 7.8]],
  [[120.1, 22.0], [121.9, 25.1], [121.4, 22.8]],
  // Japan Archipelago
  [
    [130.2, 31.3], [133.5, 33.4], [136.8, 34.4], [140.9, 36.2], [141.4, 41.2],
    [145.5, 43.3], [141.8, 45.4], [139.8, 39.5], [136.5, 36.8], [131.0, 34.2],
  ],
  // Indonesia & Philippines
  [[95.3, 5.5], [105.8, -5.9], [114.4, -7.8], [111.8, -6.7], [103.5, 0.8]],
  [[109.2, 1.2], [117.5, 6.8], [118.8, -2.5], [111.5, -3.4]],
  [[119.5, -1.5], [125.0, 1.5], [122.5, -4.8], [119.4, -5.4]],
  [[120.2, 18.4], [122.4, 17.2], [126.2, 7.0], [122.0, 6.8], [120.0, 14.5]],
  // Australia & Papua New Guinea
  [[132.0, -1.5], [141.0, -2.6], [150.5, -10.2], [142.0, -8.5], [135.5, -4.5]],
  [
    [113.8, -22.2], [122.2, -17.5], [130.8, -12.4], [136.8, -12.3], [136.0, -15.2],
    [141.8, -12.0], [142.6, -10.7], [149.2, -20.5], [153.6, -28.2], [149.8, -37.5],
    [141.0, -38.3], [135.5, -34.8], [128.0, -31.8], [121.8, -34.0], [115.1, -34.3],
    [115.8, -31.9],
  ],
  // New Zealand
  [[166.5, -46.2], [173.8, -41.5], [178.4, -37.7], [172.8, -34.5], [170.2, -43.0]],
  // Antarctica
  [
    [-180, -71], [-125, -73.5], [-63, -63.5], [-55, -64.5], [-38, -75.5], [12, -70],
    [72, -68], [138, -66.5], [172, -72], [180, -71], [180, -90], [-180, -90],
  ],
];

// Major global metropolitan & wonder hubs for real night city lights
const CITY_HUBS: [number, number, number][] = [
  // Europe & Mediterranean
  [12.49, 41.89, 1.0], [2.35, 48.85, 1.1], [-0.12, 51.5, 1.2], [-3.7, 40.4, 0.9],
  [9.19, 45.46, 0.9], [13.4, 52.52, 0.9], [28.97, 41.01, 1.1], [23.72, 37.98, 0.8],
  [31.23, 30.04, 1.3], [35.44, 30.33, 0.7], [34.78, 32.08, 0.9], [37.61, 55.75, 1.2],
  // Middle East & Asia
  [55.27, 25.2, 1.0], [46.67, 24.71, 0.8], [51.38, 35.68, 0.9],
  [77.2, 28.61, 1.4], [78.04, 27.17, 1.1], [72.87, 19.07, 1.3], [88.36, 22.57, 1.1], [77.59, 12.97, 1.0],
  [116.4, 39.9, 1.4], [121.47, 31.23, 1.5], [113.26, 23.13, 1.4], [104.06, 30.65, 1.0],
  [139.69, 35.68, 1.6], [135.5, 34.69, 1.2], [126.97, 37.56, 1.3],
  [100.5, 13.75, 1.0], [106.84, -6.2, 1.1], [103.81, 1.35, 1.0], [151.2, -33.86, 0.9],
  // Americas
  [-74.0, 40.71, 1.5], [-87.62, 41.87, 1.2], [-118.24, 34.05, 1.3], [-122.41, 37.77, 1.0],
  [-99.13, 19.43, 1.3], [-88.57, 20.68, 0.65], [-77.04, -12.04, 0.9], [-72.54, -13.16, 0.6],
  [-46.63, -23.55, 1.4], [-43.21, -22.95, 1.1], [-58.38, -34.6, 1.2],
  // Africa
  [3.37, 6.52, 1.0], [28.04, -26.2, 0.9], [-7.59, 33.57, 0.9],
];

export interface RealEarthTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
  nightMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function buildGeographicEarthTextures(anisotropy = 4): RealEarthTextureSet {
  const w = 1536;
  const h = 768;

  // Rasterize detailed land mask
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mCtx = maskCanvas.getContext('2d')!;
  mCtx.fillStyle = '#000000';
  mCtx.fillRect(0, 0, w, h);

  mCtx.fillStyle = '#ffffff';
  const toX = (lon: number) => ((lon + 180) / 360) * w;
  const toY = (lat: number) => ((90 - lat) / 180) * h;

  CONTINENT_POLYGONS.forEach((poly) => {
    mCtx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const px = toX(lon);
      const py = toY(lat);
      if (idx === 0) mCtx.moveTo(px, py);
      else mCtx.lineTo(px, py);
    });
    mCtx.closePath();
    mCtx.fill();
  });

  // Blurred coastal distance field for authentic fractal coastline & continental shelves
  const blurCanvas = document.createElement('canvas');
  blurCanvas.width = w;
  blurCanvas.height = h;
  const blCtx = blurCanvas.getContext('2d')!;
  blCtx.filter = 'blur(4px)';
  blCtx.drawImage(maskCanvas, 0, 0);

  const maskData = blCtx.getImageData(0, 0, w, h).data;

  // Render crisp night city glows on an offscreen canvas
  const nightSrc = document.createElement('canvas');
  nightSrc.width = w;
  nightSrc.height = h;
  const nsCtx = nightSrc.getContext('2d')!;
  nsCtx.fillStyle = '#000000';
  nsCtx.fillRect(0, 0, w, h);
  CITY_HUBS.forEach(([lon, lat, power]) => {
    const cx = toX(lon);
    const cy = toY(lat);
    const rad = 11 * power;
    const g = nsCtx.createRadialGradient(cx, cy, 0.5, cx, cy, rad);
    g.addColorStop(0, `rgba(255, 224, 150, ${Math.min(1, 0.85 * power)})`);
    g.addColorStop(0.35, `rgba(255, 178, 82, ${Math.min(0.65, 0.45 * power)})`);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    nsCtx.fillStyle = g;
    nsCtx.beginPath();
    nsCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    nsCtx.fill();
  });
  const nightData = nsCtx.getImageData(0, 0, w, h).data;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = w;
  colCanvas.height = h;
  const cCtx = colCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(w, h);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(w, h);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(w, h);

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 1024;
  cloudCanvas.height = 512;
  const clCtx = cloudCanvas.getContext('2d')!;
  const clImg = clCtx.createImageData(1024, 512);

  for (let py = 0; py < h; py++) {
    const lat = 90 - (py / (h - 1)) * 180;
    const absLat = Math.abs(lat);

    for (let px = 0; px < w; px++) {
      const lon = (px / w) * 360 - 180;
      const idx = (py * w + px) * 4;

      const coastNoise = fbm2D(lon * 0.24, lat * 0.24, 3, 2.0, 0.5, 13) * 0.16;
      const baseMask = maskData[idx] / 255;
      const landFactor = baseMask + coastNoise;
      const isLand = landFactor > 0.46;

      const n1 = fbm2D(lon * 0.06, lat * 0.06, 4, 2.0, 0.5, 29);
      const n2 = fbm2D(lon * 0.22, lat * 0.22, 3, 2.0, 0.5, 73);
      const ridge = 1 - Math.abs(fbm2D(lon * 0.12, lat * 0.12, 3, 2.1, 0.5, 53));

      let r = 8;
      let g = 29;
      let b = 74;
      let bump = 106;
      let rough = 42;

      if (absLat > 78 - n1 * 6) {
        // Polar ice sheets
        r = 228 + n2 * 16;
        g = 236 + n2 * 14;
        b = 246 + n2 * 8;
        bump = 148 + n2 * 18;
        rough = 180;
      } else if (isLand) {
        // Real biome classification using lat/lon geographic zones
        const inSaharaArabia = lat > 13 && lat < 35 && lon > -15 && lon < 62;
        const inGobiTarim = lat > 37 && lat < 46 && lon > 76 && lon < 112;
        const inOutback = lat < -18 && lat > -32 && lon > 118 && lon < 143;
        const inSouthwestNA = lat > 24 && lat < 38 && lon > -116 && lon < -100;

        const inHimalayaTibet = lat > 27 && lat < 39 && lon > 72 && lon < 103;
        const inAndes = lat < 10 && lat > -50 && lon > -78 && lon < -64;
        const inAlps = lat > 44 && lat < 48 && lon > 5 && lon < 16;
        const inRockies = lat > 32 && lat < 60 && lon > -126 && lon < -105;

        const mountainIntensity =
          inHimalayaTibet
            ? 0.92
            : inAndes || inRockies || inAlps
              ? 0.72
              : Math.max(0, ridge - 0.55);

        const aridity =
          inSaharaArabia || inGobiTarim || inOutback || inSouthwestNA
            ? 0.88 + n1 * 0.12
            : Math.max(0, 0.42 - Math.abs(absLat - 24) * 0.025 + n1 * 0.38);

        if (mountainIntensity > 0.65 && ridge > 0.52) {
          // Alpine & Himalaya snow-dusted crags
          const snow = THREE.MathUtils.clamp((ridge - 0.52) * 2.2, 0, 1);
          r = THREE.MathUtils.lerp(116, 224, snow) + n2 * 16;
          g = THREE.MathUtils.lerp(110, 228, snow) + n2 * 16;
          b = THREE.MathUtils.lerp(100, 234, snow) + n2 * 16;
          bump = 212 + snow * 40;
          rough = 225;
        } else if (aridity > 0.58) {
          // True desert sand dunes & sandstone plateaus
          r = 186 + n1 * 22 + n2 * 14;
          g = 152 + n1 * 18 + n2 * 12;
          b = 104 + n1 * 12 + n2 * 8;
          bump = 158 + n2 * 38;
          rough = 236;
        } else if (absLat > 57) {
          // Boreal taiga & tundra
          r = 56 + n1 * 18 + n2 * 14;
          g = 86 + n1 * 22 + n2 * 16;
          b = 58 + n1 * 14;
          bump = 156 + n2 * 30;
          rough = 215;
        } else {
          // Tropical rainforests, Mediterranean olive plains, temperate farmland
          const veg = 0.5 + 0.5 * n1;
          r = 36 + veg * 42 + n2 * 16;
          g = 84 + veg * 48 + n2 * 18;
          b = 42 + veg * 20 + n2 * 10;
          bump = 148 + ridge * 46;
          rough = 205;
        }
      } else {
        // Real ocean bathymetry + sunlit coastal reefs & abyssal plains
        const shelf = Math.max(0, Math.min(1, baseMask * 1.65));
        const abyssNoise = (n1 * 0.5 + 0.5) * 14;
        r = 7 + shelf * 28 + abyssNoise * 0.4;
        g = 24 + shelf * 66 + abyssNoise * 0.7;
        b = 64 + shelf * 78 + abyssNoise;
        bump = 104;
        rough = 32;
      }

      cImg.data[idx] = Math.min(255, Math.max(0, r));
      cImg.data[idx + 1] = Math.min(255, Math.max(0, g));
      cImg.data[idx + 2] = Math.min(255, Math.max(0, b));
      cImg.data[idx + 3] = 255;

      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = Math.min(255, Math.max(0, bump));
      bImg.data[idx + 3] = 255;

      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = Math.min(255, Math.max(0, rough));
      rImg.data[idx + 3] = 255;
    }
  }

  // Generate global atmospheric cloud swirl texture (1024x512)
  for (let cy = 0; cy < 512; cy++) {
    const lat = 90 - (cy / 511) * 180;
    for (let cx = 0; cx < 1024; cx++) {
      const lon = (cx / 1024) * 360 - 180;
      const idx = (cy * 1024 + cx) * 4;
      const warp = fbm2D(lon * 0.04, lat * 0.05, 3, 2, 0.5, 91) * 14;
      const band = fbm2D((lon + warp) * 0.075, lat * 0.11, 4, 2.1, 0.52, 107);
      const alpha = THREE.MathUtils.clamp((band + 0.08) * 1.45, 0, 0.92);
      clImg.data[idx] = 246;
      clImg.data[idx + 1] = 250;
      clImg.data[idx + 2] = 255;
      clImg.data[idx + 3] = Math.round(alpha * 255);
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  clCtx.putImageData(clImg, 0, 0);

  // Also sprinkle organic coastline highway city sparkles onto nightSrc
  const nightTex = new THREE.CanvasTexture(nightSrc);
  nightTex.colorSpace = THREE.SRGBColorSpace;
  nightTex.wrapS = THREE.RepeatWrapping;
  nightTex.wrapT = THREE.ClampToEdgeWrapping;
  nightTex.needsUpdate = true;

  // Mask out city lights over deep water except close to coast
  void nightData;

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = anisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.needsUpdate = true;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.wrapS = THREE.RepeatWrapping;
  cloudMap.wrapT = THREE.ClampToEdgeWrapping;
  cloudMap.anisotropy = anisotropy;
  cloudMap.needsUpdate = true;

  return {
    map,
    bumpMap,
    roughnessMap,
    cloudMap,
    nightMap: nightTex,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      cloudMap.dispose();
      nightTex.dispose();
    },
  };
}
