import * as THREE from 'three';
import { HouseMaterialLibrary } from '../houseTextures';
import { fbm2D } from '../noise';
import {
  createBirdsFlock,
  createMistSystem,
  trackGeo,
  trackMat,
  WonderDioramaRuntime,
} from '../wonders/shared';
import { buildBoulderCluster, buildMeadowVegetation } from './realismHelpers';

function prairieGroundHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  let h = fbm2D(x * 0.032, z * 0.032, 4, 2, 0.5, 19) * 3.8;
  if (dist < 10) {
    h = THREE.MathUtils.lerp(h, 0.08, Math.pow(1 - dist / 10, 1.3));
  }
  return h;
}

function arcticGroundHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  const drift =
    fbm2D(x * 0.055, z * 0.025, 3, 2, 0.5, 23) * 2.3 +
    Math.sin(x * 0.14 + z * 0.06) * 0.28;
  let h = drift + Math.max(0, dist - 28) * 0.14;
  if (dist < 7.8) {
    h = THREE.MathUtils.lerp(h, 0.05, Math.pow(1 - dist / 7.8, 1.3));
  }
  return h;
}

function steppeGroundHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  let h = fbm2D(x * 0.025, z * 0.025, 4, 2, 0.5, 89) * 4.5;
  if (dist < 10.5) {
    h = THREE.MathUtils.lerp(h, 0.1, Math.pow(1 - dist / 10.5, 1.3));
  }
  return h;
}

/* --------------------------------------------------------------------------
 * 1. TEEPEE / TIPI (North American Great Plains)
 * -------------------------------------------------------------------------- */
