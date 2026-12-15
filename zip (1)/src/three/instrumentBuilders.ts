import * as THREE from 'three';
import { InstrumentId } from '../data/instrumentsData';

export interface InstrumentRuntime {
  root: THREE.Group;
  defaultCameraPos: THREE.Vector3;
  defaultTarget: THREE.Vector3;
  minDistance: number;
  maxDistance: number;
  update: (simElapsed: number, isPlayingAudio: boolean) => void;
  dispose: () => void;
}

export interface InstrumentMaterialLibrary {
  sunburstMat: THREE.MeshStandardMaterial;
  celloWoodMat: THREE.MeshStandardMaterial;
  mahoganyMat: THREE.MeshStandardMaterial;
  ebonyMat: THREE.MeshStandardMaterial;
  mapleMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
  bronzeCymbalMat: THREE.MeshStandardMaterial;
  drumheadMat: THREE.MeshStandardMaterial;
  rawhideMat: THREE.MeshStandardMaterial;
  bambooMat: THREE.MeshStandardMaterial;
  crimsonBindMat: THREE.MeshStandardMaterial;
  bellowsMat: THREE.MeshStandardMaterial;
  ivoryKeyMat: THREE.MeshStandardMaterial;
  tortoiseMat: THREE.MeshStandardMaterial;
  leatherMat: THREE.MeshStandardMaterial;
  stringMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createInstrumentMaterialLibrary(): InstrumentMaterialLibrary {
  const textures: THREE.Texture[] = [];

  const sunburstTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.52, 24, w * 0.5, h * 0.52, w * 0.52);
    g.addColorStop(0.0, '#f59e0b');
    g.addColorStop(0.38, '#d97706');
    g.addColorStop(0.68, '#7c2d12');
    g.addColorStop(0.92, '#1f0d07');
    g.addColorStop(1.0, '#120704');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (i / 42) * h);
      ctx.bezierCurveTo(w * 0.35, (i / 42) * h + 10, w * 0.65, (i / 42) * h - 10, w, (i / 42) * h);
      ctx.stroke();
    }
  });
  textures.push(sunburstTex);

  const woodVarnishTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9a4412';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const shade = Math.sin(y * 0.14) * 18 + Math.cos(y * 0.05) * 12;
      ctx.fillStyle = `rgba(${160 + shade}, ${72 + shade * 0.5}, ${18}, 0.25)`;
      ctx.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = `rgba(60, 22, 6, ${0.06 + (x % 16) * 0.006})`;
      ctx.fillRect(x, 0, 2, h);
    }
  });
  textures.push(woodVarnishTex);

  const bronzeTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, w * 0.5);
    g.addColorStop(0, '#fde68a');
    g.addColorStop(0.2, '#d97706');
    g.addColorStop(0.55, '#b45309');
    g.addColorStop(0.85, '#ca8a04');
    g.addColorStop(1, '#78350f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let r = 12; r < w * 0.5; r += 3) {
      ctx.strokeStyle = r % 6 === 0 ? 'rgba(255,245,200,0.16)' : 'rgba(60,30,5,0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  textures.push(bronzeTex);

  const bambooTex = makeCanvasTex(256, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#c29248');
    g.addColorStop(0.5, '#e7c17a');
    g.addColorStop(1, '#b6833c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 5) {
      ctx.fillStyle = 'rgba(110, 72, 20, 0.12)';
      ctx.fillRect(x, 0, 1, h);
    }
    [0.24, 0.52, 0.78].forEach((pos) => {
      const y = pos * h;
      ctx.fillStyle = 'rgba(92, 54, 14, 0.55)';
      ctx.fillRect(0, y - 4, w, 8);
    });
  });
  textures.push(bambooTex);

  const bellowsTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 18) {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(x, 0, 9, h);
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(x + 8, 0, 1.5, h);
    }
  });
  textures.push(bellowsTex);

  const rawhideTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.55);
    g.addColorStop(0, '#e5d4b7');
    g.addColorStop(0.75, '#cbb18a');
    g.addColorStop(1, '#9c7e56');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  textures.push(rawhideTex);

  const sunburstMat = new THREE.MeshStandardMaterial({
    map: sunburstTex,
    roughness: 0.24,
    metalness: 0.08,
  });
  const celloWoodMat = new THREE.MeshStandardMaterial({
    map: woodVarnishTex,
    roughness: 0.28,
    metalness: 0.05,
  });
  const mahoganyMat = new THREE.MeshStandardMaterial({
    color: 0x5c2c16,
    roughness: 0.42,
    metalness: 0.05,
  });
  const ebonyMat = new THREE.MeshStandardMaterial({
    color: 0x16181d,
    roughness: 0.32,
    metalness: 0.1,
  });
  const mapleMat = new THREE.MeshStandardMaterial({
    color: 0xd9b382,
    roughness: 0.45,
    metalness: 0.04,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.92,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf4c44e,
    roughness: 0.18,
    metalness: 0.9,
  });
  const bronzeCymbalMat = new THREE.MeshStandardMaterial({
    map: bronzeTex,
    roughness: 0.22,
    metalness: 0.88,
    side: THREE.DoubleSide,
  });
  const drumheadMat = new THREE.MeshStandardMaterial({
    color: 0xf5f5f0,
    roughness: 0.62,
    metalness: 0.02,
  });
  const rawhideMat = new THREE.MeshStandardMaterial({
    map: rawhideTex,
    roughness: 0.72,
    metalness: 0.02,
  });
  const bambooMat = new THREE.MeshStandardMaterial({
    map: bambooTex,
    roughness: 0.36,
    metalness: 0.04,
  });
  const crimsonBindMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.55,
    metalness: 0.05,
  });
  const bellowsMat = new THREE.MeshStandardMaterial({
    map: bellowsTex,
    roughness: 0.58,
    metalness: 0.08,
  });
  const ivoryKeyMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.05,
  });
  const tortoiseMat = new THREE.MeshStandardMaterial({
    color: 0x5c1d12,
    roughness: 0.24,
    metalness: 0.12,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x261c17,
    roughness: 0.72,
    metalness: 0.04,
  });
  const stringMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    roughness: 0.25,
    metalness: 0.85,
  });

  const materials = [
    sunburstMat,
    celloWoodMat,
    mahoganyMat,
    ebonyMat,
    mapleMat,
    chromeMat,
    brassMat,
    bronzeCymbalMat,
    drumheadMat,
    rawhideMat,
    bambooMat,
    crimsonBindMat,
    bellowsMat,
    ivoryKeyMat,
    tortoiseMat,
    leatherMat,
    stringMat,
  ];

  return {
    sunburstMat,
    celloWoodMat,
    mahoganyMat,
    ebonyMat,
    mapleMat,
    chromeMat,
    brassMat,
    bronzeCymbalMat,
    drumheadMat,
    rawhideMat,
    bambooMat,
    crimsonBindMat,
    bellowsMat,
    ivoryKeyMat,
    tortoiseMat,
    leatherMat,
    stringMat,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

function disposeGroupGeometries(group: THREE.Object3D): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
      obj.geometry.dispose();
    }
  });
}

