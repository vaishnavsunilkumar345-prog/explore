import * as THREE from 'three';
import { HouseMaterialLibrary } from '../houseTextures';
import { fbm2D } from '../noise';
import {
  createBirdsFlock,
  createMistSystem,
  createOrganicCanopyGeometry,
  createRomanArchBayGeometry,
  trackGeo,
  trackMat,
  WonderDioramaRuntime,
} from '../wonders/shared';
import {
  buildBoulderCluster,
  buildConiferForest,
  buildDetailedWindow,
  buildMeadowVegetation,
  buildStackedStoneColumn,
  buildTimberFence,
} from './realismHelpers';

function swissMeadowHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  const slope = Math.max(0, -x * 0.16 - z * 0.15);
  const valleyDrop = x > 12 ? -(x - 12) * 0.21 : 0;
  const ridge =
    Math.max(0, dist - 34) *
    0.34 *
    (0.62 + 0.52 * fbm2D(x * 0.03, z * 0.03, 4, 2, 0.5, 19));
  const micro = fbm2D(x * 0.085, z * 0.085, 3, 2, 0.5, 41) * 0.9;
  let h = slope + valleyDrop + ridge + micro;
  if (dist < 8.5) {
    h = THREE.MathUtils.lerp(h, 0.25, Math.pow(1 - dist / 8.5, 1.4));
  }
  return h;
}

/* --------------------------------------------------------------------------
 * 4. SWISS CHALET (Valais / Zermatt High Alpine Meadow — matching real photo)
 * -------------------------------------------------------------------------- */