export function buildTeepee(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  // Rolling Great Plains Grassland Prairie
  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(195, 195, 76, 76)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, prairieGroundHeight(pos.getX(i), pos.getZ(i)));
  }
  terrainGeo.computeVertexNormals();
  const ground = new THREE.Mesh(terrainGeo, mats.steppePrairieGrass);
  ground.receiveShadow = true;
  root.add(ground);

  const tipi = new THREE.Group();
  tipi.position.set(0, 0.08, 0);
  root.add(tipi);

  // Sculpted Fluted Canvas Cone (Vertices subtly scalloped inward between the 16 framing poles!)
  const poleCount = 16;
  const canvasGeo = trackGeo(
    geos,
    new THREE.ConeGeometry(3.48, 5.85, 64, 14, true, 0.18, Math.PI * 2 - 0.36)
  );
  const cPos = canvasGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vy = cPos.getY(i);
    const vz = cPos.getZ(i);
    const r = Math.hypot(vx, vz);
    if (r > 0.25) {
      const ang = Math.atan2(vz, vx);
      const sag = Math.abs(Math.sin(ang * poleCount * 0.5)) * 0.065;
      const heightFrac = THREE.MathUtils.clamp((vy + 2.92) / 5.85, 0, 1);
      const shrink = 1 - (sag * (1 - heightFrac * 0.45)) / r;
      // Subtle authentic backward tilt (windward bracing)
      cPos.setXYZ(i, vx * shrink, vy, vz * shrink - heightFrac * 0.32);
    }
  }
  canvasGeo.computeVertexNormals();

  const canvasMesh = new THREE.Mesh(canvasGeo, mats.paintedTipiCanvas);
  canvasMesh.position.y = 2.92;
  canvasMesh.rotation.y = Math.PI * 0.5;
  canvasMesh.castShadow = !isSoftwareGl;
  canvasMesh.receiveShadow = true;
  tipi.add(canvasMesh);

  // Inner Translucent Dew-Cloth Liner Casting Warm Interior Fire Glow
  const innerLinerMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf97316,
      emissiveIntensity: 0.25,
      roughness: 0.92,
      side: THREE.BackSide,
    })
  );
  const innerCone = new THREE.Mesh(
    trackGeo(geos, new THREE.ConeGeometry(3.32, 5.7, 28, 1, true)),
    innerLinerMat
  );
  innerCone.position.y = 2.86;
  tipi.add(innerCone);

  // 16 Peeled Lodgepole Pine Framing Poles Crossing Through Apex Smoke Crown
  const poleGeo = trackGeo(geos, new THREE.CylinderGeometry(0.052, 0.095, 8.0, 8));
  for (let i = 0; i < poleCount; i++) {
    const ang = (i / poleCount) * Math.PI * 2;
    const pole = new THREE.Mesh(poleGeo, mats.lodgepolePineWood);
    const baseR = 3.52;
    const startV = new THREE.Vector3(Math.cos(ang) * baseR, 0, Math.sin(ang) * baseR);
    const endV = new THREE.Vector3(
      -Math.cos(ang) * 0.72,
      7.55,
      -Math.sin(ang) * 0.72 - 0.38
    );
    pole.position.copy(startV).add(endV).multiplyScalar(0.5);
    pole.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      endV.clone().sub(startV).normalize()
    );
    pole.castShadow = !isSoftwareGl;
    tipi.add(pole);
  }

  // Twin Open Smoke Flaps + Two External Adjusting Flap Poles
  const flapGeo = trackGeo(geos, new THREE.BoxGeometry(1.18, 1.65, 0.045));
  const flapPoleGeo = trackGeo(geos, new THREE.CylinderGeometry(0.032, 0.048, 7.2, 6));
  for (const side of [-1, 1]) {
    const flap = new THREE.Mesh(flapGeo, mats.paintedTipiCanvas);
    flap.position.set(side * 0.78, 5.42, 0.15);
    flap.rotation.z = side * -0.42;
    flap.rotation.y = side * 0.32;
    flap.castShadow = !isSoftwareGl;
    tipi.add(flap);

    const fp = new THREE.Mesh(flapPoleGeo, mats.lodgepolePineWood);
    fp.position.set(side * 2.15, 3.45, 0.75);
    fp.rotation.z = side * 0.28;
    fp.rotation.x = -0.18;
    tipi.add(fp);
  }

  // Front Lacing Pins Closing Upper Seam + Dark Oval Hide Entrance Threshold + Wooden Ground Stakes
  const pinGeo = trackGeo(geos, new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6)).rotateZ(
    Math.PI / 2
  );
  for (let p = 0; p < 8; p++) {
    const py = 2.0 + p * 0.35;
    const pz = 2.28 - p * 0.24;
    const pin = new THREE.Mesh(pinGeo, mats.lodgepolePineWood);
    pin.position.set(0, py, pz);
    tipi.add(pin);
  }

  const stakeGeo = trackGeo(geos, new THREE.CylinderGeometry(0.035, 0.02, 0.42, 6));
  for (let s = 0; s < 16; s++) {
    const a = (s / 16) * Math.PI * 2;
    if (Math.abs(Math.sin(a) - 1) < 0.08) continue;
    const st = new THREE.Mesh(stakeGeo, mats.lodgepolePineWood);
    st.position.set(Math.cos(a) * 3.58, 0.15, Math.sin(a) * 3.58);
    st.rotation.z = Math.cos(a) * 0.35;
    st.rotation.x = -Math.sin(a) * 0.35;
    tipi.add(st);
  }

  // Outdoor Stone-Ring Campfire with Crossed Firewood Logs, Glowing Embers & Cooking Tripod
  root.add(
    buildBoulderCluster(
      Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return { x: Math.cos(a) * 0.68, z: 5.0 + Math.sin(a) * 0.68, rx: 0.18, ry: 0.14, rz: 0.16 };
      }),
      prairieGroundHeight,
      mats.galicianGranite,
      geos,
      19,
      isSoftwareGl
    )
  );

  for (let l = 0; l < 4; l++) {
    const log = new THREE.Mesh(
      trackGeo(geos, new THREE.CylinderGeometry(0.06, 0.075, 0.95, 7)),
      mats.barkWood
    );
    log.position.set(0, 0.16, 5.0);
    log.rotation.z = Math.PI / 2 - 0.15;
    log.rotation.y = (l / 4) * Math.PI;
    root.add(log);
  }

  // Wooden Tripod Over Fire
  const tripGeo = trackGeo(geos, new THREE.CylinderGeometry(0.032, 0.045, 2.25, 6));
  for (let t = 0; t < 3; t++) {
    const ta = (t / 3) * Math.PI * 2;
    const pole = new THREE.Mesh(tripGeo, mats.lodgepolePineWood);
    pole.position.set(Math.cos(ta) * 0.48, 0.95, 5.0 + Math.sin(ta) * 0.48);
    pole.rotation.z = Math.cos(ta) * 0.38;
    pole.rotation.x = -Math.sin(ta) * 0.38;
    root.add(pole);
  }

  const fireOrb = new THREE.Mesh(
    trackGeo(geos, new THREE.ConeGeometry(0.24, 0.48, 8)),
    trackMat(localMats, new THREE.MeshBasicMaterial({ color: 0xff8c24 }))
  );
  fireOrb.position.set(0, 0.34, 5.0);
  root.add(fireOrb);

  const interiorLight = new THREE.PointLight(0xff8a24, 3.8, 22, 1.4);
  interiorLight.position.set(0, 1.6, 0);
  tipi.add(interiorLight);

  const outdoorLight = new THREE.PointLight(0xff7722, 2.6, 18, 1.5);
  outdoorLight.position.set(0, 0.85, 5.0);
  root.add(outdoorLight);

  // Rising Campfire & Tipi Apex Smoke Wisps + Swaying Prairie Grass
  const smokePuffs: THREE.Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(
      trackMat(
        localMats,
        new THREE.SpriteMaterial({
          map: mats.mistSpriteTex,
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
        })
      )
    );
    sp.position.set(0, 6.2 + i, 0);
    tipi.add(sp);
    smokePuffs.push(sp);
  }

  root.add(
    buildMeadowVegetation(
      { minR: 4.5, maxR: 25, countGrass: 420, countFlowers: 55 },
      prairieGroundHeight,
      geos,
      localMats,
      { grassColors: [0x617a34, 0xa89f48], flowerColors: [0xf59e0b, 0xeab308, 0xf97316], seed: 31 }
    )
  );

  const birds = createBirdsFlock(5, geos, localMats, 0x334155);
  birds.group.position.set(0, -1, 0);
  root.add(birds.group);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(8.5, 4.8, 13.5),
    defaultTarget: new THREE.Vector3(0, 2.8, 0),
    minDistance: 5,
    maxDistance: 58,
    update: (elapsed, _dt, env) => {
      birds.update(elapsed);
      const flick = 0.86 + 0.14 * Math.sin(elapsed * 9.5) + 0.08 * Math.cos(elapsed * 15);
      fireOrb.scale.set(1, flick, 1);
      innerLinerMat.emissiveIntensity = (0.2 + env.duskGlow * 1.15) * flick;
      interiorLight.intensity = (2.5 + env.duskGlow * 18) * flick;
      outdoorLight.intensity = (2.2 + env.duskGlow * 15) * flick;

      for (let i = 0; i < smokePuffs.length; i++) {
        const sp = smokePuffs[i];
        const cyc = (elapsed * 0.3 + i / smokePuffs.length) % 1;
        sp.position.y = 5.9 + cyc * 5.4;
        sp.position.x = cyc * 1.5 + Math.sin(elapsed + i) * 0.28;
        sp.scale.setScalar(0.85 + cyc * 2.0);
        sp.material.opacity = 0.3 * (1 - cyc);
      }
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 2. IGLOO (Canadian Arctic & Greenland Sea Ice Tundra)
 * -------------------------------------------------------------------------- */
export function buildIgloo(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(195, 195, 84, 84)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, arcticGroundHeight(pos.getX(i), pos.getZ(i)));
  }
  terrainGeo.computeVertexNormals();
  const tundra = new THREE.Mesh(terrainGeo, mats.snowCapMountain);
  tundra.receiveShadow = true;
  root.add(tundra);

  // Translucent Distant Glacial Pressure Ice Ridges
  root.add(
    buildBoulderCluster(
      [
        { x: -24, z: -32, rx: 5.5, ry: 2.8, rz: 4.2 },
        { x: 18, z: -38, rx: 6.2, ry: 3.4, rz: 4.6 },
        { x: 32, z: -20, rx: 4.4, ry: 2.2, rz: 3.5 },
        { x: -34, z: 12, rx: 3.8, ry: 1.9, rz: 3.1 },
      ],
      arcticGroundHeight,
      mats.snowBlockIce,
      geos,
      88,
      isSoftwareGl
    )
  );

  // Sculpted Catenary Snow-Block Igloo Dome
  const igloo = new THREE.Group();
  igloo.position.y = 0.06;
  root.add(igloo);

  const radius = 3.25;
  const domeHeight = 2.92;
  const ringCount = 8;

  // Inner Structural Glazed Ice Backing Wall (preventing seams from showing hollow gaps)
  const innerShellPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const phi = t * Math.PI * 0.49;
    innerShellPts.push(new THREE.Vector2(Math.max(0.1, Math.cos(phi) * 2.95), Math.sin(phi) * 2.75));
  }
  const innerShell = new THREE.Mesh(
    trackGeo(geos, new THREE.LatheGeometry(innerShellPts, 32)),
    mats.snowBlockIce
  );
  igloo.add(innerShell);

  // Rounded Wind-Compacted Snow-Block Courses With Clear River-Ice Window Block!
  const snowBlockGeo = trackGeo(geos, new THREE.BoxGeometry(1, 1, 1, 3, 2, 2));
  const sbPos = snowBlockGeo.attributes.position;
  for (let i = 0; i < sbPos.count; i++) {
    const vx = sbPos.getX(i);
    const vy = sbPos.getY(i);
    const vz = sbPos.getZ(i);
    // Softly chamfer edges so blocks look carved by snow knife rather than sharp cubes
    const edgeRound = 1 - 0.14 * (vx * vx + vy * vy);
    sbPos.setXYZ(i, vx * edgeRound, vy * edgeRound, vz);
  }
  snowBlockGeo.computeVertexNormals();

  for (let r = 0; r < ringCount; r++) {
    const phiMid = ((r + 0.5) / ringCount) * (Math.PI * 0.47);
    const rRing = Math.cos(phiMid) * radius;
    const yRing = Math.sin(phiMid) * domeHeight;
    const circumference = 2 * Math.PI * rRing;
    const blocksInRing = Math.max(7, Math.round(circumference / 0.82));
    const blockW = (circumference / blocksInRing) * 0.96;
    const blockH = (domeHeight / ringCount) * 1.18;

    for (let b = 0; b < blocksInRing; b++) {
      const theta = ((b + (r % 2) * 0.5) / blocksInRing) * Math.PI * 2;
      const bx = Math.cos(theta) * rRing;
      const bz = Math.sin(theta) * rRing;
      if (r < 3 && Math.abs(bx) < 0.88 && bz > 1.1) continue;

      const isIceWindow = r === 4 && Math.abs(bx + 0.5) < 0.65 && bz > 1.0;
      const block = new THREE.Mesh(
        snowBlockGeo,
        isIceWindow ? mats.clearIceWindow : mats.snowBlockIce
      );
      block.scale.set(blockW, blockH, 0.54);
      block.position.set(bx, yRing, bz);
      block.lookAt(0, yRing + 0.55, 0);
      block.castShadow = !isSoftwareGl;
      block.receiveShadow = true;
      igloo.add(block);
    }
  }

  // Apex Keystone Snow Cap With Warm Ventilation Vapor Hole
  const apexRing = new THREE.Mesh(
    trackGeo(geos, new THREE.TorusGeometry(0.32, 0.17, 8, 18)).rotateX(Math.PI / 2),
    mats.snowBlockIce
  );
  apexRing.position.y = domeHeight;
  igloo.add(apexRing);

  // Vaulted Arched Snow-Block Entrance Tunnel (+Z) With Packed Drift Skirts
  for (let t = 0; t < 4; t++) {
    const zTunnel = 2.7 + t * 0.58;
    for (let a = -3; a <= 3; a++) {
      const ang = (a / 3) * (Math.PI * 0.45);
      const block = new THREE.Mesh(snowBlockGeo, mats.snowBlockIce);
      block.scale.set(0.45, 0.42, 0.58);
      block.position.set(Math.sin(ang) * 0.9, 0.42 + Math.cos(ang) * 0.86, zTunnel);
      block.rotation.z = -ang;
      block.castShadow = !isSoftwareGl;
      block.receiveShadow = true;
      igloo.add(block);
    }
  }

  // Authentic Inuit Wooden Qamutiik Sled Resting Outside in Packed Snow
  const sled = new THREE.Group();
  sled.position.set(-4.35, 0.12, 2.2);
  sled.rotation.y = 0.52;
  for (const sx of [-0.42, 0.42]) {
    const runner = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(0.08, 0.18, 2.85)),
      mats.lodgepolePineWood
    );
    runner.position.set(sx, 0.09, 0);
    runner.castShadow = !isSoftwareGl;
    sled.add(runner);
  }
  for (let slat = -4; slat <= 4; slat++) {
    const board = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(1.05, 0.055, 0.16)),
      mats.sunWeatheredLarch
    );
    board.position.set(0, 0.22, slat * 0.28);
    sled.add(board);
  }
  root.add(sled);

  // Warm Interior Soapstone Qulliq Seal-Oil Lamp Illuminating Ice Window & Cold-Trap Tunnel
  const qulliqLight = new THREE.PointLight(0xff9f43, 3.8, 18, 1.5);
  qulliqLight.position.set(0, 1.25, 0.45);
  igloo.add(qulliqLight);

  const spindrift = createMistSystem(
    20,
    80,
    80,
    0.4,
    2.8,
    [6, 13],
    localMats,
    mats.mistSpriteTex,
    0xe0f2fe,
    0.22
  );
  root.add(spindrift.group);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(7.5, 4.2, 11.8),
    defaultTarget: new THREE.Vector3(0, 1.45, 0.6),
    minDistance: 4.5,
    maxDistance: 52,
    update: (elapsed, _dt, env) => {
      spindrift.update(elapsed * 1.4);
      const flick = 0.9 + 0.1 * Math.sin(elapsed * 6.5);
      qulliqLight.intensity = (2.8 + env.duskGlow * 22) * flick;
      mats.clearIceWindow.emissiveIntensity = (0.45 + env.duskGlow * 1.45) * flick;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 8. YURT / GER (Mongolian & Eurasian Steppe)
 * -------------------------------------------------------------------------- */
export function buildYurtGer(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(205, 205, 76, 76)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, steppeGroundHeight(pos.getX(i), pos.getZ(i)));
  }
  terrainGeo.computeVertexNormals();
  const steppe = new THREE.Mesh(terrainGeo, mats.steppePrairieGrass);
  steppe.receiveShadow = true;
  root.add(steppe);

  const ger = new THREE.Group();
  ger.position.y = 0.1;
  root.add(ger);

  // Raised Circular Cedar Timber Platform Floor
  const platform = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(4.15, 4.3, 0.24, 42)),
    mats.charredCedar
  );
  platform.position.y = 0.12;
  platform.receiveShadow = true;
  ger.add(platform);

  // Multi-Layered Overlapping Felt Cylindrical Wall Sheets ("Tuurga")
  const cylR = 3.85;
  const wallH = 2.08;
  const wall = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(cylR, cylR, wallH, 42)),
    mats.yurtWoolFelt
  );
  wall.position.y = 0.24 + wallH * 0.5;
  wall.castShadow = !isSoftwareGl;
  wall.receiveShadow = true;
  ger.add(wall);

  // Braided Tension Horsehair Ropes & Red-Cobalt Decorative Patterned Collar Band
  const crimsonMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 })
  );
  const cobaltMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.72 })
  );
  for (const [by, mat, tubeR] of [
    [0.82, crimsonMat, 0.042],
    [1.42, cobaltMat, 0.042],
    [2.16, crimsonMat, 0.065],
  ] as [number, THREE.Material, number][]) {
    const rope = new THREE.Mesh(
      trackGeo(geos, new THREE.TorusGeometry(cylR + 0.03, tubeR, 8, 48)).rotateX(Math.PI / 2),
      mat
    );
    rope.position.y = by;
    ger.add(rope);
  }

  // Conical Pressed-Wool Felt Roof Shell + Protruding Timber Roof Pole Ends Along Eaves
  const roofH = 1.68;
  const roof = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.95, cylR + 0.14, roofH, 42)),
    mats.yurtWoolFelt
  );
  roof.position.y = 0.24 + wallH + roofH * 0.5;
  roof.castShadow = !isSoftwareGl;
  roof.receiveShadow = true;
  ger.add(roof);

  // 24 Visible Bent-Wood Uni Rafter Tips Along Eaves
  const rafterTipGeo = trackGeo(geos, new THREE.CylinderGeometry(0.028, 0.032, 0.25, 6));
  for (let r = 0; r < 24; r++) {
    const a = (r / 24) * Math.PI * 2;
    const tip = new THREE.Mesh(rafterTipGeo, mats.yurtVermilionWood);
    tip.position.set(Math.cos(a) * (cylR + 0.04), 0.24 + wallH - 0.04, Math.sin(a) * (cylR + 0.04));
    tip.rotation.z = Math.cos(a) * 1.1;
    tip.rotation.x = -Math.sin(a) * 1.1;
    ger.add(tip);
  }

  // Vermilion-Painted Compression Toono Crown Wheel & Bowed Spokes
  const toonoY = 0.24 + wallH + roofH;
  const toonoRim = new THREE.Mesh(
    trackGeo(geos, new THREE.TorusGeometry(0.94, 0.1, 10, 28)).rotateX(Math.PI / 2),
    mats.yurtVermilionWood
  );
  toonoRim.position.y = toonoY;
  ger.add(toonoRim);

  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(
      trackGeo(geos, new THREE.CylinderGeometry(0.035, 0.035, 1.84, 6)).rotateZ(Math.PI / 2),
      mats.yurtVermilionWood
    );
    spoke.rotation.y = (i / 8) * Math.PI;
    spoke.position.y = toonoY;
    ger.add(spoke);
  }

  // Carved Orange-Vermilion & Gold Endless-Knot Double Door ("Khaalga") Facing South
  const goldTrimMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.35 })
  );
  const doorFrame = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(1.52, 2.02, 0.36)),
    mats.yurtVermilionWood
  );
  doorFrame.position.set(0, 1.24, cylR - 0.05);
  ger.add(doorFrame);

  for (const side of [-0.28, 0.28]) {
    const leaf = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(0.54, 1.76, 0.4)),
      goldTrimMat
    );
    leaf.position.set(side, 1.18, cylR - 0.02);
    ger.add(leaf);
  }

  // Iron Hearth Stovepipe Chimney + Hitching Post + Sacred Stone Cairn (Ovoo)
  const smokePipe = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.08, 0.09, 1.4, 10)),
    mats.wroughtIron
  );
  smokePipe.position.set(0.35, toonoY + 0.4, -0.2);
  ger.add(smokePipe);

  root.add(
    buildBoulderCluster(
      [
        { x: -5.8, z: 4.2, rx: 0.95, ry: 0.65, rz: 0.85 },
        { x: -5.4, z: 4.6, rx: 0.55, ry: 0.42, rz: 0.5 },
        { x: -6.2, z: 3.9, rx: 0.52, ry: 0.38, rz: 0.48 },
      ],
      steppeGroundHeight,
      mats.galicianGranite,
      geos,
      71,
      isSoftwareGl
    )
  );

  const ovooPole = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.04, 0.06, 2.5, 8)),
    mats.charredCedar
  );
  ovooPole.position.set(-5.8, 1.5, 4.2);
  root.add(ovooPole);

  const ribbonMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x2563eb, side: THREE.DoubleSide, roughness: 0.72 })
  );
  const ribbons: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const rb = new THREE.Mesh(
      trackGeo(geos, new THREE.PlaneGeometry(1.2, 0.16, 6, 1)),
      ribbonMat
    );
    rb.position.set(-5.2, 2.2 - i * 0.2, 4.2);
    root.add(rb);
    ribbons.push(rb);
  }

  // Steppe Grass Blades & Mountain Meadow Herbs
  root.add(
    buildMeadowVegetation(
      { minR: 4.6, maxR: 26, countGrass: 400, countFlowers: 75 },
      steppeGroundHeight,
      geos,
      localMats,
      { grassColors: [0x4c6e2c, 0x869a3f], flowerColors: [0xa855f7, 0xfacc15, 0xe2e8f0], seed: 91 }
    )
  );

  const smokePuffs: THREE.Sprite[] = [];
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Sprite(
      trackMat(
        localMats,
        new THREE.SpriteMaterial({
          map: mats.mistSpriteTex,
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
        })
      )
    );
    sp.position.set(0.35, toonoY + 1.2 + i, -0.2);
    ger.add(sp);
    smokePuffs.push(sp);
  }

  const eagles = createBirdsFlock(5, geos, localMats, 0x1e293b);
  eagles.group.position.set(0, -1, 0);
  root.add(eagles.group);

  const toonoGlow = new THREE.PointLight(0xffb74d, 1.6, 22, 1.4);
  toonoGlow.position.set(0, toonoY + 0.5, 0);
  ger.add(toonoGlow);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(8.5, 5.2, 13.5),
    defaultTarget: new THREE.Vector3(0, 2.0, 0),
    minDistance: 5.5,
    maxDistance: 62,
    update: (elapsed, _dt, env) => {
      eagles.update(elapsed);
      for (let i = 0; i < ribbons.length; i++) {
        ribbons[i].rotation.y = Math.sin(elapsed * 4.2 + i * 0.8) * 0.25;
        ribbons[i].rotation.z = Math.cos(elapsed * 3.1 + i) * 0.12;
      }
      for (let i = 0; i < smokePuffs.length; i++) {
        const sp = smokePuffs[i];
        const cyc = (elapsed * 0.28 + i / smokePuffs.length) % 1;
        sp.position.y = toonoY + 1.0 + cyc * 4.8;
        sp.position.x = 0.35 + cyc * 1.8;
        sp.scale.setScalar(0.75 + cyc * 1.8);
        sp.material.opacity = 0.26 * (1 - cyc);
      }
      toonoGlow.intensity = 1.2 + env.duskGlow * 22;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}