// 1. ACCORDION
function buildAccordion(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const assembly = new THREE.Group();
  assembly.position.y = 2.05;
  model.add(assembly);

  // Treble (Right) Box + Piano Keyboard
  const trebleGroup = new THREE.Group();
  trebleGroup.position.set(-1.15, 0, 0);
  assembly.add(trebleGroup);

  const trebleBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.55, 1.35), mats.ebonyMat);
  trebleBox.castShadow = true;
  trebleGroup.add(trebleBox);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.25, 1.15), mats.chromeMat);
  grille.position.set(-0.46, 0, 0.02);
  trebleGroup.add(grille);

  const whiteKeys: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) {
    const key = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.56), mats.ivoryKeyMat);
    key.position.set(-0.56, -1.02 + i * 0.135, 0.54);
    trebleGroup.add(key);
    whiteKeys.push(key);
  }
  for (let i = 0; i < 15; i++) {
    if (i % 7 === 2 || i % 7 === 6) continue;
    const bKey = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.34), mats.ebonyMat);
    bKey.position.set(-0.58, -0.95 + i * 0.135, 0.44);
    trebleGroup.add(bKey);
  }

  // Pleated Bellows (animated breathing)
  const bellowsGroup = new THREE.Group();
  assembly.add(bellowsGroup);
  const foldCount = 11;
  for (let i = 0; i < foldCount; i++) {
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.38, 1.24), mats.bellowsMat);
    fold.position.x = -0.62 + i * 0.124;
    fold.castShadow = true;
    bellowsGroup.add(fold);
  }

  // Bass (Left) Box + Stradella Buttons
  const bassGroup = new THREE.Group();
  bassGroup.position.set(1.12, 0, 0);
  assembly.add(bassGroup);

  const bassBox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.48, 1.3), mats.ebonyMat);
  bassBox.castShadow = true;
  bassGroup.add(bassBox);

  const buttonBoard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.15, 0.72), mats.chromeMat);
  buttonBoard.position.set(0.42, 0, 0.18);
  bassGroup.add(buttonBoard);

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 4; c++) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 8), mats.ivoryKeyMat);
      btn.rotation.z = Math.PI / 2;
      btn.position.set(0.49, -0.82 + r * 0.18, -0.02 + c * 0.13);
      bassGroup.add(btn);
    }
  }

  // Leather shoulder strap accents
  const strap = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.07, 8, 24, Math.PI), mats.leatherMat);
  strap.position.set(0, 0.85, -0.68);
  assembly.add(strap);

  const update = (t: number, playing: boolean) => {
    const rate = playing ? 3.8 : 1.7;
    const amp = playing ? 0.22 : 0.11;
    const breath = 1 + Math.sin(t * rate) * amp;
    bellowsGroup.scale.x = breath;
    trebleGroup.position.x = -0.52 - 0.62 * breath;
    bassGroup.position.x = 0.50 + 0.62 * breath;
    trebleGroup.rotation.z = Math.sin(t * rate) * 0.04;
    bassGroup.rotation.z = -Math.sin(t * rate) * 0.04;
    whiteKeys.forEach((k, idx) => {
      const press = Math.max(0, Math.sin(t * (playing ? 7.5 : 3.2) + idx * 0.85)) * 0.035;
      k.position.x = -0.56 + press;
    });
  };

  return { model, update };
}