export function buildSwissChalet(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  // 1. Sculpted Valais Alpine Meadow Slope & Winding Dirt Path
  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(220, 220, 104, 104)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, swissMeadowHeight(x, z));
  }
  terrainGeo.computeVertexNormals();
  const meadow = new THREE.Mesh(terrainGeo, mats.alpineMeadowGrass);
  meadow.receiveShadow = true;
  root.add(meadow);

  // Rugged Snow-Streaked Glacier Crags Framing Distant Horizon (matching photo's background ridges)
  const granitePeakMat = mats.alpineStoneChimney;
  for (const [px, pz, r, h, hasSnow] of [
    [-72, -84, 34, 48, true],
    [16, -96, 42, 56, true],
    [82, -68, 30, 42, true],
    [-92, -32, 28, 34, false],
  ] as [number, number, number, number, boolean][]) {
    const peakGeo = trackGeo(geos, new THREE.ConeGeometry(r, h, 14, 6));
    const pPos = peakGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const vx = pPos.getX(i);
      const vy = pPos.getY(i);
      const vz = pPos.getZ(i);
      const rough = fbm2D((vx + px) * 0.06, (vz + pz) * 0.06, 4, 2, 0.55, 73) * 4.6;
      pPos.setXYZ(i, vx + rough * 0.75, vy, vz + rough * 0.75);
    }
    peakGeo.computeVertexNormals();
    const peak = new THREE.Mesh(peakGeo, hasSnow ? mats.snowCapMountain : granitePeakMat);
    peak.position.set(px, h * 0.42 + 6, pz);
    root.add(peak);
  }

  // Scattered Distant Alpine Hay Barns & Mountain Stadel Huts Along Hillside Trail (from photo!)
  const distantChaletGeo = trackGeo(geos, new THREE.BoxGeometry(2.8, 1.8, 2.2));
  const distantRoofGeo = trackGeo(geos, new THREE.ConeGeometry(2.2, 1.2, 4));
  distantRoofGeo.rotateY(Math.PI / 4);
  const distantSpots: [number, number][] = [
    [-22, -28],
    [-14, -36],
    [-4, -44],
    [12, -32],
    [24, -24],
    [28, -38],
    [-32, -16],
    [35, -14],
  ];
  distantSpots.forEach(([dx, dz], idx) => {
    const dy = swissMeadowHeight(dx, dz);
    const hut = new THREE.Group();
    hut.position.set(dx, dy + 0.5, dz);
    hut.rotation.y = 0.25 + idx * 0.4;
    const body = new THREE.Mesh(distantChaletGeo, mats.charredTimberFrame);
    const roof = new THREE.Mesh(distantRoofGeo, mats.slateShingles);
    roof.position.y = 1.45;
    hut.add(body, roof);
    root.add(hut);
  });

  // 2. Main Swiss Chalet Structure (Seated on stone terrace plinth)
  const chalet = new THREE.Group();
  chalet.position.set(0, 0.22, 0);
  root.add(chalet);

  const stonePlinth = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(8.6, 1.32, 6.4)),
    mats.alpineStoneChimney
  );
  stonePlinth.position.y = 0.66;
  stonePlinth.receiveShadow = true;
  stonePlinth.castShadow = !isSoftwareGl;
  chalet.add(stonePlinth);

  const cabinW = 7.8;
  const cabinH = 3.25;
  const cabinD = 5.6;

  // Recessed Dark Chinking Core + Stacked Individually Rounded Larch Log Tiers!
  const coreWall = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(cabinW - 0.14, cabinH, cabinD - 0.14)),
    mats.charredTimberFrame
  );
  coreWall.position.y = 1.32 + cabinH * 0.5;
  coreWall.castShadow = !isSoftwareGl;
  coreWall.receiveShadow = true;
  chalet.add(coreWall);

  const tiers = 11;
  const tierH = cabinH / tiers;
  const logSideGeo = trackGeo(geos, new THREE.CylinderGeometry(tierH * 0.52, tierH * 0.52, cabinW + 0.65, 10));
  logSideGeo.rotateZ(Math.PI / 2);
  const logEndGeo = trackGeo(geos, new THREE.CylinderGeometry(tierH * 0.52, tierH * 0.52, cabinD + 0.65, 10));
  logEndGeo.rotateX(Math.PI / 2);

  for (let r = 0; r < tiers; r++) {
    const ly = 1.32 + (r + 0.5) * tierH;
    for (const sz of [-cabinD * 0.5, cabinD * 0.5]) {
      const beam = new THREE.Mesh(logSideGeo, mats.sunWeatheredLarch);
      beam.position.set(0, ly, sz);
      beam.castShadow = !isSoftwareGl;
      beam.receiveShadow = true;
      chalet.add(beam);
    }
    for (const sx of [-cabinW * 0.5, cabinW * 0.5]) {
      const beam = new THREE.Mesh(logEndGeo, mats.sunWeatheredLarch);
      beam.position.set(sx, ly + tierH * 0.25, 0);
      beam.castShadow = !isSoftwareGl;
      beam.receiveShadow = true;
      chalet.add(beam);
    }
  }

  // Timber Gable Triangular End Walls
  const roofH = 2.15;
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-cabinD * 0.5, 0);
  gableShape.lineTo(cabinD * 0.5, 0);
  gableShape.lineTo(0, roofH);
  gableShape.closePath();
  const gableGeo = trackGeo(
    geos,
    new THREE.ExtrudeGeometry(gableShape, { depth: cabinW - 0.08, bevelEnabled: false })
  );
  gableGeo.translate(0, 0, -(cabinW - 0.08) * 0.5);
  gableGeo.rotateY(Math.PI / 2);
  const gables = new THREE.Mesh(gableGeo, mats.sunWeatheredLarch);
  gables.position.y = 1.32 + cabinH;
  gables.castShadow = !isSoftwareGl;
  chalet.add(gables);

  // Authentic Exposed Timber Eave Purlins & Rafter Tails Under Overhanging Roof
  const overhangZ = 1.35;
  const overhangX = 1.4;
  const halfSpanZ = cabinD * 0.5 + overhangZ;
  const slopeLen = Math.hypot(halfSpanZ, roofH + 0.5);
  const slopeAng = Math.atan2(roofH, cabinD * 0.5);

  for (const side of [-1, 1]) {
    // Timber Roof Deck Underlay
    const deck = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(cabinW + overhangX * 2, 0.12, slopeLen)),
      mats.charredTimberFrame
    );
    deck.position.set(0, 1.32 + cabinH + roofH * 0.5 + 0.04, side * (halfSpanZ * 0.5 - 0.12));
    deck.rotation.x = side * slopeAng;
    deck.castShadow = !isSoftwareGl;
    deck.receiveShadow = true;
    chalet.add(deck);

    // Protruding Heavy Purlin Log Ends on Gables
    for (const py of [0.22, 0.95, 1.65]) {
      const purlin = new THREE.Mesh(
        trackGeo(geos, new THREE.BoxGeometry(cabinW + overhangX * 2.12, 0.24, 0.22)),
        mats.charredTimberFrame
      );
      purlin.position.set(
        0,
        1.32 + cabinH + py,
        side * (cabinD * 0.5 - (py / roofH) * (cabinD * 0.5) + 0.1)
      );
      purlin.castShadow = !isSoftwareGl;
      chalet.add(purlin);
    }

    // Individual Exposed Rafter Tails Extending Along Eaves
    for (let rx = -cabinW * 0.5 - overhangX * 0.7; rx <= cabinW * 0.5 + overhangX * 0.7; rx += 0.85) {
      const rafter = new THREE.Mesh(
        trackGeo(geos, new THREE.BoxGeometry(0.11, 0.14, slopeLen * 0.98)),
        mats.charredTimberFrame
      );
      rafter.position.set(rx, 1.32 + cabinH + roofH * 0.5 - 0.05, side * (halfSpanZ * 0.5 - 0.12));
      rafter.rotation.x = side * slopeAng;
      chalet.add(rafter);
    }
  }

  // 3. Hand-Split Individual 3D Valais Gneiss Slate Slabs (InstancedMesh, ~190 real stone slabs!)
  const slateSlabGeo = trackGeo(geos, new THREE.BoxGeometry(1, 0.09, 1));
  const slabRows = 8;
  const slabCols = 14;
  const slabCount = slabRows * slabCols * 2;
  const slateInst = new THREE.InstancedMesh(slateSlabGeo, mats.slateShingles, slabCount);
  slateInst.castShadow = !isSoftwareGl;
  slateInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const sColor = new THREE.Color();
  const roofWidth = cabinW + overhangX * 2;
  let sIdx = 0;

  for (const side of [-1, 1]) {
    for (let r = 0; r < slabRows; r++) {
      const fracDown = (r + 0.5) / slabRows; // 0 ridge -> 1 eave
      const zOff = side * fracDown * (halfSpanZ - 0.05);
      const yOff = 1.32 + cabinH + roofH + 0.16 - fracDown * (roofH + 0.5) * 0.88 + (slabRows - r) * 0.015;
      for (let c = 0; c < slabCols; c++) {
        if (sIdx >= slabCount) break;
        const xOff =
          -roofWidth * 0.5 + ((c + 0.5 + (r % 2) * 0.35) / slabCols) * roofWidth;
        const jitterX = Math.sin(r * 13 + c * 7) * 0.04;
        const jitterY = Math.cos(r * 5 + c * 11) * 0.018;

        dummy.position.set(xOff + jitterX, yOff + jitterY, zOff);
        dummy.rotation.set(side * (slopeAng - 0.06), (Math.sin(r + c * 3) - 0.5) * 0.08, 0);
        dummy.scale.set(
          (roofWidth / slabCols) * (0.94 + Math.sin(c * 9 + r) * 0.14),
          0.95 + Math.cos(c * 4 + r) * 0.35,
          (slopeLen / slabRows) * 1.36
        );
        dummy.updateMatrix();
        slateInst.setMatrixAt(sIdx, dummy.matrix);

        const tone = 0.78 + ((r * 17 + c * 31) % 10) * 0.036;
        sColor.setRGB(tone, tone * 1.01, tone * 1.03);
        slateInst.setColorAt(sIdx, sColor);
        sIdx++;
      }
    }
  }
  slateInst.count = sIdx;
  slateInst.instanceMatrix.needsUpdate = true;
  if (slateInst.instanceColor) slateInst.instanceColor.needsUpdate = true;
  slateInst.computeBoundingSphere();
  chalet.add(slateInst);

  // Heavy Stone Ridge Slabs
  const ridgeCap = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(roofWidth + 0.1, 0.16, 0.58)),
    mats.slateShingles
  );
  ridgeCap.position.y = 1.32 + cabinH + roofH + 0.24;
  chalet.add(ridgeCap);

  // 4. Multi-Course 3D Stacked Fieldstone Chimney (matching photo's iconic weathered stone stack!)
  const chimney = buildStackedStoneColumn(
    1.18,
    4.1,
    1.18,
    12,
    mats.alpineStoneChimney,
    mats.charredTimberFrame,
    mats.slateShingles,
    geos,
    99,
    isSoftwareGl
  );
  chimney.position.set(-1.35, 3.25, 1.05);
  chalet.add(chimney);

  // 5. Recessed 6-Pane Glazed Windows, Louvered Timber Shutters & Bursting Alpine Flower Boxes
  const shutterMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x6b3e1f, roughness: 0.78 })
  );
  for (const wx of [-1.25, 1.35]) {
    const win = buildDetailedWindow(
      1.32,
      1.05,
      mats.charredTimberFrame,
      mats.windowGlass,
      mats.wroughtIron,
      geos,
      localMats,
      {
        shutters: true,
        shutterMat,
        flowerBox: true,
        flowerColors: [0xe11d48, 0xf43f5e, 0xd946ef],
        panesX: 3,
        panesY: 2,
        isSoftwareGl,
      }
    );
    win.position.set(wx, 2.8, cabinD * 0.5 + 0.08);
    chalet.add(win);
  }

  // West Gable Entrance Door + Flower Box Under Side Window
  const sideWin = buildDetailedWindow(
    0.95,
    0.85,
    mats.charredTimberFrame,
    mats.windowGlass,
    mats.wroughtIron,
    geos,
    localMats,
    {
      shutters: false,
      flowerBox: true,
      flowerColors: [0xf43f5e, 0xc026d3],
      panesX: 2,
      panesY: 2,
      isSoftwareGl,
    }
  );
  sideWin.rotation.y = -Math.PI / 2;
  sideWin.position.set(-cabinW * 0.5 - 0.08, 3.35, -1.15);
  chalet.add(sideWin);

  const plankDoor = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(0.14, 1.98, 1.02)),
    shutterMat
  );
  plankDoor.position.set(-cabinW * 0.5 - 0.04, 2.34, 0.85);
  chalet.add(plankDoor);

  // Foreground Stacked Flat Slate Garden Terrace Bench & Stone Steps (visible bottom-right in photo!)
  const stoneSlabStep = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(1.45, 1.55, 0.16, 9)),
    mats.slateShingles
  );
  stoneSlabStep.position.set(3.2, 0.25, 4.6);
  root.add(stoneSlabStep);

  // 6. Diagonal Foreground Split-Plank Alpine Fence + Boulders + Meadow Wildflowers + Conifer Forest
  const fence = buildTimberFence(
    [
      [-9.5, 6.2],
      [-5.6, 6.8],
      [-1.5, 7.2],
      [2.6, 7.4],
      [6.8, 7.1],
      [10.8, 6.4],
    ],
    swissMeadowHeight,
    mats.sunWeatheredLarch,
    geos,
    isSoftwareGl
  );
  root.add(fence);

  const boulders = buildBoulderCluster(
    [
      { x: 5.2, z: 4.5, rx: 0.72, ry: 0.45, rz: 0.6 },
      { x: -5.8, z: 4.2, rx: 0.85, ry: 0.55, rz: 0.72 },
      { x: 8.6, z: -2.2, rx: 0.9, ry: 0.6, rz: 0.82 },
    ],
    swissMeadowHeight,
    mats.alpineStoneChimney,
    geos,
    77,
    isSoftwareGl
  );
  root.add(boulders);

  const vegetation = buildMeadowVegetation(
    { minR: 5.6, maxR: 26, countGrass: 420, countFlowers: 110 },
    swissMeadowHeight,
    geos,
    localMats,
    {
      grassColors: [0x3d6924, 0x7ba338],
      flowerColors: [0xc026d3, 0xd946ef, 0xe11d48, 0xfbbf24],
      seed: 44,
    }
  );
  root.add(vegetation);

  const forestSpots: { x: number; z: number; scale: number }[] = [
    { x: 10.2, z: 4.2, scale: 1.05 },
    { x: 13.8, z: -3.5, scale: 1.2 },
    { x: 16.5, z: 1.5, scale: 0.95 },
    { x: -13.5, z: -9.5, scale: 1.15 },
    { x: -19.5, z: -2.5, scale: 1.25 },
    { x: -25.0, z: -18.0, scale: 1.3 },
    { x: 18.0, z: -16.5, scale: 1.2 },
    { x: -9.0, z: -24.0, scale: 1.1 },
    { x: 5.5, z: -27.5, scale: 1.25 },
    { x: -29.0, z: 8.5, scale: 1.0 },
    { x: 24.0, z: 9.5, scale: 1.1 },
    { x: 21.5, z: -26.0, scale: 1.35 },
    { x: -18.0, z: -31.0, scale: 1.2 },
    { x: 30.0, z: -6.0, scale: 1.1 },
    { x: -34.0, z: -9.0, scale: 1.15 },
    { x: 14.0, z: 14.0, scale: 0.9 },
  ];
  root.add(
    buildConiferForest(
      forestSpots,
      swissMeadowHeight,
      mats.barkWood,
      mats.foliageCanopy,
      geos,
      isSoftwareGl,
      202
    )
  );

  // Chimney Smoke Plumes & Drifting Alpine Cloud Mist
  const smokePuffs: THREE.Sprite[] = [];
  for (let s = 0; s < 7; s++) {
    const sm = trackMat(
      localMats,
      new THREE.SpriteMaterial({
        map: mats.mistSpriteTex,
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    const sp = new THREE.Sprite(sm);
    sp.position.set(-1.35, 7.9 + s * 1.1, 1.05);
    sp.scale.set(1.0 + s * 0.45, 0.8 + s * 0.35, 1);
    chalet.add(sp);
    smokePuffs.push(sp);
  }

  const alpineMist = createMistSystem(
    20,
    98,
    80,
    12,
    26,
    [10, 22],
    localMats,
    mats.mistSpriteTex,
    0xf8fafc,
    0.22
  );
  alpineMist.group.position.z = -38;
  root.add(alpineMist.group);

  const hearthLight = new THREE.PointLight(0xffb74d, 1.8, 22, 1.4);
  hearthLight.position.set(0, 3.0, 5.2);
  chalet.add(hearthLight);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(10.8, 6.0, 14.8),
    defaultTarget: new THREE.Vector3(0, 3.2, 0),
    minDistance: 5.5,
    maxDistance: 66,
    update: (elapsed, _dt, env) => {
      alpineMist.update(elapsed);
      for (let i = 0; i < smokePuffs.length; i++) {
        const sp = smokePuffs[i];
        const cycle = (elapsed * 0.28 + i / smokePuffs.length) % 1;
        sp.position.y = 7.75 + cycle * 6.5;
        sp.position.x = -1.35 + cycle * 2.1 + Math.sin(elapsed * 0.9 + i) * 0.25;
        sp.position.z = 1.05 + Math.cos(elapsed * 0.7 + i) * 0.3;
        sp.scale.setScalar(0.85 + cycle * 2.3);
        sp.material.opacity = 0.32 * (1 - cycle);
      }
      mats.windowGlass.emissiveIntensity = 0.16 + env.duskGlow * 1.45;
      hearthLight.intensity = 1.0 + env.duskGlow * 18;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

function pallozaGroundHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  let h = fbm2D(x * 0.04, z * 0.04, 4, 2, 0.5, 51) * 4.5 - z * 0.06;
  if (dist < 10.5) {
    h = THREE.MathUtils.lerp(h, 0.15, Math.pow(1 - dist / 10.5, 1.3));
  }
  return h;
}

/* --------------------------------------------------------------------------
 * 3. PALLOZA (Os Ancares Highlands, Northwest Spain)
 * -------------------------------------------------------------------------- */
export function buildPalloza(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(195, 195, 80, 80)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, pallozaGroundHeight(x, z));
  }
  terrainGeo.computeVertexNormals();
  const ground = new THREE.Mesh(terrainGeo, mats.alpineMeadowGrass);
  ground.receiveShadow = true;
  root.add(ground);

  const palloza = new THREE.Group();
  palloza.position.y = 0.15;
  root.add(palloza);

  // Thick Oval Dry-Stone Granite Wall Base + Projecting 3D Rubble Boulders Around Perimeter
  const wallGeo = trackGeo(geos, new THREE.CylinderGeometry(5.05, 5.38, 2.35, 36));
  const wall = new THREE.Mesh(wallGeo, mats.galicianGranite);
  wall.scale.set(1.22, 1, 0.96);
  wall.position.y = 1.18;
  wall.castShadow = !isSoftwareGl;
  wall.receiveShadow = true;
  palloza.add(wall);

  // Sculpted 3D Projecting Foundation Granite Buttress Stones
  const stoneGeo = trackGeo(geos, new THREE.DodecahedronGeometry(0.42, 1));
  const wallStones = new THREE.InstancedMesh(stoneGeo, mats.galicianGranite, 44);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 44; i++) {
    const ang = (i / 44) * Math.PI * 2;
    const row = i % 2;
    const rx = Math.cos(ang) * 5.26 * 1.22;
    const rz = Math.sin(ang) * 5.26 * 0.96;
    dummy.position.set(rx, 0.42 + row * 0.65, rz);
    dummy.rotation.set(i * 0.7, ang, i * 0.4);
    dummy.scale.set(1.2, 0.75, 0.95);
    dummy.updateMatrix();
    wallStones.setMatrixAt(i, dummy.matrix);
  }
  wallStones.instanceMatrix.needsUpdate = true;
  wallStones.computeBoundingSphere();
  palloza.add(wallStones);

  // Deep Multi-Tiered Rye-Straw Thatch Roof ("Colmo") with Heavy Projecting Overhang Eaves
  for (let tier = 0; tier < 3; tier++) {
    const tOffset = tier * 0.18;
    const roofPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const r = (6.15 - tier * 0.35) * Math.pow(1 - t, 0.84);
      const y = 1.9 + tier * 0.55 + Math.sin(t * Math.PI * 0.45) * (4.95 - tier * 0.4);
      roofPts.push(new THREE.Vector2(Math.max(0.08, r), y));
    }
    const roofGeo = trackGeo(geos, new THREE.LatheGeometry(roofPts, 42));
    const roof = new THREE.Mesh(roofGeo, mats.ryeStrawThatch);
    roof.scale.set(1.22, 1, 0.96);
    roof.position.y = tOffset;
    roof.castShadow = !isSoftwareGl;
    roof.receiveShadow = true;
    palloza.add(roof);
  }

  // Traditional Hazel Wind Hold-Down Poles ("Cangos") Crossing the Thatch Crest + Weight Stones
  const poleGeo = trackGeo(geos, new THREE.CylinderGeometry(0.045, 0.055, 3.2, 6));
  for (let p = -3; p <= 3; p++) {
    for (const side of [-1, 1]) {
      const pole = new THREE.Mesh(poleGeo, mats.barkWood);
      pole.position.set(p * 0.55, 6.25, side * 0.82);
      pole.rotation.x = side * 0.55;
      palloza.add(pole);
    }
  }
  const capRing = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.52, 0.78, 0.52, 12)),
    mats.galicianGranite
  );
  capRing.position.y = 7.05;
  palloza.add(capRing);

  // Heavy Oak Lintel Stone Portal + Studded Plank Door with Iron Hinges + Recessed Glazed Window
  const woodDoorMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.88 })
  );
  const frameStone = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(2.25, 2.25, 0.85)),
    mats.galicianGranite
  );
  frameStone.position.set(0, 1.12, 4.9);
  palloza.add(frameStone);

  const oakDoor = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(1.28, 1.78, 0.25)),
    woodDoorMat
  );
  oakDoor.position.set(0, 0.92, 5.26);
  palloza.add(oakDoor);

  for (const hy of [0.45, 1.35]) {
    const hinge = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(0.75, 0.07, 0.28)),
      mats.wroughtIron
    );
    hinge.position.set(-0.22, hy, 5.28);
    palloza.add(hinge);
  }

  const win = buildDetailedWindow(
    0.72,
    0.6,
    mats.charredTimberFrame,
    mats.windowGlass,
    mats.wroughtIron,
    geos,
    localMats,
    { panesX: 2, panesY: 2, isSoftwareGl }
  );
  win.position.set(2.9, 1.38, 4.4);
  win.rotation.y = 0.48;
  palloza.add(win);

  // Dry-Stone Retaining Pasture Wall & Galician Mountain Grass/Fern Vegetation
  const wallBoulders = [];
  for (let i = 0; i < 16; i++) {
    const ang = -0.8 + i * 0.14;
    wallBoulders.push({
      x: Math.sin(ang) * 10.6,
      z: Math.cos(ang) * 9.5,
      rx: 0.68,
      ry: 0.42,
      rz: 0.55,
    });
  }
  root.add(
    buildBoulderCluster(
      wallBoulders,
      pallozaGroundHeight,
      mats.galicianGranite,
      geos,
      55,
      isSoftwareGl
    )
  );
  root.add(
    buildMeadowVegetation(
      { minR: 6.2, maxR: 25, countGrass: 380, countFlowers: 65 },
      pallozaGroundHeight,
      geos,
      localMats,
      { grassColors: [0x3d6826, 0x779e3c], flowerColors: [0xfacc15, 0xc026d3], seed: 88 }
    )
  );

  // Misty Oak & Chestnut Mountain Wood
  const grove = buildConiferForest(
    [
      { x: -12, z: -9, scale: 1.1 },
      { x: 13, z: -8, scale: 1.05 },
      { x: -16, z: 7, scale: 0.95 },
      { x: 15, z: 8, scale: 1.15 },
    ],
    pallozaGroundHeight,
    mats.barkWood,
    mats.foliageCanopy,
    geos,
    isSoftwareGl,
    303
  );
  root.add(grove);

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
    sp.position.set(0, 7.2 + i, 0);
    palloza.add(sp);
    smokePuffs.push(sp);
  }

  const mist = createMistSystem(
    18,
    90,
    80,
    1.2,
    6.5,
    [8, 16],
    localMats,
    mats.mistSpriteTex,
    0xf1f5f9,
    0.22
  );
  root.add(mist.group);

  const doorGlow = new THREE.PointLight(0xffb74d, 1.5, 22, 1.4);
  doorGlow.position.set(0, 1.9, 6.2);
  root.add(doorGlow);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(12, 6.8, 15.8),
    defaultTarget: new THREE.Vector3(0, 3.2, 0),
    minDistance: 6.5,
    maxDistance: 68,
    update: (elapsed, _dt, env) => {
      mist.update(elapsed);
      for (let i = 0; i < smokePuffs.length; i++) {
        const sp = smokePuffs[i];
        const cyc = (elapsed * 0.22 + i / smokePuffs.length) % 1;
        sp.position.y = 7.1 + cyc * 5.2;
        sp.position.x = Math.sin(elapsed * 0.6 + i) * 0.7 + cyc * 1.2;
        sp.scale.setScalar(1.0 + cyc * 2.5);
        sp.material.opacity = 0.28 * (1 - cyc);
      }
      mats.windowGlass.emissiveIntensity = 0.16 + env.duskGlow * 1.45;
      doorGlow.intensity = 1.0 + env.duskGlow * 16;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 5. TRULLI HOUSE (Alberobello, Apulia, Italy)
 * -------------------------------------------------------------------------- */
export function buildTrulliHouse(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const ground = new THREE.Mesh(
    trackGeo(geos, new THREE.CircleGeometry(145, 72)).rotateX(-Math.PI / 2),
    mats.cobbleCourtyard
  );
  ground.receiveShadow = true;
  root.add(ground);

  const trulliGroup = new THREE.Group();
  root.add(trulliGroup);

  const woodDoorMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x3f5d45, roughness: 0.78 })
  );

  // Cluster of Linked Apulian Trulli Limestone Cones with Stepped Stone Slab Rings + Pinnacles
  const cones = [
    { x: 0, z: 0, w: 4.8, hWall: 2.85, hCone: 3.6 },
    { x: -3.6, z: 0.45, w: 3.3, hWall: 2.45, hCone: 2.75 },
    { x: 3.7, z: 0.25, w: 3.45, hWall: 2.55, hCone: 2.85 },
    { x: 0.3, z: -3.2, w: 3.2, hWall: 2.45, hCone: 2.65 },
  ];

  cones.forEach((c) => {
    // Low stone plinth + thick whitewashed wall
    const plinth = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(c.w + 0.18, 0.32, c.w + 0.18)),
      mats.galicianGranite
    );
    plinth.position.set(c.x, 0.16, c.z);
    trulliGroup.add(plinth);

    const baseWall = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(c.w, c.hWall, c.w)),
      mats.whitewashLime
    );
    baseWall.position.set(c.x, c.hWall * 0.5, c.z);
    baseWall.castShadow = !isSoftwareGl;
    baseWall.receiveShadow = true;
    trulliGroup.add(baseWall);

    // Cornice Stone Drip Ring Around Eaves
    const cornice = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(c.w + 0.26, 0.16, c.w + 0.26)),
      mats.whitewashLime
    );
    cornice.position.set(c.x, c.hWall - 0.05, c.z);
    trulliGroup.add(cornice);

    // Inner Corbelled Cone + 12 Actual Stepped Stone Ring Courses ("Chiancarelle")!
    const rCone = c.w * 0.58;
    const conePts: THREE.Vector2[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      conePts.push(new THREE.Vector2(Math.max(0.12, rCone * (1 - t * 0.92)), t * c.hCone));
    }
    const cone = new THREE.Mesh(
      trackGeo(geos, new THREE.LatheGeometry(conePts, 32)),
      mats.trulliStoneRoof
    );
    cone.position.set(c.x, c.hWall - 0.08, c.z);
    cone.castShadow = !isSoftwareGl;
    cone.receiveShadow = true;
    trulliGroup.add(cone);

    for (let ring = 0; ring < 10; ring++) {
      const t = ring / 10;
      const rr = rCone * (1 - t * 0.88);
      const ry = c.hWall + t * c.hCone * 0.92;
      const slabRing = new THREE.Mesh(
        trackGeo(geos, new THREE.CylinderGeometry(rr * 0.96, rr + 0.06, 0.14, 18)),
        mats.trulliStoneRoof
      );
      slabRing.position.set(c.x, ry, c.z);
      slabRing.castShadow = !isSoftwareGl;
      slabRing.receiveShadow = true;
      trulliGroup.add(slabRing);
    }

    // Authentic Multi-Part Sculpted Whitewashed Pinnacolo Finial (Disc + Sphere + Cone)
    const pinPts = [
      new THREE.Vector2(0.32, 0),
      new THREE.Vector2(0.34, 0.12),
      new THREE.Vector2(0.12, 0.18),
      new THREE.Vector2(0.24, 0.34),
      new THREE.Vector2(0.22, 0.5),
      new THREE.Vector2(0.05, 0.68),
      new THREE.Vector2(0.0, 0.72),
    ];
    const pin = new THREE.Mesh(
      trackGeo(geos, new THREE.LatheGeometry(pinPts, 14)),
      mats.whitewashLime
    );
    pin.position.set(c.x, c.hWall + c.hCone - 0.05, c.z);
    trulliGroup.add(pin);
  });

  // Recessed Arched Stone Portal + Paneled Wooden Door + Glazed Shutter Windows
  const archPortalGeo = trackGeo(geos, createRomanArchBayGeometry(2.5, 2.85, 0.5, 1.4, 2.2));
  const archPortal = new THREE.Mesh(archPortalGeo, mats.whitewashLime);
  archPortal.position.set(0, 0, 2.48);
  archPortal.castShadow = !isSoftwareGl;
  trulliGroup.add(archPortal);

  const frontDoor = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(1.3, 2.1, 0.18)),
    woodDoorMat
  );
  frontDoor.position.set(0, 1.05, 2.4);
  trulliGroup.add(frontDoor);

  for (const wx of [-3.6, 3.7]) {
    const sideWin = buildDetailedWindow(
      0.88,
      1.05,
      woodDoorMat,
      mats.windowGlass,
      mats.wroughtIron,
      geos,
      localMats,
      {
        shutters: true,
        shutterMat: woodDoorMat,
        flowerBox: true,
        flowerColors: [0xe11d48, 0xf43f5e],
        panesX: 2,
        panesY: 2,
        isSoftwareGl,
      }
    );
    sideWin.position.set(wx, 1.48, 2.15);
    trulliGroup.add(sideWin);
  }

  // Whitewashed Stone Chimney Rising Next to Main Dome
  const chimney = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(0.78, 4.45, 0.78)),
    mats.whitewashLime
  );
  chimney.position.set(2.35, 2.22, 1.55);
  chimney.castShadow = !isSoftwareGl;
  trulliGroup.add(chimney);

  const chimneyCap = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(0.95, 0.14, 0.95)),
    mats.trulliStoneRoof
  );
  chimneyCap.position.set(2.35, 4.5, 1.55);
  trulliGroup.add(chimneyCap);

  // Low Dry-Stone Mediterranean Courtyard Wall & Terracotta Pots With Olive Shrubs
  root.add(
    buildBoulderCluster(
      [
        { x: -6.2, z: 3.4, rx: 0.75, ry: 0.42, rz: 0.65 },
        { x: -5.4, z: 3.9, rx: 0.68, ry: 0.4, rz: 0.55 },
        { x: 6.1, z: 3.2, rx: 0.72, ry: 0.44, rz: 0.62 },
        { x: 5.4, z: 3.8, rx: 0.65, ry: 0.38, rz: 0.55 },
      ],
      () => 0,
      mats.trulliStoneRoof,
      geos,
      62,
      isSoftwareGl
    )
  );

  const terraMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: 0.85 })
  );
  const redBloomMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.78 })
  );
  const bushGeo = trackGeo(geos, createOrganicCanopyGeometry(0.42, 0.72, 1.9, 2));
  for (const [px, pz] of [
    [-2.1, 3.1],
    [2.1, 3.1],
    [-4.8, 2.3],
    [5.0, 2.2],
  ]) {
    const pot = new THREE.Mesh(
      trackGeo(geos, new THREE.CylinderGeometry(0.32, 0.22, 0.48, 12)),
      terraMat
    );
    pot.position.set(px, 0.24, pz);
    trulliGroup.add(pot);

    const shrub = new THREE.Mesh(bushGeo, mats.foliageCanopy);
    shrub.position.set(px, 0.75, pz);
    trulliGroup.add(shrub);

    for (let f = 0; f < 3; f++) {
      const flower = new THREE.Mesh(
        trackGeo(geos, new THREE.DodecahedronGeometry(0.11, 0)),
        redBloomMat
      );
      flower.position.set(px + (f - 1) * 0.14, 0.88 + (f % 2) * 0.08, pz + 0.16);
      trulliGroup.add(flower);
    }
  }

  // Olive Grove Around Courtyard Outskirts
  const oliveTrunkGeo = trackGeo(geos, new THREE.CylinderGeometry(0.2, 0.36, 2.4, 8));
  oliveTrunkGeo.translate(0, 1.2, 0);
  const oliveCrownGeo = trackGeo(geos, createOrganicCanopyGeometry(1.85, 0.76, 4.1, 2));
  oliveCrownGeo.translate(0, 2.75, 0);
  for (const [ox, oz] of [
    [-11, -7],
    [12, -8],
    [-13, 8],
    [13, 9],
  ]) {
    const tr = new THREE.Mesh(oliveTrunkGeo, mats.barkWood);
    const cr = new THREE.Mesh(oliveCrownGeo, mats.foliageCanopy);
    const g = new THREE.Group();
    g.position.set(ox, 0, oz);
    cr.castShadow = !isSoftwareGl;
    g.add(tr, cr);
    root.add(g);
  }

  const birds = createBirdsFlock(6, geos, localMats, 0x334155);
  birds.group.position.set(0, -4, 0);
  root.add(birds.group);

  const lantern = new THREE.PointLight(0xffb74d, 1.5, 24, 1.4);
  lantern.position.set(0, 2.3, 3.3);
  root.add(lantern);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(10.5, 6.2, 14.5),
    defaultTarget: new THREE.Vector3(0, 2.5, 0),
    minDistance: 6,
    maxDistance: 62,
    update: (elapsed, _dt, env) => {
      birds.update(elapsed);
      mats.windowGlass.emissiveIntensity = 0.16 + env.duskGlow * 1.45;
      lantern.intensity = 1.2 + env.duskGlow * 18;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}
