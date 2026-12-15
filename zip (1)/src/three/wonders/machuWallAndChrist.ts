import * as THREE from 'three';
import { fbm2D } from '../noise';
import { WonderMaterialLibrary } from '../wonderTextures';
import {
  _dummy,
  createBirdsFlock,
  createFresnelWaterMaterial,
  createMistSystem,
  createOrganicCanopyGeometry,
  createRomanArchBayGeometry,
  trackGeo,
  trackMat,
  WonderDioramaRuntime,
} from './shared';

/* --------------------------------------------------------------------------
 * 5. MACHU PICCHU (Cusco Region, Peru)
 * -------------------------------------------------------------------------- */
export function buildMachuPicchu(
  mats: WonderMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  // High-Resolution Andean Granite Ridge + Huayna Picchu Peak + Urubamba Gorge Drop-off
  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(210, 210, 96, 96)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const saddleDist = Math.hypot(x * 0.92, z * 0.72);
    const huaynaDist = Math.hypot(x - 3.5, z + 42);
    const huchuyDist = Math.hypot(x - 19, z + 33);
    const machuPeakDist = Math.hypot(x + 16, z - 50);

    const huayna = 35 * Math.exp(-(huaynaDist * huaynaDist) / 390);
    const huchuy = 19 * Math.exp(-(huchuyDist * huchuyDist) / 220);
    const southPeak = 24 * Math.exp(-(machuPeakDist * machuPeakDist) / 520);
    const citadelRidge = 9.0 * Math.exp(-(saddleDist * saddleDist) / 760);

    const ridgeNoise =
      fbm2D(x * 0.045, z * 0.045, 4, 2.05, 0.52, 41) * 5.2 +
      Math.abs(fbm2D(x * 0.11, z * 0.11, 2, 2.0, 0.5, 77)) * 2.1;

    // Dramatic gorge plunge around the river bend on W/N/E sides
    const canyonDrop = saddleDist > 25 ? -(saddleDist - 25) * 0.52 : 0;

    let h =
      citadelRidge +
      huayna +
      huchuy +
      southPeak +
      ridgeNoise * (0.35 + Math.min(1.0, saddleDist / 28)) +
      canyonDrop;

    if (Math.hypot(x, z) < 13.5) {
      h = THREE.MathUtils.lerp(h, 8.2, 1 - Math.hypot(x, z) / 13.5);
    }
    pos.setY(i, h);
  }
  terrainGeo.computeVertexNormals();

  const terrain = new THREE.Mesh(terrainGeo, mats.andeanGranite);
  terrain.receiveShadow = true;
  terrain.castShadow = !isSoftwareGl;
  root.add(terrain);

  // Urubamba River Winding Far Below in the Canyon Valley
  const urubambaMat = trackMat(
    localMats,
    createFresnelWaterMaterial({
      deepHex: '#0d3b38',
      shallowHex: '#236e66',
      skyHex: '#cbd5e1',
      opacity: 0.94,
    })
  );
  const urubambaRiver = new THREE.Mesh(
    trackGeo(geos, new THREE.RingGeometry(48, 66, 64, 1, -Math.PI * 0.15, Math.PI * 1.45)).rotateX(
      -Math.PI / 2
    ),
    urubambaMat
  );
  urubambaRiver.position.set(0, -14.5, -16);
  root.add(urubambaRiver);

  // Contoured Agricultural Inca Stone Terraces Stepping Up the Ridge
  for (let t = 0; t < 8; t++) {
    const y = 2.8 + t * 0.7;
    const width = 20.5 - t * 1.35;
    const zPos = 15.2 - t * 1.62;

    const wall = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(width, 0.86, 1.55)),
      mats.incaAshlar
    );
    wall.position.set(1.2, y, zPos);
    wall.castShadow = !isSoftwareGl;
    wall.receiveShadow = true;
    root.add(wall);

    const grassTop = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(width - 0.14, 0.15, 1.36)),
      mats.incaTerraceGrass
    );
    grassTop.position.set(1.2, y + 0.48, zPos);
    grassTop.receiveShadow = true;
    root.add(grassTop);
  }

  // Principal Sacred Plaza Lawn
  const plaza = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(11.8, 0.36, 13.5)),
    mats.incaTerraceGrass
  );
  plaza.position.set(-1.5, 8.26, -1.5);
  plaza.receiveShadow = true;
  root.add(plaza);

  // Authentic Inca Trapezoidal Gabled Ashlar Stone Wayranas with Textured Ichú Thatch Roofs
  const darkDoorMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.95 })
  );

  const buildIncaStructure = (
    hx: number,
    hy: number,
    hz: number,
    w: number,
    h: number,
    d: number,
    ry = 0,
    thatched = true
  ) => {
    const g = new THREE.Group();
    g.position.set(hx, hy, hz);
    g.rotation.y = ry;

    // Slight trapezoidal inward batter profile via ExtrudeGeometry along depth
    const gableH = thatched ? h * 0.65 : 0;
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-w * 0.5, 0);
    wallShape.lineTo(w * 0.5, 0);
    wallShape.lineTo(w * 0.46, h);
    if (thatched) wallShape.lineTo(0, h + gableH);
    wallShape.lineTo(-w * 0.46, h);
    wallShape.closePath();

    const wallsGeo = trackGeo(
      geos,
      new THREE.ExtrudeGeometry(wallShape, { depth: d, bevelEnabled: false })
    );
    wallsGeo.translate(0, 0, -d * 0.5);
    const walls = new THREE.Mesh(wallsGeo, mats.incaAshlar);
    walls.castShadow = !isSoftwareGl;
    walls.receiveShadow = true;
    g.add(walls);

    // Authentic Trapezoidal Inca Doorway Niche on front side
    const door = new THREE.Mesh(
      trackGeo(geos, new THREE.CylinderGeometry(0.28, 0.42, h * 0.62, 4)).rotateY(Math.PI / 4),
      darkDoorMat
    );
    door.scale.set(1, 1, 0.25);
    door.position.set(0, h * 0.31, d * 0.5 + 0.02);
    g.add(door);

    if (thatched) {
      const slopeLen = Math.hypot(w * 0.55, gableH + 0.15);
      const slopeAng = Math.atan2(gableH, w * 0.5);
      for (const side of [-1, 1]) {
        const panel = new THREE.Mesh(
          trackGeo(geos, new THREE.BoxGeometry(slopeLen, 0.16, d + 0.55)),
          mats.ichuThatch
        );
        panel.position.set(side * (w * 0.25), h + gableH * 0.48, 0);
        panel.rotation.z = side * -slopeAng;
        panel.castShadow = !isSoftwareGl;
        g.add(panel);
      }
    }
    root.add(g);
  };

  buildIncaStructure(-8.4, 8.35, -3.2, 3.3, 2.1, 5.6, 0.1, true);
  buildIncaStructure(-8.2, 8.35, 3.6, 3.1, 2.0, 4.8, -0.05, true);
  buildIncaStructure(5.8, 8.25, -5.0, 4.2, 2.2, 3.5, 0.25, true);
  buildIncaStructure(6.2, 8.25, 0.6, 3.6, 2.1, 4.9, -0.15, true);
  buildIncaStructure(-2.5, 8.3, -9.8, 5.6, 2.4, 3.1, 0.0, false); // Temple of Three Windows

  // Curved Torreón (Temple of the Sun) Built on Natural Granite Outcrop
  const torreon = new THREE.Mesh(
    trackGeo(
      geos,
      new THREE.CylinderGeometry(2.35, 2.52, 2.75, 24, 1, false, 0, Math.PI * 1.48)
    ),
    mats.incaAshlar
  );
  torreon.position.set(5.4, 9.6, 4.9);
  torreon.castShadow = !isSoftwareGl;
  root.add(torreon);

  // Intihuatana Astronomical Mound & Carved Sun-Dial Pillar
  const intiBase = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(2.2, 3.1, 2.2, 8)),
    mats.incaAshlar
  );
  intiBase.position.set(-5.8, 9.4, -10.5);
  root.add(intiBase);

  const intiPillar = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(0.68, 1.2, 0.68)),
    mats.incaAshlar
  );
  intiPillar.position.set(-5.8, 10.95, -10.5);
  root.add(intiPillar);

  // Scattered High-Andean Cloud-Forest Foliage Clusters along lower cliff flanks
  const shrubGeo = trackGeo(geos, createOrganicCanopyGeometry(1.3, 0.72, 2.8, 2));
  const shrubSpots: [number, number, number][] = [
    [-16, 4.8, -14],
    [16, 4.5, -16],
    [-19, 3.2, 8],
    [18, 3.4, 10],
    [-11, 12.2, -32],
    [14, 13.0, -34],
  ];
  shrubSpots.forEach(([sx, sy, sz], i) => {
    const s = new THREE.Mesh(shrubGeo, mats.foliageCanopy);
    s.position.set(sx, sy, sz);
    s.scale.setScalar(0.95 + (i % 3) * 0.35);
    root.add(s);
  });

  // Animated Grazing Llamas
  const llamaMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.9 })
  );
  const llamas: { group: THREE.Group; baseY: number; phase: number }[] = [];
  const llamaSpots: [number, number, number][] = [
    [-1.5, 8.45, 1.5],
    [1.8, 8.45, -1.2],
    [0.2, 8.45, 4.0],
    [-3.2, 7.1, 10.2],
    [4.1, 6.4, 11.8],
  ];
  llamaSpots.forEach(([lx, ly, lz], i) => {
    const lg = new THREE.Group();
    lg.position.set(lx, ly, lz);
    lg.rotation.y = i * 1.3;

    const torso = new THREE.Mesh(
      trackGeo(geos, new THREE.CapsuleGeometry(0.22, 0.5, 6, 10)).rotateX(Math.PI / 2),
      llamaMat
    );
    torso.position.y = 0.56;
    lg.add(torso);

    const neck = new THREE.Mesh(
      trackGeo(geos, new THREE.CylinderGeometry(0.1, 0.14, 0.6, 10)),
      llamaMat
    );
    neck.position.set(0, 0.92, 0.34);
    lg.add(neck);

    const head = new THREE.Mesh(
      trackGeo(geos, new THREE.CapsuleGeometry(0.09, 0.16, 4, 8)).rotateX(Math.PI / 2),
      llamaMat
    );
    head.position.set(0, 1.2, 0.44);
    lg.add(head);

    for (const [legX, legZ] of [
      [-0.13, -0.3],
      [0.13, -0.3],
      [-0.13, 0.3],
      [0.13, 0.3],
    ]) {
      const leg = new THREE.Mesh(
        trackGeo(geos, new THREE.CylinderGeometry(0.045, 0.04, 0.42, 6)),
        llamaMat
      );
      leg.position.set(legX, 0.21, legZ);
      lg.add(leg);
    }
    root.add(lg);
    llamas.push({ group: lg, baseY: ly, phase: i * 1.7 });
  });

  // Cloud-Forest Valley Mist
  const valleyMist = createMistSystem(
    26,
    105,
    105,
    2.5,
    17,
    [9, 19],
    localMats,
    mats.mistSpriteTex,
    0xe2e8f0,
    0.25
  );
  root.add(valleyMist.group);

  const condors = createBirdsFlock(5, geos, localMats, 0x1e293b);
  condors.group.position.set(2, 11, -18);
  root.add(condors.group);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(26, 21, 29),
    defaultTarget: new THREE.Vector3(0, 9.6, -5),
    minDistance: 9,
    maxDistance: 94,
    update: (elapsed, _dt, env) => {
      urubambaMat.uniforms.uTime.value = elapsed * 1.25;
      urubambaMat.uniforms.uSunDir.value.copy(env.sunDir);
      valleyMist.update(elapsed);
      condors.update(elapsed);
      for (let i = 0; i < llamas.length; i++) {
        const l = llamas[i];
        l.group.rotation.y += Math.sin(elapsed * 0.4 + l.phase) * 0.0025;
        l.group.position.y = l.baseY + Math.abs(Math.sin(elapsed * 1.4 + l.phase)) * 0.03;
      }
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 6. GREAT WALL OF CHINA (Jinshanling / Mutianyu Mountain Ridge)
 * -------------------------------------------------------------------------- */
export function buildGreatWall(
  mats: WonderMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const getRidgeCenterZ = (x: number) =>
    Math.sin(x * 0.052) * 11.5 + Math.cos(x * 0.025) * 3.8;

  const getRidgeHeight = (x: number) =>
    8.5 +
    Math.sin(x * 0.068 + 0.5) * 4.4 +
    Math.cos(x * 0.032) * 2.4 +
    fbm2D(x * 0.04, 0.2, 3, 2, 0.5, 31) * 1.4;

  // Rugged Yanshan Mountain Terrain
  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(210, 210, 96, 96)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const spineZ = getRidgeCenterZ(x);
    const distFromSpine = Math.abs(z - spineZ);
    const ridgePeak = getRidgeHeight(x);

    const flankDrop = Math.pow(distFromSpine, 1.15) * 0.34;
    const secondaryHills =
      fbm2D(x * 0.032, z * 0.032, 4, 2, 0.5, 59) * 8.5 * Math.min(1, distFromSpine / 10);
    const h = ridgePeak - flankDrop + secondaryHills;
    pos.setY(i, h);
  }
  terrainGeo.computeVertexNormals();

  const terrain = new THREE.Mesh(terrainGeo, mats.andeanGranite);
  terrain.receiveShadow = true;
  terrain.castShadow = !isSoftwareGl;
  root.add(terrain);

  // Continuous Curved Extruded Stone Wall & Granite Foundation Ribbon + Paved Stepped Walkway
  const splinePts: THREE.Vector3[] = [];
  for (let x = -62; x <= 62; x += 2) {
    splinePts.push(new THREE.Vector3(x, getRidgeHeight(x), getRidgeCenterZ(x)));
  }
  const wallCurve = new THREE.CatmullRomCurve3(splinePts);

  // Profile cross-section of battered Great Wall masonry: wider granite foot, brick parapet, top deck
  const wallLengthSegs = 128;
  const stoneBasePts = wallCurve.getSpacedPoints(wallLengthSegs);

  const segGeo = trackGeo(geos, new THREE.BoxGeometry(1.42, 4.2, 2.5));
  const walkGeo = trackGeo(geos, new THREE.BoxGeometry(1.42, 0.28, 2.15));
  const merlonGeo = trackGeo(geos, new THREE.BoxGeometry(0.58, 0.72, 0.28));

  const segTransforms: THREE.Matrix4[] = [];
  const walkTransforms: THREE.Matrix4[] = [];
  const merlonTransforms: THREE.Matrix4[] = [];

  for (let i = 0; i < stoneBasePts.length - 1; i++) {
    const pA = stoneBasePts[i];
    const pB = stoneBasePts[i + 1];
    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    const dir = pB.clone().sub(pA).normalize();
    const pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.9, 0.9));
    const yaw = Math.atan2(-dir.z, dir.x);

    _dummy.position.set(mid.x, mid.y + 1.0, mid.z);
    _dummy.rotation.set(0, yaw, pitch);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    segTransforms.push(_dummy.matrix.clone());

    _dummy.position.set(mid.x, mid.y + 3.12, mid.z);
    _dummy.updateMatrix();
    walkTransforms.push(_dummy.matrix.clone());

    // Crenellated Embrasure Merlons on North & South parapet walls
    const nx = -Math.sin(yaw);
    const nz = Math.cos(yaw);
    for (const side of [-1.05, 1.05]) {
      _dummy.position.set(mid.x + nx * side, mid.y + 3.48, mid.z + nz * side);
      _dummy.updateMatrix();
      merlonTransforms.push(_dummy.matrix.clone());
    }
  }

  const wallInst = new THREE.InstancedMesh(segGeo, mats.mingBrick, segTransforms.length);
  const walkInst = new THREE.InstancedMesh(walkGeo, mats.mingStoneFlag, walkTransforms.length);
  const merlonInst = new THREE.InstancedMesh(
    merlonGeo,
    mats.mingBrick,
    merlonTransforms.length
  );
  segTransforms.forEach((m, idx) => wallInst.setMatrixAt(idx, m));
  walkTransforms.forEach((m, idx) => walkInst.setMatrixAt(idx, m));
  merlonTransforms.forEach((m, idx) => merlonInst.setMatrixAt(idx, m));
  wallInst.instanceMatrix.needsUpdate = true;
  walkInst.instanceMatrix.needsUpdate = true;
  merlonInst.instanceMatrix.needsUpdate = true;
  wallInst.castShadow = !isSoftwareGl;
  wallInst.receiveShadow = true;
  walkInst.receiveShadow = true;
  merlonInst.castShadow = !isSoftwareGl;
  root.add(wallInst, walkInst, merlonInst);

  // 3 Ming Beacon Watchtowers with Arched Masonry Openings & Sweeping Upturned Roofs
  const towerArchGeo = trackGeo(geos, createRomanArchBayGeometry(5.6, 4.6, 5.4, 1.6, 2.5));
  const beaconPlumes: THREE.Sprite[] = [];
  const towerXs = [-34, -2, 30];

  towerXs.forEach((tx, idx) => {
    const ty = getRidgeHeight(tx);
    const tz = getRidgeCenterZ(tx);
    const dirX = getRidgeCenterZ(tx + 1) - getRidgeCenterZ(tx - 1);
    const yaw = Math.atan2(-dirX, 2);

    const tower = new THREE.Group();
    tower.position.set(tx, ty + 0.6, tz);
    tower.rotation.y = yaw;

    // Vaulted Watchtower Ground Massing
    const baseBlock = new THREE.Mesh(towerArchGeo, mats.mingBrick);
    baseBlock.castShadow = !isSoftwareGl;
    baseBlock.receiveShadow = true;
    tower.add(baseBlock);

    // Upper Watchtower Battlement Gallery + Arched Windows
    const upperWall = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(5.1, 2.2, 4.8)),
      mats.mingBrick
    );
    upperWall.position.y = 5.7;
    upperWall.castShadow = !isSoftwareGl;
    tower.add(upperWall);

    // Upturned Ming Concave Swept Pagoda Roof
    const roof = new THREE.Mesh(
      trackGeo(geos, new THREE.CylinderGeometry(0.45, 4.4, 1.65, 4)).rotateY(Math.PI / 4),
      mats.mingRoofTile
    );
    roof.position.y = 7.6;
    roof.castShadow = !isSoftwareGl;
    tower.add(roof);

    // Subtle Drift Smoke Plume from Signal Brazier
    if (idx === 1) {
      for (let s = 0; s < 5; s++) {
        const sm = trackMat(
          localMats,
          new THREE.SpriteMaterial({
            map: mats.mistSpriteTex,
            color: 0xe2e8f0,
            transparent: true,
            opacity: 0.28,
            depthWrite: false,
          })
        );
        const sp = new THREE.Sprite(sm);
        sp.position.set(tx, ty + 9.2 + s * 1.4, tz);
        sp.scale.set(2.2 + s * 0.7, 1.8 + s * 0.5, 1);
        root.add(sp);
        beaconPlumes.push(sp);
      }
    }

    root.add(tower);
  });

  // Autumn & Evergreen Mountain Forest Shrubs & Trees Across Steep Ridges (Organic Blobs!)
  const treeCount = 72;
  const fTrunkGeo = trackGeo(geos, new THREE.CylinderGeometry(0.14, 0.24, 2.1, 7));
  fTrunkGeo.translate(0, 1.05, 0);
  const fCrownGeo = trackGeo(geos, createOrganicCanopyGeometry(1.55, 0.85, 6.2, 2));
  fCrownGeo.translate(0, 2.6, 0);
  const fTrunkMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.92 })
  );
  const fGreenMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x3b5c34, roughness: 0.88 })
  );
  const fAutumnMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x8f562b, roughness: 0.88 })
  );

  const trunks = new THREE.InstancedMesh(fTrunkGeo, fTrunkMat, treeCount);
  const greenCrowns = new THREE.InstancedMesh(fCrownGeo, fGreenMat, Math.ceil(treeCount * 0.65));
  const autumnCrowns = new THREE.InstancedMesh(
    fCrownGeo,
    fAutumnMat,
    treeCount - Math.ceil(treeCount * 0.65)
  );
  let gi = 0;
  let ai = 0;
  for (let i = 0; i < treeCount; i++) {
    const x = (((i * 61) % 120) - 60) * 1.0;
    const spineZ = getRidgeCenterZ(x);
    const zOff = (i % 2 === 0 ? 1 : -1) * (6.5 + (i % 7) * 4.4);
    const z = spineZ + zOff;
    const dist = Math.abs(zOff);
    const y =
      getRidgeHeight(x) -
      Math.pow(dist, 1.15) * 0.34 +
      fbm2D(x * 0.032, z * 0.032, 4, 2, 0.5, 59) * 8.5 * Math.min(1, dist / 10);

    _dummy.position.set(x, y - 0.15, z);
    _dummy.rotation.set(0, i * 1.1, 0);
    _dummy.scale.setScalar(0.8 + (i % 4) * 0.24);
    _dummy.updateMatrix();
    trunks.setMatrixAt(i, _dummy.matrix);
    if (i % 3 !== 0 && gi < greenCrowns.count) {
      greenCrowns.setMatrixAt(gi++, _dummy.matrix);
    } else if (ai < autumnCrowns.count) {
      autumnCrowns.setMatrixAt(ai++, _dummy.matrix);
    }
  }
  trunks.instanceMatrix.needsUpdate = true;
  greenCrowns.instanceMatrix.needsUpdate = true;
  autumnCrowns.instanceMatrix.needsUpdate = true;
  root.add(trunks, greenCrowns, autumnCrowns);

  const valleyMist = createMistSystem(
    22,
    115,
    80,
    -2,
    7.5,
    [10, 20],
    localMats,
    mats.mistSpriteTex,
    0xf1f5f9,
    0.19
  );
  root.add(valleyMist.group);

  const eagles = createBirdsFlock(5, geos, localMats, 0x1e293b);
  eagles.group.position.set(-2, 12, 0);
  root.add(eagles.group);

  const lanternGlow = new THREE.PointLight(0xffedd5, 0, 42, 1.4);
  lanternGlow.position.set(-2, getRidgeHeight(-2) + 8.5, getRidgeCenterZ(-2));
  root.add(lanternGlow);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(-22, 23, 30),
    defaultTarget: new THREE.Vector3(-2, 11.5, 2),
    minDistance: 9,
    maxDistance: 96,
    update: (elapsed, _dt, env) => {
      valleyMist.update(elapsed);
      eagles.update(elapsed);
      const midY = getRidgeHeight(-2);
      const midZ = getRidgeCenterZ(-2);
      for (let i = 0; i < beaconPlumes.length; i++) {
        const sp = beaconPlumes[i];
        const cycle = (elapsed * 0.35 + i * 0.2) % 1;
        sp.position.y = midY + 9.0 + cycle * 7.5;
        sp.position.x = -2 + Math.sin(elapsed * 0.8 + i) * 1.2 + cycle * 1.4;
        sp.position.z = midZ + Math.cos(elapsed * 0.7 + i) * 0.8;
        sp.material.opacity = 0.3 * (1 - cycle);
      }
      lanternGlow.intensity = env.duskGlow * 24;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 7. CHRIST THE REDEEMER (Mount Corcovado, Rio de Janeiro)
 * -------------------------------------------------------------------------- */
export function buildChristRedeemer(
  mats: WonderMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  // Mount Corcovado Granite Dome Peak
  const mountainGeo = trackGeo(geos, new THREE.PlaneGeometry(175, 175, 72, 72)).rotateX(
    -Math.PI / 2
  );
  const pos = mountainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    let h = 14.5 * Math.exp(-(dist * dist) / 480) - Math.max(0, dist - 22) * 0.45;
    h += fbm2D(x * 0.07, z * 0.07, 4, 2, 0.5, 89) * 2.6;
    if (dist < 8.5) {
      h = THREE.MathUtils.lerp(h, 13.8, 1 - dist / 8.5);
    }
    pos.setY(i, h);
  }
  mountainGeo.computeVertexNormals();
  const mountain = new THREE.Mesh(mountainGeo, mats.corcovadoGranite);
  mountain.receiveShadow = true;
  mountain.castShadow = !isSoftwareGl;
  root.add(mountain);

  // Guanabara Bay Ocean & Sugarloaf Granite Monolith Below
  const bayWaterMat = trackMat(
    localMats,
    createFresnelWaterMaterial({
      deepHex: '#0a435c',
      shallowHex: '#187c9c',
      skyHex: '#bae6fd',
      opacity: 0.94,
    })
  );
  const bayWater = new THREE.Mesh(
    trackGeo(geos, new THREE.RingGeometry(48, 170, 72)).rotateX(-Math.PI / 2),
    bayWaterMat
  );
  bayWater.position.y = -9.8;
  root.add(bayWater);

  // Iconic Sculpted Sugarloaf Mountain (Pão de Açúcar) Across the Bay
  const sugarLoafGeo = trackGeo(geos, new THREE.CylinderGeometry(2.6, 8.8, 18.5, 24));
  const sugarLoaf = new THREE.Mesh(sugarLoafGeo, mats.corcovadoGranite);
  sugarLoaf.position.set(-48, -1.5, -52);
  root.add(sugarLoaf);

  // Observation Esplanade Platform & Staircase Plaza
  const deck = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(7.2, 8.0, 0.9, 32)),
    mats.corcovadoGranite
  );
  deck.position.set(0, 14.0, 0);
  deck.receiveShadow = true;
  root.add(deck);

  // Tiered Art Deco Pedestal Base
  const pedestal = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(3.75, 4.1, 3.75)),
    mats.soapstoneMosaic
  );
  pedestal.position.set(0, 16.5, 0);
  pedestal.castShadow = !isSoftwareGl;
  root.add(pedestal);

  const pedRim = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(4.25, 0.42, 4.25)),
    mats.soapstoneMosaic
  );
  pedRim.position.set(0, 18.6, 0);
  root.add(pedRim);

  // Sculpted Art Deco Soapstone Statue of Christ the Redeemer (30m proportion)
  const statue = new THREE.Group();
  statue.position.set(0, 18.8, 0);
  root.add(statue);

  // Flowing Pleated Tunic / Robe Profile via LatheGeometry
  const robePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const r =
      t < 0.72
        ? 1.56 - t * 0.42 + Math.sin(t * 14) * 0.03
        : THREE.MathUtils.lerp(1.26, 0.94, (t - 0.72) / 0.28);
    robePts.push(new THREE.Vector2(r, t * 9.8));
  }
  const robeGeo = trackGeo(geos, new THREE.LatheGeometry(robePts, 24));
  const robe = new THREE.Mesh(robeGeo, mats.soapstoneMosaic);
  robe.scale.set(1.06, 1, 0.78);
  robe.castShadow = !isSoftwareGl;
  statue.add(robe);

  // Torso Broad Mantle Shoulders
  const torso = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(1.5, 1.15, 2.75, 16)),
    mats.soapstoneMosaic
  );
  torso.scale.set(1.18, 1, 0.75);
  torso.position.y = 10.6;
  torso.castShadow = !isSoftwareGl;
  statue.add(torso);

  // Subtle Sacred Heart Art Deco Relief Emblem
  const heart = new THREE.Mesh(
    trackGeo(geos, new THREE.SphereGeometry(0.28, 12, 10)),
    mats.soapstoneMosaic
  );
  heart.position.set(0, 10.6, 0.98);
  statue.add(heart);

  // Outstretched Pleated Draped Sleeves & Arms (28m span proportional)
  const armSleeveGeo = trackGeo(geos, new THREE.CylinderGeometry(0.68, 0.36, 5.4, 14));
  for (const side of [-1, 1]) {
    const sleeve = new THREE.Mesh(armSleeveGeo, mats.soapstoneMosaic);
    sleeve.rotation.z = side * (Math.PI / 2 - 0.04);
    sleeve.scale.set(1, 1, 0.62);
    sleeve.position.set(side * 3.7, 11.15, 0);
    sleeve.castShadow = !isSoftwareGl;
    statue.add(sleeve);

    // Tapered Mantle Sleeve Drape underneath arms
    const drapeGeo = trackGeo(geos, new THREE.ConeGeometry(0.7, 4.6, 8));
    const drape = new THREE.Mesh(drapeGeo, mats.soapstoneMosaic);
    drape.rotation.z = side * (Math.PI / 2 + 0.14);
    drape.scale.set(0.6, 1, 0.35);
    drape.position.set(side * 3.55, 10.75, 0);
    statue.add(drape);

    // Sculpted Open Hands
    const hand = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(0.74, 0.34, 0.56)),
      mats.soapstoneMosaic
    );
    hand.position.set(side * 6.55, 11.2, 0.06);
    hand.castShadow = !isSoftwareGl;
    statue.add(hand);
  }

  // Faceted Art Deco Neck & Bowed Head
  const neck = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.4, 0.48, 0.72, 12)),
    mats.soapstoneMosaic
  );
  neck.position.y = 12.15;
  statue.add(neck);

  const head = new THREE.Mesh(
    trackGeo(geos, new THREE.SphereGeometry(0.76, 16, 14)),
    mats.soapstoneMosaic
  );
  head.scale.set(0.82, 1.24, 0.92);
  head.position.set(0, 13.08, 0.14);
  head.rotation.x = 0.24;
  head.castShadow = !isSoftwareGl;
  statue.add(head);

  // Tijuca Atlantic Rainforest Surrounding Canopy Clumps
  const fCount = 44;
  const fGeo = trackGeo(geos, createOrganicCanopyGeometry(2.6, 0.74, 3.7, 2));
  const fInst = new THREE.InstancedMesh(fGeo, mats.foliageCanopy, fCount);
  for (let i = 0; i < fCount; i++) {
    const ang = (i / fCount) * Math.PI * 2;
    const rad = 11.5 + (i % 5) * 4.5;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    const y =
      14.5 * Math.exp(-(rad * rad) / 480) -
      Math.max(0, rad - 22) * 0.45 +
      fbm2D(x * 0.07, z * 0.07, 4, 2, 0.5, 89) * 2.2;

    _dummy.position.set(x, y - 0.35, z);
    _dummy.rotation.set(0, ang, 0);
    _dummy.scale.setScalar(0.85 + (i % 4) * 0.25);
    _dummy.updateMatrix();
    fInst.setMatrixAt(i, _dummy.matrix);
  }
  fInst.instanceMatrix.needsUpdate = true;
  fInst.castShadow = !isSoftwareGl;
  root.add(fInst);

  // Drifting Atlantic Coastal Clouds Below Peak
  const ridgeMist = createMistSystem(
    24,
    95,
    95,
    1.5,
    12.5,
    [10, 22],
    localMats,
    mats.mistSpriteTex,
    0xf8fafc,
    0.26
  );
  root.add(ridgeMist.group);

  const gulls = createBirdsFlock(6, geos, localMats, 0xf1f5f9);
  gulls.group.position.set(0, 12, 0);
  root.add(gulls.group);

  const statueFlood = new THREE.PointLight(0xfff1d6, 0, 52, 1.3);
  statueFlood.position.set(0, 22, 8);
  root.add(statueFlood);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(18, 25, 29),
    defaultTarget: new THREE.Vector3(0, 23.5, 0),
    minDistance: 8,
    maxDistance: 92,
    update: (elapsed, _dt, env) => {
      bayWaterMat.uniforms.uTime.value = elapsed * 0.8;
      bayWaterMat.uniforms.uSunDir.value.copy(env.sunDir);
      ridgeMist.update(elapsed);
      gulls.update(elapsed);
      statueFlood.intensity = 2.0 + env.duskGlow * 28;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}