// 2. BANJO
function buildBanjo(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const rig = new THREE.Group();
  rig.position.y = 2.15;
  rig.rotation.z = -0.18;
  model.add(rig);

  // Resonator wood pot + drumhead
  const resonator = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.34, 36), mats.mahoganyMat);
  resonator.rotation.x = Math.PI / 2;
  resonator.position.set(0, -0.75, -0.08);
  resonator.castShadow = true;
  rig.add(resonator);

  const chromeRim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.06, 12, 40), mats.chromeMat);
  chromeRim.position.set(0, -0.75, 0.14);
  rig.add(chromeRim);

  const head = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.05, 36), mats.drumheadMat);
  head.rotation.x = Math.PI / 2;
  head.position.set(0, -0.75, 0.12);
  rig.add(head);

  // Tension brackets around rim
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 6), mats.chromeMat);
    hook.rotation.x = Math.PI / 2;
    hook.position.set(Math.cos(ang) * 1.16, -0.75 + Math.sin(ang) * 1.16, 0.02);
    rig.add(hook);
  }

  // Maple Bridge & Chrome Tailpiece
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.1), mats.mapleMat);
  bridge.position.set(0, -1.05, 0.18);
  rig.add(bridge);

  const tailpiece = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.08), mats.chromeMat);
  tailpiece.position.set(0, -1.62, 0.16);
  rig.add(tailpiece);

  // Neck, Fretboard & Peghead
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.75, 0.14), mats.mahoganyMat);
  neck.position.set(0, 1.45, 0.05);
  neck.castShadow = true;
  rig.add(neck);

  const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.72, 0.05), mats.ebonyMat);
  fretboard.position.set(0, 1.45, 0.14);
  rig.add(fretboard);

  for (let f = 0; f < 18; f++) {
    const fret = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.02), mats.chromeMat);
    fret.position.set(0, 0.25 + f * 0.14, 0.17);
    rig.add(fret);
  }

  const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.11), mats.ebonyMat);
  headstock.position.set(0, 3.05, 0.06);
  rig.add(headstock);

  // 5th String Drone Peg
  const fifthPeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10), mats.ivoryKeyMat);
  fifthPeg.rotation.z = Math.PI / 2;
  fifthPeg.position.set(-0.2, 1.15, 0.12);
  rig.add(fifthPeg);

  // 5 Steel Strings
  const strings: THREE.Mesh[] = [];
  for (let s = 0; s < 5; s++) {
    const xOff = -0.08 + s * 0.04;
    const len = s === 0 ? 2.78 : 4.45;
    const yCenter = s === 0 ? -0.22 : 0.62;
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, len, 6), mats.stringMat);
    str.position.set(xOff, yCenter, 0.20);
    rig.add(str);
    strings.push(str);
  }

  const update = (t: number, playing: boolean) => {
    const rate = playing ? 16 : 5;
    rig.rotation.y = Math.sin(t * 0.6) * 0.12;
    strings.forEach((s, idx) => {
      s.position.z = 0.20 + Math.sin(t * rate + idx * 1.4) * (playing ? 0.022 : 0.006);
    });
  };

  return { model, update };
}

// 3. BASS GUITAR
function buildBassGuitar(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const rig = new THREE.Group();
  rig.position.y = 2.05;
  rig.rotation.z = -0.24;
  model.add(rig);

  // Sculpted Double-Cutaway Bass Body
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(0, -1.35);
  bodyShape.bezierCurveTo(0.85, -1.35, 1.05, -0.65, 0.78, -0.15);
  bodyShape.bezierCurveTo(0.62, 0.18, 0.92, 0.58, 0.72, 0.85);
  bodyShape.bezierCurveTo(0.55, 0.95, 0.32, 0.55, 0.2, 0.55);
  bodyShape.lineTo(-0.22, 0.55);
  bodyShape.bezierCurveTo(-0.34, 0.82, -0.62, 1.22, -0.82, 1.08);
  bodyShape.bezierCurveTo(-1.02, 0.85, -0.72, 0.2, -0.78, -0.15);
  bodyShape.bezierCurveTo(-1.05, -0.65, -0.85, -1.35, 0, -1.35);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 4,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.sunburstMat);
  bodyMesh.position.set(0, -0.75, 0);
  bodyMesh.castShadow = true;
  rig.add(bodyMesh);

  // Tortoiseshell Pickguard + Chrome Control Plate + Pickups
  const pg = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, 0.04), mats.tortoiseMat);
  pg.position.set(0.18, -0.58, 0.21);
  rig.add(pg);

  const pickup1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.08), mats.ebonyMat);
  pickup1.position.set(0, -0.56, 0.23);
  rig.add(pickup1);
  const pickup2 = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.14, 0.08), mats.ebonyMat);
  pickup2.position.set(0, -1.05, 0.23);
  rig.add(pickup2);

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.08), mats.chromeMat);
  bridge.position.set(0, -1.48, 0.22);
  rig.add(bridge);

  const ctrlPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.64, 0.04), mats.chromeMat);
  ctrlPlate.position.set(0.46, -1.25, 0.21);
  ctrlPlate.rotation.z = 0.28;
  rig.add(ctrlPlate);
  for (let k = 0; k < 3; k++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.09, 12), mats.chromeMat);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.40 + k * 0.06, -1.08 - k * 0.18, 0.25);
    rig.add(knob);
  }

  // Long 34" Bass Neck + Headstock
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.30, 2.95, 0.14), mats.mapleMat);
  neck.position.set(0, 1.25, 0.08);
  neck.castShadow = true;
  rig.add(neck);
  const fboard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.92, 0.05), mats.mahoganyMat);
  fboard.position.set(0, 1.25, 0.17);
  rig.add(fboard);

  const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 0.12), mats.mapleMat);
  headstock.position.set(0.06, 3.05, 0.07);
  rig.add(headstock);
  for (let t = 0; t < 4; t++) {
    const tuner = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 12), mats.chromeMat);
    tuner.position.set(-0.24, 2.82 + t * 0.16, 0.08);
    rig.add(tuner);
  }

  // 4 Thick Wound Bass Strings
  const strings: THREE.Mesh[] = [];
  for (let s = 0; s < 4; s++) {
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 4.42, 8), mats.stringMat);
    str.position.set(-0.08 + s * 0.053, 0.72, 0.24);
    rig.add(str);
    strings.push(str);
  }

  const update = (t: number, playing: boolean) => {
    rig.rotation.y = Math.sin(t * 0.65) * 0.14;
    strings.forEach((s, i) => {
      s.position.z = 0.24 + Math.sin(t * (playing ? 18 : 6) + i) * (playing ? 0.025 : 0.007);
    });
  };

  return { model, update };
}

// 4. CLARINET
function buildClarinet(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const rig = new THREE.Group();
  rig.position.y = 2.15;
  rig.rotation.z = -0.35;
  model.add(rig);

  // Body & Bell
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 3.3, 24), mats.ebonyMat);
  body.castShadow = true;
  rig.add(body);

  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.36, 0.62, 28), mats.ebonyMat);
  bell.position.y = -1.92;
  bell.castShadow = true;
  rig.add(bell);

  const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.024, 10, 28), mats.chromeMat);
  bellRing.rotation.x = Math.PI / 2;
  bellRing.position.y = -2.22;
  rig.add(bellRing);

  const mouthpiece = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.52, 20), mats.ebonyMat);
  mouthpiece.position.y = 1.9;
  rig.add(mouthpiece);
  const reed = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.015), mats.bambooMat);
  reed.position.set(0, 1.92, 0.085);
  rig.add(reed);

  // Silver Tenon Rings & Boehm Key Cups
  [-1.6, -0.35, 0.85, 1.55].forEach((y) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.018, 8, 24), mats.chromeMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    rig.add(ring);
  });

  const keys: THREE.Mesh[] = [];
  for (let k = 0; k < 12; k++) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.025, 14), mats.chromeMat);
    cup.rotation.x = Math.PI / 2;
    cup.position.set((k % 2 === 0 ? 0.02 : -0.04), -1.15 + k * 0.22, 0.145);
    rig.add(cup);
    keys.push(cup);
  }
  const sideRod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.5, 8), mats.chromeMat);
  sideRod.position.set(0.145, -0.1, 0.04);
  rig.add(sideRod);

  const update = (t: number, playing: boolean) => {
    rig.rotation.y = t * 0.28;
    keys.forEach((cup, i) => {
      const press = Math.max(0, Math.sin(t * (playing ? 9 : 3.2) + i * 0.9)) * 0.028;
      cup.position.z = 0.145 - press;
    });
  };

  return { model, update };
}

// 5. EUPHONIUM
function buildEuphonium(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const rig = new THREE.Group();
  rig.position.y = 0.3;
  model.add(rig);

  // Wide Conical Upright Bell (LatheGeometry)
  const bellPts = [
    new THREE.Vector2(0.14, 0.4),
    new THREE.Vector2(0.18, 1.4),
    new THREE.Vector2(0.28, 2.2),
    new THREE.Vector2(0.46, 2.95),
    new THREE.Vector2(0.86, 3.45),
    new THREE.Vector2(0.95, 3.55),
  ];
  const bell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 36), mats.brassMat);
  bell.position.set(0.45, 0.1, 0);
  bell.castShadow = true;
  rig.add(bell);

  // Outer Sweeping Brass Main Loop
  const outerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 0.5, 0),
    new THREE.Vector3(0.32, 0.08, 0),
    new THREE.Vector3(-0.32, 0.08, 0),
    new THREE.Vector3(-0.62, 0.85, 0),
    new THREE.Vector3(-0.62, 2.55, 0),
    new THREE.Vector3(-0.22, 2.85, 0),
    new THREE.Vector3(0.02, 2.45, 0),
    new THREE.Vector3(0.02, 0.75, 0),
    new THREE.Vector3(0.28, 0.42, 0),
  ]);
  const mainTube = new THREE.Mesh(new THREE.TubeGeometry(outerCurve, 64, 0.135, 16, false), mats.brassMat);
  mainTube.castShadow = true;
  rig.add(mainTube);

  // Inner Tuning Slides
  const innerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.26, 1.15, 0.14),
    new THREE.Vector3(-0.26, 2.32, 0.14),
    new THREE.Vector3(0.14, 2.32, 0.14),
    new THREE.Vector3(0.14, 1.15, 0.14),
  ]);
  const innerTube = new THREE.Mesh(new THREE.TubeGeometry(innerCurve, 28, 0.075, 12, false), mats.brassMat);
  rig.add(innerTube);

  // Leadpipe & Mouthpiece
  const leadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 1.55, 0.24),
    new THREE.Vector3(-0.68, 2.15, 0.24),
    new THREE.Vector3(-0.92, 2.42, 0.24),
  ]);
  const leadPipe = new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 20, 0.055, 10, false), mats.brassMat);
  rig.add(leadPipe);
  const mp = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 16), mats.chromeMat);
  mp.rotation.z = -1.1;
  mp.position.set(-0.98, 2.46, 0.24);
  rig.add(mp);

  // 3 Top Piston Valves + Caps
  const valves: THREE.Mesh[] = [];
  for (let v = 0; v < 3; v++) {
    const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.85, 16), mats.brassMat);
    casing.position.set(-0.22 + v * 0.16, 1.65, 0.22);
    rig.add(casing);

    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 14), mats.ivoryKeyMat);
    piston.position.set(-0.22 + v * 0.16, 2.15, 0.22);
    rig.add(piston);
    valves.push(piston);
  }

  const update = (t: number, playing: boolean) => {
    rig.rotation.y = Math.sin(t * 0.45) * 0.25;
    valves.forEach((v, i) => {
      const press = Math.max(0, Math.sin(t * (playing ? 6.5 : 2.5) + i * 1.3)) * 0.09;
      v.position.y = 2.15 - press;
    });
  };

  return { model, update };
}

// 6. BONGO (Rope-Laced Barrel Hand Drum matching the reference chart)
function buildBongo(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const rig = new THREE.Group();
  rig.position.y = 0.25;
  model.add(rig);

  // Barrel Shell (LatheGeometry)
  const shellPts = [
    new THREE.Vector2(0.76, 0.0),
    new THREE.Vector2(0.92, 0.65),
    new THREE.Vector2(0.98, 1.45),
    new THREE.Vector2(0.92, 2.25),
    new THREE.Vector2(0.80, 2.85),
  ];
  const shell = new THREE.Mesh(new THREE.LatheGeometry(shellPts, 32), mats.mahoganyMat);
  shell.castShadow = true;
  rig.add(shell);

  // Top & Bottom Rawhide Heads
  const topHead = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.08, 32), mats.rawhideMat);
  topHead.position.y = 2.86;
  rig.add(topHead);
  const botHead = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 32), mats.rawhideMat);
  botHead.position.y = 0.02;
  rig.add(botHead);

  // Braided Tension Rings & Diagonal Lacing Ropes
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.045, 10, 32), mats.leatherMat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 2.78;
  rig.add(topRing);

  const botRing = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.045, 10, 32), mats.leatherMat);
  botRing.rotation.x = Math.PI / 2;
  botRing.position.y = 0.1;
  rig.add(botRing);

  const ropeCount = 14;
  for (let i = 0; i < ropeCount; i++) {
    const a1 = (i / ropeCount) * Math.PI * 2;
    const a2 = ((i + 0.5) / ropeCount) * Math.PI * 2;
    const ropeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a1) * 0.84, 2.78, Math.sin(a1) * 0.84),
      new THREE.Vector3(Math.cos(a2) * 1.02, 1.45, Math.sin(a2) * 1.02),
      new THREE.Vector3(Math.cos(a1) * 0.80, 0.10, Math.sin(a1) * 0.80),
    ]);
    const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 16, 0.025, 6, false), mats.leatherMat);
    rig.add(rope);
  }

  const update = (t: number, playing: boolean) => {
    const pulse = Math.abs(Math.sin(t * (playing ? 11 : 4.2)));
    topHead.scale.set(1 + pulse * 0.025, 1, 1 + pulse * 0.025);
    rig.position.y = 0.25 + pulse * (playing ? 0.08 : 0.02);
    rig.rotation.y = t * 0.22;
  };

  return { model, update };
}

// 7. CELLO
function buildCello(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const rig = new THREE.Group();
  rig.position.y = 2.15;
  model.add(rig);

  // Carved Figure-8 Cello Body
  const cShape = new THREE.Shape();
  cShape.moveTo(0, -1.52);
  cShape.bezierCurveTo(0.95, -1.52, 1.15, -0.78, 0.78, -0.34);
  cShape.bezierCurveTo(0.46, -0.05, 0.46, 0.35, 0.72, 0.60);
  cShape.bezierCurveTo(0.94, 0.92, 0.72, 1.48, 0, 1.48);
  cShape.bezierCurveTo(-0.72, 1.48, -0.94, 0.92, -0.72, 0.60);
  cShape.bezierCurveTo(-0.46, 0.35, -0.46, -0.05, -0.78, -0.34);
  cShape.bezierCurveTo(-1.15, -0.78, -0.95, -1.52, 0, -1.52);

  const bodyGeo = new THREE.ExtrudeGeometry(cShape, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.celloWoodMat);
  bodyMesh.castShadow = true;
  rig.add(bodyMesh);

  // F-holes
  [-0.36, 0.36].forEach((x) => {
    const fHole = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.03), mats.ebonyMat);
    fHole.position.set(x, -0.1, 0.27);
    fHole.rotation.z = x > 0 ? -0.14 : 0.14;
    rig.add(fHole);
  });

  // Neck, Fingerboard, Scroll, Bridge, Tailpiece, Endpin
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 0.16), mats.mapleMat);
  neck.position.set(0, 1.85, 0.06);
  rig.add(neck);
  const fboard = new THREE.Mesh(new THREE.BoxGeometry(0.20, 1.95, 0.06), mats.ebonyMat);
  fboard.position.set(0, 1.35, 0.22);
  fboard.rotation.x = -0.04;
  rig.add(fboard);

  const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.055, 10, 18), mats.celloWoodMat);
  scroll.rotation.y = Math.PI / 2;
  scroll.position.set(0, 2.75, 0.05);
  rig.add(scroll);

  for (let p = 0; p < 4; p++) {
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8), mats.ebonyMat);
    peg.rotation.z = Math.PI / 2;
    peg.position.set(p % 2 === 0 ? -0.16 : 0.16, 2.42 + Math.floor(p / 2) * 0.14, 0.06);
    rig.add(peg);
  }

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.18), mats.mapleMat);
  bridge.position.set(0, -0.18, 0.34);
  rig.add(bridge);

  const tailpiece = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.07), mats.ebonyMat);
  tailpiece.position.set(0, -0.92, 0.28);
  rig.add(tailpiece);

  const endpin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.015, 0.85, 10), mats.chromeMat);
  endpin.position.set(0, -1.85, 0);
  rig.add(endpin);

  // 4 Cello Strings
  const strings: THREE.Mesh[] = [];
  for (let s = 0; s < 4; s++) {
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 3.7, 6), mats.stringMat);
    str.position.set(-0.075 + s * 0.05, 0.65, 0.34);
    rig.add(str);
    strings.push(str);
  }

  // Animated Pernambuco Bow
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.12, 0.44);
  rig.add(bowGroup);
  const bowStick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 2.55, 8), mats.mahoganyMat);
  bowStick.rotation.z = Math.PI / 2;
  bowGroup.add(bowStick);
  const bowHair = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.018, 0.012), mats.ivoryKeyMat);
  bowHair.position.y = -0.045;
  bowGroup.add(bowHair);

  const update = (t: number, playing: boolean) => {
    const rate = playing ? 3.4 : 1.5;
    bowGroup.position.x = Math.sin(t * rate) * 0.68;
    bowGroup.rotation.z = Math.sin(t * rate) * 0.05;
    strings.forEach((s, i) => {
      s.position.z = 0.34 + Math.sin(t * (playing ? 18 : 6) + i) * (playing ? 0.016 : 0.004);
    });
  };

  return { model, update };
}

// 8. CYMBAL
function buildCymbal(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const rig = new THREE.Group();
  rig.position.y = 1.9;
  rig.rotation.x = 0.38;
  model.add(rig);

  // Parabolic Spun Bronze Disc with Raised Bell Dome
  const cymPts = [
    new THREE.Vector2(0.0, 0.32),
    new THREE.Vector2(0.18, 0.31),
    new THREE.Vector2(0.36, 0.22),
    new THREE.Vector2(0.55, 0.11),
    new THREE.Vector2(1.15, 0.06),
    new THREE.Vector2(1.75, 0.01),
    new THREE.Vector2(1.78, 0.0),
  ];
  const disc = new THREE.Mesh(new THREE.LatheGeometry(cymPts, 48), mats.bronzeCymbalMat);
  disc.castShadow = true;
  rig.add(disc);

  // Leather Hand Strap Loop
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 20), mats.leatherMat);
  strap.position.set(0, 0.48, 0);
  strap.rotation.y = 0.4;
  rig.add(strap);

  const update = (t: number, playing: boolean) => {
    const wob = playing ? 0.11 : 0.035;
    rig.rotation.z = Math.sin(t * (playing ? 9 : 2.2)) * wob;
    rig.rotation.x = 0.38 + Math.cos(t * (playing ? 7 : 1.8)) * (wob * 0.7);
    rig.rotation.y = t * 0.28;
  };

  return { model, update };
}

// 9. FLUTE (Bamboo / Transverse Concert Flute)
function buildFlute(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const rig = new THREE.Group();
  rig.position.y = 2.05;
  rig.rotation.z = 0.56;
  model.add(rig);

  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.10, 4.1, 24), mats.bambooMat);
  tube.castShadow = true;
  rig.add(tube);

  // Decorative Crimson Silk Bindings
  [-1.85, -1.45, 0.38, 1.32, 1.88].forEach((y) => {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.09, 24), mats.crimsonBindMat);
    band.position.y = y;
    rig.add(band);
  });

  // Embouchure Blow Hole + 6 Finger Holes
  const holeYs = [1.48, 0.18, -0.10, -0.38, -0.72, -1.00, -1.28];
  holeYs.forEach((y, idx) => {
    const r = idx === 0 ? 0.048 : 0.036;
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 14), mats.ebonyMat);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(0, y, 0.098);
    rig.add(hole);
  });

  const update = (t: number, playing: boolean) => {
    rig.rotation.y = t * (playing ? 0.55 : 0.25);
    rig.position.y = 2.05 + Math.sin(t * 1.6) * 0.06;
  };

  return { model, update };
}

// 10. DRUM KIT
function buildDrumKit(mats: InstrumentMaterialLibrary): {
  model: THREE.Group;
  update: (t: number, playing: boolean) => void;
} {
  const model = new THREE.Group();
  const rig = new THREE.Group();
  model.add(rig);

  // Central 22" Bass Kick Drum
  const kickShell = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 1.05, 32), mats.mahoganyMat);
  kickShell.rotation.x = Math.PI / 2;
  kickShell.position.set(0, 1.15, 0);
  kickShell.castShadow = true;
  rig.add(kickShell);

  const kickFront = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.05, 32), mats.drumheadMat);
  kickFront.rotation.x = Math.PI / 2;
  kickFront.position.set(0, 1.15, 0.54);
  rig.add(kickFront);

  const kickRim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.05, 10, 32), mats.chromeMat);
  kickRim.position.set(0, 1.15, 0.52);
  rig.add(kickRim);

  // Mounted Rack Tom
  const rackTom = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.62, 24), mats.mahoganyMat);
  rackTom.position.set(-0.48, 2.48, 0.05);
  rackTom.rotation.x = 0.24;
  rackTom.castShadow = true;
  rig.add(rackTom);
  const rackHead = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.04, 24), mats.drumheadMat);
  rackHead.position.set(-0.48, 2.78, 0.12);
  rackHead.rotation.x = 0.24;
  rig.add(rackHead);

  // Floor Tom + Legs
  const floorTom = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.96, 26), mats.mahoganyMat);
  floorTom.position.set(1.52, 1.25, -0.15);
  floorTom.castShadow = true;
  rig.add(floorTom);
  const floorHead = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.04, 26), mats.drumheadMat);
  floorHead.position.set(1.52, 1.74, -0.15);
  rig.add(floorHead);
  for (let l = 0; l < 3; l++) {
    const a = (l / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 1.2, 8), mats.chromeMat);
    leg.position.set(1.52 + Math.cos(a) * 0.72, 0.6, -0.15 + Math.sin(a) * 0.72);
    rig.add(leg);
  }

  // Snare Drum on Chrome Stand
  const snare = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.34, 26), mats.chromeMat);
  snare.position.set(-1.32, 1.56, -0.38);
  snare.castShadow = true;
  rig.add(snare);
  const snareHead = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 26), mats.drumheadMat);
  snareHead.position.set(-1.32, 1.74, -0.38);
  rig.add(snareHead);
  const snareStand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.45, 10), mats.chromeMat);
  snareStand.position.set(-1.32, 0.72, -0.38);
  rig.add(snareStand);

  // Hi-Hat Stand + Twin Cymbals
  const hatStand = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.35, 10), mats.chromeMat);
  hatStand.position.set(-1.95, 1.18, 0.25);
  rig.add(hatStand);
  const hiHatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.04, 28), mats.bronzeCymbalMat);
  hiHatTop.position.set(-1.95, 2.28, 0.25);
  rig.add(hiHatTop);

  // Crash & Ride Cymbals on Chrome Tripods
  const crashStand = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.05, 10), mats.chromeMat);
  crashStand.position.set(-1.38, 1.52, 0.75);
  rig.add(crashStand);
  const crashCym = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.85, 0.06, 32), mats.bronzeCymbalMat);
  crashCym.position.set(-1.38, 3.05, 0.75);
  crashCym.rotation.x = 0.18;
  rig.add(crashCym);

  const rideStand = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.85, 10), mats.chromeMat);
  rideStand.position.set(1.42, 1.42, 0.72);
  rig.add(rideStand);
  const rideCym = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.96, 0.06, 32), mats.bronzeCymbalMat);
  rideCym.position.set(1.42, 2.85, 0.72);
  rideCym.rotation.x = 0.16;
  rig.add(rideCym);

  // Animated Drumsticks
  const stickL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.1, 8), mats.mapleMat);
  stickL.position.set(-1.15, 2.02, -0.35);
  stickL.rotation.z = 0.7;
  rig.add(stickL);

  const stickR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.1, 8), mats.mapleMat);
  stickR.position.set(-1.55, 2.45, 0.22);
  stickR.rotation.z = -0.65;
  rig.add(stickR);

  const update = (t: number, playing: boolean) => {
    const rate = playing ? 12 : 4.5;
    const kickPulse = Math.pow(Math.max(0, Math.sin(t * rate * 0.5)), 4);
    kickFront.scale.set(1 + kickPulse * 0.04, 1, 1 + kickPulse * 0.04);
    stickL.rotation.z = 0.7 + Math.sin(t * rate) * 0.24;
    stickR.rotation.z = -0.65 + Math.cos(t * rate * 2) * 0.22;
    crashCym.rotation.z = Math.sin(t * (playing ? 10 : 3)) * (playing ? 0.09 : 0.025);
    rideCym.rotation.z = Math.cos(t * (playing ? 8 : 2.5)) * (playing ? 0.06 : 0.015);
    hiHatTop.position.y = 2.28 + Math.max(0, Math.sin(t * rate * 0.5)) * 0.04;
  };

  return { model, update };
}

export function buildSingleInstrumentModel(
  id: InstrumentId,
  mats: InstrumentMaterialLibrary
): { model: THREE.Group; update: (t: number, playing: boolean) => void } {
  switch (id) {
    case 'accordion':
      return buildAccordion(mats);
    case 'banjo':
      return buildBanjo(mats);
    case 'bass-guitar':
      return buildBassGuitar(mats);
    case 'clarinet':
      return buildClarinet(mats);
    case 'euphonium':
      return buildEuphonium(mats);
    case 'bongo':
      return buildBongo(mats);
    case 'cello':
      return buildCello(mats);
    case 'cymbal':
      return buildCymbal(mats);
    case 'flute':
      return buildFlute(mats);
    case 'drum-kit':
      return buildDrumKit(mats);
  }
}

export function buildInstrumentDiorama(
  id: InstrumentId,
  mats: InstrumentMaterialLibrary
): InstrumentRuntime {
  const root = new THREE.Group();

  // Studio acoustic pedestal plinth
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.28,
    metalness: 0.65,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x2563eb,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.8,
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.45, 48), plinthMat);
  plinth.position.y = -0.225;
  plinth.receiveShadow = true;
  root.add(plinth);

  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.045, 12, 64), trimMat);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 0.01;
  root.add(glowRing);

  const built = buildSingleInstrumentModel(id, mats);
  root.add(built.model);

  const defaultTarget = new THREE.Vector3(0, 1.85, 0);
  const defaultCameraPos = new THREE.Vector3(4.6, 3.1, 6.2);

  return {
    root,
    defaultCameraPos,
    defaultTarget,
    minDistance: 3.4,
    maxDistance: 16,
    update: (simElapsed, isPlayingAudio) => {
      built.update(simElapsed, isPlayingAudio);
      trimMat.emissiveIntensity = isPlayingAudio
        ? 0.9 + Math.sin(simElapsed * 10) * 0.45
        : 0.45 + Math.sin(simElapsed * 2) * 0.1;
    },
    dispose: () => {
      disposeGroupGeometries(root);
      plinthMat.dispose();
      trimMat.dispose();
    },
  };
}
