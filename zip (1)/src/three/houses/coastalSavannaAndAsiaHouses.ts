import * as THREE from 'three';
import { HouseMaterialLibrary } from '../houseTextures';
import { fbm2D } from '../noise';
import {
  createBirdsFlock,
  createFresnelWaterMaterial,
  createMistSystem,
  createOrganicCanopyGeometry,
  trackGeo,
  trackMat,
  WonderDioramaRuntime,
} from '../wonders/shared';
import {
  buildBoulderCluster,
  buildConiferForest,
  buildDetailedWindow,
  buildMeadowVegetation,
} from './realismHelpers';

function savannaGroundHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  let h = fbm2D(x * 0.03, z * 0.03, 4, 2, 0.5, 61) * 4.2;
  if (dist < 10.5) {
    h = THREE.MathUtils.lerp(h, 0.08, Math.pow(1 - dist / 10.5, 1.3));
  }
  return h;
}

function minkaGroundHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  let h =
    Math.max(0, dist - 22) * 0.24 * (0.6 + 0.4 * fbm2D(x * 0.04, z * 0.04, 3, 2, 0.5, 33)) +
    fbm2D(x * 0.06, z * 0.06, 3, 2, 0.5, 44) * 0.7;
  if (dist < 10.5) {
    h = THREE.MathUtils.lerp(h, 0.1, Math.pow(1 - dist / 10.5, 1.3));
  }
  return h;
}

function torajaGroundHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  let h =
    Math.max(0, dist - 20) * 0.26 * (0.6 + 0.4 * fbm2D(x * 0.04, z * 0.04, 3, 2, 0.5, 42)) +
    fbm2D(x * 0.06, z * 0.06, 3, 2, 0.5, 17) * 0.45;
  if (dist < 10.5) {
    h = THREE.MathUtils.lerp(h, 0.08, Math.pow(1 - dist / 10.5, 1.3));
  }
  return h;
}

/* --------------------------------------------------------------------------
 * 6. PALAFITOS (Castro Fjord, Chiloé Archipelago, Chile)
 * -------------------------------------------------------------------------- */
export function buildPalafitos(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const fjordWaterMat = trackMat(
    localMats,
    createFresnelWaterMaterial({
      deepHex: '#0a3a52',
      shallowHex: '#186c8a',
      skyHex: '#bae6fd',
      opacity: 0.94,
    })
  );
  const water = new THREE.Mesh(
    trackGeo(geos, new THREE.CircleGeometry(155, 64)).rotateX(-Math.PI / 2),
    fjordWaterMat
  );
  root.add(water);

  // Tidal Gravel-and-Stone Mudbank Shoreline Rising Behind to Lush Chiloé Green Bluff
  const bluffGeo = trackGeo(geos, new THREE.PlaneGeometry(185, 100, 68, 34)).rotateX(
    -Math.PI / 2
  );
  const pos = bluffGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const rise = Math.max(-1.0, (-z - 9.5) * 0.28 + fbm2D(x * 0.04, z * 0.04, 3, 2, 0.5, 19) * 3.2);
    pos.setY(i, rise);
  }
  bluffGeo.computeVertexNormals();
  const bluff = new THREE.Mesh(bluffGeo, mats.alpineMeadowGrass);
  bluff.position.z = -46;
  bluff.receiveShadow = true;
  root.add(bluff);

  // Wet Shoreline Pebbles & Boulders Along Tidal Edge
  root.add(
    buildBoulderCluster(
      [
        { x: -5.5, z: -3.2, rx: 0.85, ry: 0.42, rz: 0.7 },
        { x: 0.5, z: -4.1, rx: 1.05, ry: 0.5, rz: 0.8 },
        { x: 6.2, z: -3.6, rx: 0.92, ry: 0.45, rz: 0.72 },
      ],
      () => -0.15,
      mats.galicianGranite,
      geos,
      19,
      isSoftwareGl
    )
  );

  const shutterTrimMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 })
  );

  const buildStiltHouse = (
    hx: number,
    hz: number,
    w: number,
    h: number,
    d: number,
    wallMat: THREE.Material
  ) => {
    const hg = new THREE.Group();
    hg.position.set(hx, 0, hz);

    const deckY = 2.68;
    const pileGeo = trackGeo(geos, new THREE.CylinderGeometry(0.11, 0.13, 3.6, 8));
    const xs = [-w * 0.44, 0, w * 0.44];
    const zs = [-d * 0.44, -d * 0.15, d * 0.15, d * 0.44];
    for (const px of xs) {
      for (const pz of zs) {
        const pile = new THREE.Mesh(pileGeo, mats.palafitoTimberPier);
        pile.position.set(px, deckY * 0.5 - 0.35, pz);
        pile.castShadow = !isSoftwareGl;
        hg.add(pile);
      }
    }

    // Diagonal Timber X-Bracing Between Front Stilt Pilings
    const braceGeo = trackGeo(geos, new THREE.BoxGeometry(0.1, 2.5, 0.1));
    for (const bSide of [-1, 1]) {
      const brace = new THREE.Mesh(braceGeo, mats.palafitoTimberPier);
      brace.position.set(0, 1.32, d * 0.44);
      brace.rotation.z = bSide * 0.78;
      hg.add(brace);
    }

    // Timber Floor Joist Beams + Waterfront Deck + Turned Baluster Porch Railing
    const deck = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(w + 0.36, 0.24, d + 1.85)),
      mats.palafitoTimberPier
    );
    deck.position.set(0, deckY, 0.75);
    deck.receiveShadow = true;
    hg.add(deck);

    // Main Tejuela-Shingled Cabin Body
    const body = new THREE.Mesh(trackGeo(geos, new THREE.BoxGeometry(w, h, d)), wallMat);
    body.position.set(0, deckY + 0.12 + h * 0.5, 0);
    body.castShadow = !isSoftwareGl;
    body.receiveShadow = true;
    hg.add(body);

    // Gable Wall + Corrugated Galvanized Zinc Roof + Overhanging Eave Fascia Trim
    const roofH = 1.72;
    const gShape = new THREE.Shape();
    gShape.moveTo(-w * 0.5, 0);
    gShape.lineTo(w * 0.5, 0);
    gShape.lineTo(0, roofH);
    gShape.closePath();
    const gGeo = trackGeo(geos, new THREE.ExtrudeGeometry(gShape, { depth: d, bevelEnabled: false }));
    gGeo.translate(0, 0, -d * 0.5);
    const gable = new THREE.Mesh(gGeo, wallMat);
    gable.position.set(0, deckY + 0.12 + h, 0);
    hg.add(gable);

    const slopeLen = Math.hypot(w * 0.58, roofH);
    const slopeAng = Math.atan2(roofH, w * 0.5);
    for (const side of [-1, 1]) {
      const sheet = new THREE.Mesh(
        trackGeo(geos, new THREE.BoxGeometry(slopeLen, 0.11, d + 0.78)),
        mats.corrugatedRoofMetal
      );
      sheet.position.set(side * (w * 0.27), deckY + 0.12 + h + roofH * 0.5, 0);
      sheet.rotation.z = side * -slopeAng;
      sheet.castShadow = !isSoftwareGl;
      sheet.receiveShadow = true;
      hg.add(sheet);
    }

    // Balcony Turned Balusters & Handrail
    const balGeo = trackGeo(geos, new THREE.CylinderGeometry(0.035, 0.045, 0.85, 6));
    for (let bx = -w * 0.45; bx <= w * 0.45 + 0.01; bx += 0.42) {
      const bal = new THREE.Mesh(balGeo, shutterTrimMat);
      bal.position.set(bx, deckY + 0.54, d * 0.5 + 1.52);
      hg.add(bal);
    }
    const rail = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(w + 0.15, 0.1, 0.12)),
      shutterTrimMat
    );
    rail.position.set(0, deckY + 0.98, d * 0.5 + 1.52);
    hg.add(rail);

    // Recessed Multi-Pane Glazed Waterfront Windows With White Trim & Flowerboxes
    for (const wx of [-w * 0.25, w * 0.25]) {
      const win = buildDetailedWindow(
        0.92,
        1.1,
        shutterTrimMat,
        mats.windowGlass,
        mats.wroughtIron,
        geos,
        localMats,
        { flowerBox: true, flowerColors: [0xe11d48, 0xf59e0b], panesX: 2, panesY: 2, isSoftwareGl }
      );
      win.position.set(wx, deckY + h * 0.56, d * 0.5 + 0.06);
      hg.add(win);
    }

    // Attic Gable Vent Window
    const atticWin = buildDetailedWindow(
      0.7,
      0.68,
      shutterTrimMat,
      mats.windowGlass,
      mats.wroughtIron,
      geos,
      localMats,
      { panesX: 2, panesY: 1, isSoftwareGl }
    );
    atticWin.position.set(0, deckY + h + 0.72, d * 0.5 + 0.06);
    hg.add(atticWin);

    root.add(hg);
  };

  buildStiltHouse(-2.95, 0, 4.95, 3.35, 6.25, mats.palafitoYellow);
  buildStiltHouse(2.95, -0.4, 5.25, 3.65, 6.65, mats.palafitoBlue);

  // Connecting Timber Jetty Pier Extending Down Into Tidal Water With Bollards
  const jetty = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(1.85, 0.18, 7.6)),
    mats.palafitoTimberPier
  );
  jetty.position.set(-6.55, 1.15, 2.3);
  jetty.receiveShadow = true;
  root.add(jetty);

  for (const jz of [-0.8, 2.2, 5.4]) {
    const bollard = new THREE.Mesh(
      trackGeo(geos, new THREE.CylinderGeometry(0.11, 0.13, 1.85, 8)),
      mats.palafitoTimberPier
    );
    bollard.position.set(-5.7, 0.85, jz);
    root.add(bollard);
  }

  // Sculpted Moored Chiloé Wooden Fishing Lancha Boat With Thwarts & Oarlocks
  const skiff = new THREE.Group();
  skiff.position.set(-8.1, 0.1, 4.4);
  const hullPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.58, 0.12),
    new THREE.Vector2(0.68, 0.42),
  ];
  const skiffHull = new THREE.Mesh(
    trackGeo(geos, new THREE.LatheGeometry(hullPts, 16)),
    mats.palafitoBlue
  );
  skiffHull.scale.set(0.95, 1, 2.55);
  skiff.add(skiffHull);

  const thwart = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(1.12, 0.07, 0.34)),
    mats.palafitoYellow
  );
  thwart.position.set(0, 0.36, 0);
  skiff.add(thwart);
  root.add(skiff);

  const gulls = createBirdsFlock(7, geos, localMats, 0xf1f5f9);
  gulls.group.position.set(0, -1, 0);
  root.add(gulls.group);

  const porchLight = new THREE.PointLight(0xffb74d, 1.8, 28, 1.4);
  porchLight.position.set(0, 5.2, 5.6);
  root.add(porchLight);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(11.5, 6.2, 15.8),
    defaultTarget: new THREE.Vector3(0, 3.8, 0),
    minDistance: 6,
    maxDistance: 64,
    update: (elapsed, _dt, env) => {
      fjordWaterMat.uniforms.uTime.value = elapsed * 1.1;
      fjordWaterMat.uniforms.uSunDir.value.copy(env.sunDir);
      skiff.position.y = 0.06 + Math.sin(elapsed * 1.8) * 0.09;
      skiff.rotation.z = Math.sin(elapsed * 1.4) * 0.06;
      skiff.rotation.x = Math.cos(elapsed * 1.1) * 0.04;
      gulls.update(elapsed);
      mats.windowGlass.emissiveIntensity = 0.18 + env.duskGlow * 1.5;
      porchLight.intensity = 1.0 + env.duskGlow * 18;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 7. ZULU BEEHIVE HUT / iQUGU (KwaZulu-Natal, South Africa)
 * -------------------------------------------------------------------------- */
export function buildZuluBeehiveHut(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(195, 195, 76, 76)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, savannaGroundHeight(pos.getX(i), pos.getZ(i)));
  }
  terrainGeo.computeVertexNormals();
  const savanna = new THREE.Mesh(terrainGeo, mats.savannaGround);
  savanna.receiveShadow = true;
  root.add(savanna);

  const hut = new THREE.Group();
  hut.position.y = 0.08;
  root.add(hut);

  // Swept Dung-and-Clay Smoothed Courtyard Pad ("Ibala")
  const courtyardMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x7a5c3c, roughness: 0.84 })
  );
  const courtyard = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(5.6, 5.8, 0.08, 36)),
    courtyardMat
  );
  courtyard.position.y = 0.04;
  courtyard.receiveShadow = true;
  hut.add(courtyard);

  // Multi-Tiered Stepped Woven Reed Grass Mat Dome ("Izihlenga")
  for (let tier = 0; tier < 4; tier++) {
    const startFrac = tier * 0.24;
    const endFrac = Math.min(1, startFrac + 0.29);
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 8; i++) {
      const f = THREE.MathUtils.lerp(startFrac, endFrac, i / 8);
      const ang = f * Math.PI * 0.5;
      const r = Math.cos(ang) * (3.22 - tier * 0.05);
      const y = Math.sin(ang) * (2.7 - tier * 0.03);
      pts.push(new THREE.Vector2(Math.max(0.05, r), y));
    }
    const domeTier = new THREE.Mesh(
      trackGeo(geos, new THREE.LatheGeometry(pts, 40)),
      mats.zuluWovenThatch
    );
    domeTier.castShadow = !isSoftwareGl;
    domeTier.receiveShadow = true;
    hut.add(domeTier);
  }

  // Braided Crisscross Sisal Rope Tension Straps & Horizontal Binding Bands
  const ropeMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x5c3e20, roughness: 0.9 })
  );
  for (const frac of [0.22, 0.45, 0.68, 0.86]) {
    const ang = frac * Math.PI * 0.5;
    const rope = new THREE.Mesh(
      trackGeo(
        geos,
        new THREE.TorusGeometry(Math.cos(ang) * 3.24, 0.04, 7, 36)
      ).rotateX(Math.PI / 2),
      ropeMat
    );
    rope.position.y = Math.sin(ang) * 2.7;
    hut.add(rope);
  }

  // Braided Topknot Pinnacle Finial ("Isihloko") Crowning Apex
  const crown = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.16, 0.38, 0.62, 10)),
    ropeMat
  );
  crown.position.y = 2.86;
  hut.add(crown);

  // Low Woven Arched Entrance Portal Tunnel (+Z) + Threshold Rim
  const tunnel = new THREE.Mesh(
    trackGeo(
      geos,
      new THREE.CylinderGeometry(0.7, 0.74, 1.18, 20, 1, false, 0, Math.PI)
    ).rotateZ(Math.PI / 2),
    mats.zuluWovenThatch
  );
  tunnel.rotation.y = Math.PI / 2;
  tunnel.position.set(0, 0.28, 2.95);
  hut.add(tunnel);

  const darkVoid = new THREE.Mesh(
    trackGeo(geos, new THREE.CircleGeometry(0.6, 16, 0, Math.PI)),
    trackMat(localMats, new THREE.MeshStandardMaterial({ color: 0x1a120b, roughness: 0.95 }))
  );
  darkVoid.position.set(0, 0.28, 3.45);
  hut.add(darkVoid);

  // Black Burnished Clay Beer Vessels ("Ukhamba") Flanking Entrance
  const potMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.48, metalness: 0.08 })
  );
  const potPts = [
    new THREE.Vector2(0.14, 0),
    new THREE.Vector2(0.28, 0.22),
    new THREE.Vector2(0.18, 0.42),
    new THREE.Vector2(0.21, 0.48),
  ];
  const potGeo = trackGeo(geos, new THREE.LatheGeometry(potPts, 16));
  for (const [px, pz] of [
    [-1.4, 3.2],
    [1.4, 3.1],
  ]) {
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.set(px, 0.08, pz);
    pot.castShadow = !isSoftwareGl;
    hut.add(pot);
  }

  // Authentic Woven & Staked Circular Livestock Kraal Stockade ("Isibaya") Outside
  const stakeGeo = trackGeo(geos, new THREE.CylinderGeometry(0.06, 0.085, 1.45, 7));
  for (let i = -9; i <= 9; i++) {
    if (Math.abs(i) < 2) continue;
    const a = i * 0.19;
    const stake = new THREE.Mesh(stakeGeo, mats.barkWood);
    stake.position.set(Math.sin(a) * 6.9, 0.72, Math.cos(a) * 6.9);
    stake.rotation.z = ((i % 3) - 1) * 0.05;
    stake.castShadow = !isSoftwareGl;
    root.add(stake);
  }

  // Flat-Topped Savanna Acacia Thorn Trees ("Acacia tortilis")
  const acaciaTrunkGeo = trackGeo(geos, new THREE.CylinderGeometry(0.16, 0.32, 4.3, 8));
  acaciaTrunkGeo.translate(0, 2.15, 0);
  const acaciaCrownGeo = trackGeo(geos, createOrganicCanopyGeometry(3.4, 0.26, 2.7, 2));
  acaciaCrownGeo.translate(0, 4.4, 0);

  for (const [ax, az, sc] of [
    [-11, -7, 1.15],
    [12, -9, 1.0],
    [-15, 8, 0.9],
  ]) {
    const tr = new THREE.Mesh(acaciaTrunkGeo, mats.barkWood);
    const cr = new THREE.Mesh(acaciaCrownGeo, mats.foliageCanopy);
    cr.castShadow = !isSoftwareGl;
    const g = new THREE.Group();
    g.position.set(ax, savannaGroundHeight(ax, az), az);
    g.scale.setScalar(sc);
    g.add(tr, cr);
    root.add(g);
  }

  root.add(
    buildMeadowVegetation(
      { minR: 7.2, maxR: 26, countGrass: 380, countFlowers: 45 },
      savannaGroundHeight,
      geos,
      localMats,
      { grassColors: [0x8c7a38, 0xb89c4c], flowerColors: [0xeab308, 0xf97316], seed: 67 }
    )
  );

  const hearthLight = new THREE.PointLight(0xff8c24, 1.8, 18, 1.4);
  hearthLight.position.set(0, 0.85, 3.8);
  root.add(hearthLight);

  const birds = createBirdsFlock(5, geos, localMats, 0x1e293b);
  birds.group.position.set(0, -1, 0);
  root.add(birds.group);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(7.5, 4.2, 11.4),
    defaultTarget: new THREE.Vector3(0, 1.3, 0.2),
    minDistance: 4.8,
    maxDistance: 56,
    update: (elapsed, _dt, env) => {
      birds.update(elapsed);
      hearthLight.intensity = 1.2 + env.duskGlow * 18;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 9. MINKA — GASSHŌ-ZUKURI (Shirakawa-go, Hida Mountains, Japan)
 * -------------------------------------------------------------------------- */
export function buildMinka(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(195, 195, 76, 76)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, minkaGroundHeight(pos.getX(i), pos.getZ(i)));
  }
  terrainGeo.computeVertexNormals();
  const ground = new THREE.Mesh(terrainGeo, mats.alpineMeadowGrass);
  ground.receiveShadow = true;
  root.add(ground);

  // Flowing Stone-Lined Mountain Brook ("Yōsui") Beside Garden
  const streamMat = trackMat(
    localMats,
    createFresnelWaterMaterial({
      deepHex: '#0d4a58',
      shallowHex: '#258796',
      skyHex: '#e0f2fe',
      opacity: 0.9,
    })
  );
  const stream = new THREE.Mesh(
    trackGeo(geos, new THREE.PlaneGeometry(4.2, 165, 12, 32)).rotateX(-Math.PI / 2),
    streamMat
  );
  stream.position.set(10.5, 0.1, 0);
  stream.rotation.y = 0.14;
  root.add(stream);

  const minka = new THREE.Group();
  minka.position.set(-1, 0.12, 0);
  root.add(minka);

  // Granite Foundation Sill & Traditional Stone Column Pad Boulders
  const stonePlinth = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(7.2, 0.45, 9.8)),
    mats.alpineStoneChimney
  );
  stonePlinth.position.y = 0.225;
  minka.add(stonePlinth);

  // Ground-Floor Dark Charred Cedar Structure + Engawa Wooden Veranda Deck
  const groundBody = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(6.6, 2.35, 9.2)),
    mats.charredCedar
  );
  groundBody.position.y = 0.45 + 1.175;
  groundBody.castShadow = !isSoftwareGl;
  groundBody.receiveShadow = true;
  minka.add(groundBody);

  const engawa = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(1.1, 0.2, 9.4)),
    mats.sunWeatheredLarch
  );
  engawa.position.set(3.8, 0.48, 0);
  engawa.receiveShadow = true;
  minka.add(engawa);

  // Crisp Kumiko-Grid Glowing Shoji Translucent Washi Panels Along South & East Veranda
  for (const sx of [-1.8, 0, 1.8]) {
    const shoji = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(1.38, 1.72, 0.12)),
      mats.shojiPaperWarm
    );
    shoji.position.set(sx, 1.48, 4.62);
    minka.add(shoji);
  }
  for (const sz of [-2.4, 0, 2.4]) {
    const sideShoji = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(0.12, 1.72, 1.72)),
      mats.shojiPaperWarm
    );
    sideShoji.position.set(3.32, 1.48, sz);
    minka.add(sideShoji);
  }

  // Towering 60° Gasshō Gable Walls With White Shikkui Lime-Plaster Inset & Exposed Timber Beams
  const roofH = 5.45;
  const gShape = new THREE.Shape();
  gShape.moveTo(-3.95, 0);
  gShape.lineTo(3.95, 0);
  gShape.lineTo(0, roofH);
  gShape.closePath();
  const gGeo = trackGeo(geos, new THREE.ExtrudeGeometry(gShape, { depth: 9.8, bevelEnabled: false }));
  gGeo.translate(0, 0, -4.9);
  const gablePlaster = new THREE.Mesh(gGeo, mats.shikkuiPlaster);
  gablePlaster.position.y = 2.7;
  minka.add(gablePlaster);

  // Exposed Dark Timber Collar Beams Framing the Gable Loft Levels
  for (const [by, bw] of [
    [2.78, 7.6],
    [4.1, 5.2],
    [5.6, 3.1],
  ]) {
    const tieBeam = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(bw, 0.2, 9.95)),
      mats.charredCedar
    );
    tieBeam.position.y = by;
    minka.add(tieBeam);
  }

  // Thick Stepped 3-Tier Cut Kaya Miscanthus Thatch A-Frame Roof Slopes!
  const slopeLen = Math.hypot(4.85, roofH + 0.65);
  const slopeAng = Math.atan2(roofH, 3.95);
  for (const side of [-1, 1]) {
    for (let step = 0; step < 3; step++) {
      const sScale = 1 - step * 0.24;
      const thatchTier = new THREE.Mesh(
        trackGeo(geos, new THREE.BoxGeometry(slopeLen * sScale, 0.34, 10.75)),
        mats.kayaThatchRoof
      );
      const lift = step * 0.22;
      thatchTier.position.set(
        side * (2.15 - step * 0.45),
        2.7 + roofH * 0.45 + lift + step * 0.72,
        0
      );
      thatchTier.rotation.z = side * -slopeAng;
      thatchTier.castShadow = !isSoftwareGl;
      thatchTier.receiveShadow = true;
      minka.add(thatchTier);
    }
  }

  // Crossed Bamboo Ridge Cap Poles ("Chigi / Neda") Weighting Roof Apex
  for (let bz = -4.6; bz <= 4.61; bz += 1.55) {
    for (const side of [-1, 1]) {
      const capLog = new THREE.Mesh(
        trackGeo(geos, new THREE.CylinderGeometry(0.065, 0.08, 1.35, 7)),
        mats.charredCedar
      );
      capLog.position.set(side * 0.35, 2.7 + roofH + 0.25, bz);
      capLog.rotation.z = side * 0.58;
      minka.add(capLog);
    }
  }

  // Attic Silkworm Loft Windows
  for (const ay of [3.55, 4.95]) {
    const atticWin = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(1.45, 0.76, 0.16)),
      mats.shojiPaperWarm
    );
    atticWin.position.set(0, ay, 4.92);
    minka.add(atticWin);
  }

  // Sculpted Stone Garden Lantern (Tōrō) & Multi-Tier Sugi Cedar Grove
  const lanternPost = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.14, 0.22, 1.35, 8)),
    mats.alpineStoneChimney
  );
  lanternPost.position.set(5.2, 0.75, 5.2);
  root.add(lanternPost);

  const lanternCap = new THREE.Mesh(
    trackGeo(geos, new THREE.ConeGeometry(0.45, 0.38, 6)),
    mats.alpineStoneChimney
  );
  lanternCap.position.set(5.2, 1.72, 5.2);
  root.add(lanternCap);

  const lanternLight = new THREE.PointLight(0xffb74d, 2.2, 26, 1.4);
  lanternLight.position.set(5.2, 1.5, 5.2);
  root.add(lanternLight);

  root.add(
    buildConiferForest(
      [
        { x: -9.5, z: -6.5, scale: 1.15 },
        { x: -11, z: 4.5, scale: 1.05 },
        { x: -6.5, z: -13, scale: 1.2 },
        { x: 16.5, z: -7, scale: 1.1 },
        { x: 15, z: 7, scale: 1.0 },
      ],
      minkaGroundHeight,
      mats.barkWood,
      mats.foliageCanopy,
      geos,
      isSoftwareGl,
      505
    )
  );
  root.add(
    buildMeadowVegetation(
      { minR: 6.0, maxR: 25, countGrass: 350, countFlowers: 55 },
      minkaGroundHeight,
      geos,
      localMats,
      { grassColors: [0x3d6824, 0x6f9934], flowerColors: [0xf43f5e, 0xfbbf24, 0xf8fafc], seed: 81 }
    )
  );

  const valleyMist = createMistSystem(
    18,
    90,
    80,
    1.5,
    9,
    [8, 17],
    localMats,
    mats.mistSpriteTex,
    0xf8fafc,
    0.22
  );
  valleyMist.group.position.z = -18;
  root.add(valleyMist.group);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(11.5, 6.8, 16.5),
    defaultTarget: new THREE.Vector3(-1, 3.8, 0),
    minDistance: 6,
    maxDistance: 66,
    update: (elapsed, _dt, env) => {
      streamMat.uniforms.uTime.value = elapsed * 1.45;
      streamMat.uniforms.uSunDir.value.copy(env.sunDir);
      valleyMist.update(elapsed);
      mats.shojiPaperWarm.emissiveIntensity = 0.25 + env.duskGlow * 1.45;
      lanternLight.intensity = 1.2 + env.duskGlow * 22;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 10. TONGKONAN (Tana Toraja, Sulawesi, Indonesia)
 * -------------------------------------------------------------------------- */
export function buildTongkonan(
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const terrainGeo = trackGeo(geos, new THREE.PlaneGeometry(195, 195, 76, 76)).rotateX(
    -Math.PI / 2
  );
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, torajaGroundHeight(pos.getX(i), pos.getZ(i)));
  }
  terrainGeo.computeVertexNormals();
  const ground = new THREE.Mesh(terrainGeo, mats.alpineMeadowGrass);
  ground.receiveShadow = true;
  root.add(ground);

  const tongkonan = new THREE.Group();
  tongkonan.position.y = 0.1;
  root.add(tongkonan);

  // Granite Foundation Pad Stones ("Batu") + Heavy Interlocking Ironwood Pilings & Tie Beams
  const stiltH = 2.65;
  const stiltGeo = trackGeo(geos, new THREE.CylinderGeometry(0.18, 0.22, stiltH, 10));
  const padGeo = trackGeo(geos, new THREE.CylinderGeometry(0.32, 0.38, 0.22, 8));
  for (const px of [-1.45, 0, 1.45]) {
    for (const pz of [-2.4, -0.8, 0.8, 2.4]) {
      const pad = new THREE.Mesh(padGeo, mats.galicianGranite);
      pad.position.set(px, 0.11, pz);
      tongkonan.add(pad);

      const pile = new THREE.Mesh(stiltGeo, mats.charredCedar);
      pile.position.set(px, stiltH * 0.5 + 0.1, pz);
      pile.castShadow = !isSoftwareGl;
      tongkonan.add(pile);
    }
  }
  // Longitudinal Horizontal Floor Sill Beams
  for (const pz of [-2.4, 0, 2.4]) {
    const beam = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(3.4, 0.24, 0.24)),
      mats.charredCedar
    );
    beam.position.set(0, stiltH * 0.55, pz);
    tongkonan.add(beam);
  }

  // Soaring Front & Rear Timber Ridge-Support Masts ("Tulak Somba")
  const frontMast = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.15, 0.24, 9.6, 12)),
    mats.charredCedar
  );
  frontMast.position.set(0, 4.8, 5.15);
  frontMast.castShadow = !isSoftwareGl;
  tongkonan.add(frontMast);

  const rearMast = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.15, 0.24, 9.2, 12)),
    mats.charredCedar
  );
  rearMast.position.set(0, 4.6, -5.05);
  rearMast.castShadow = !isSoftwareGl;
  tongkonan.add(rearMast);

  // Stacked Water Buffalo Horns ("Kerbau / Tedong") + Carved Wooden Buffalo Head ("Kabongo")
  const hornMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0xe2dfd5, roughness: 0.48 })
  );
  const skullMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.72 })
  );
  const hornTipGeo = trackGeo(geos, new THREE.ConeGeometry(0.085, 0.78, 8));
  for (let h = 0; h < 6; h++) {
    const hy = 2.25 + h * 0.72;
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(hornTipGeo, hornMat);
      horn.position.set(side * 0.34, hy, 5.3);
      horn.rotation.z = side * -1.05;
      horn.rotation.x = 0.28;
      tongkonan.add(horn);
    }
  }
  const kabongoHead = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(0.46, 0.56, 0.65)),
    skullMat
  );
  kabongoHead.position.set(0, 4.35, 3.05);
  tongkonan.add(kabongoHead);

  // Cantilevered Upward-Flaring Carved Polychrome Wooden Living Chamber Hull!
  const bodyGeo = trackGeo(geos, new THREE.BoxGeometry(3.2, 2.25, 5.5, 4, 4, 8));
  const bPos = bodyGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const bx = bPos.getX(i);
    const by = bPos.getY(i);
    const bz = bPos.getZ(i);
    const up = (by + 1.125) / 2.25;
    bPos.setXYZ(i, bx * (1 + up * 0.14), by, bz * (1 + up * 0.22));
  }
  bodyGeo.computeVertexNormals();
  const body = new THREE.Mesh(bodyGeo, mats.torajaCarvedWood);
  body.position.set(0, stiltH + 1.12, 0);
  body.castShadow = !isSoftwareGl;
  body.receiveShadow = true;
  tongkonan.add(body);

  // Thick Sculpted Solid Boat-Prow Saddleback Split-Bamboo Roof (Upper Crest + Underlayer Eave)
  const buildSaddleRoofLayer = (w: number, l: number, yBase: number, mat: THREE.Material) => {
    const roofGeo = trackGeo(geos, new THREE.PlaneGeometry(w, l, 22, 44));
    roofGeo.rotateX(-Math.PI / 2);
    const rPos = roofGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const rx = rPos.getX(i);
      const rz = rPos.getZ(i);
      const sideSlope = -Math.abs(rx) * 0.94;
      const normZ = rz / (l * 0.5);
      const saddleCurve = Math.pow(normZ, 2) * 4.55;
      const overhangFlare = 1 + Math.pow(normZ, 2) * 0.26;
      rPos.setX(i, rx * overhangFlare);
      rPos.setY(i, yBase + sideSlope + saddleCurve);
    }
    roofGeo.computeVertexNormals();
    const mesh = new THREE.Mesh(roofGeo, mat);
    mesh.material.side = THREE.DoubleSide;
    mesh.castShadow = !isSoftwareGl;
    mesh.receiveShadow = true;
    return mesh;
  };
  tongkonan.add(buildSaddleRoofLayer(5.65, 11.4, 5.58, mats.torajaBambooRoof));
  tongkonan.add(buildSaddleRoofLayer(5.35, 11.1, 5.32, mats.charredCedar));

  // Tropical Coconut Palms + Sacred Upright Simbuang Megalithic Stones + Tropical Grass
  root.add(
    buildBoulderCluster(
      [
        { x: -5.2, z: 4.5, rx: 0.38, ry: 1.35, rz: 0.38 },
        { x: -6.1, z: 3.6, rx: 0.34, ry: 1.05, rz: 0.34 },
      ],
      torajaGroundHeight,
      mats.galicianGranite,
      geos,
      111,
      isSoftwareGl
    )
  );

  const palmTrunkGeo = trackGeo(geos, new THREE.CylinderGeometry(0.14, 0.24, 6.8, 8));
  palmTrunkGeo.translate(0, 3.4, 0);
  const palmCrownGeo = trackGeo(geos, createOrganicCanopyGeometry(2.15, 0.48, 5.5, 2));
  palmCrownGeo.translate(0, 6.9, 0);

  for (const [px, pz, tilt] of [
    [-8.5, -5.5, 0.08],
    [9.0, -4.5, -0.07],
    [-9.5, 6.5, -0.06],
    [10.2, 7.2, 0.09],
  ]) {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, torajaGroundHeight(px, pz), pz);
    pGroup.rotation.z = tilt;
    const tr = new THREE.Mesh(palmTrunkGeo, mats.barkWood);
    const cr = new THREE.Mesh(palmCrownGeo, mats.foliageCanopy);
    cr.castShadow = !isSoftwareGl;
    pGroup.add(tr, cr);
    root.add(pGroup);
  }

  root.add(
    buildMeadowVegetation(
      { minR: 6.2, maxR: 25, countGrass: 380, countFlowers: 60 },
      torajaGroundHeight,
      geos,
      localMats,
      { grassColors: [0x3d7226, 0x76aa38], flowerColors: [0xf43f5e, 0xfbbf24, 0xf8fafc], seed: 112 }
    )
  );

  const mist = createMistSystem(
    18,
    90,
    80,
    1.5,
    10,
    [8, 17],
    localMats,
    mats.mistSpriteTex,
    0xf8fafc,
    0.2
  );
  root.add(mist.group);

  const birds = createBirdsFlock(5, geos, localMats, 0x1e293b);
  birds.group.position.set(0, -1, 0);
  root.add(birds.group);

  const porchLight = new THREE.PointLight(0xffb74d, 1.6, 26, 1.4);
  porchLight.position.set(0, 4.2, 4.5);
  tongkonan.add(porchLight);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(12.5, 7.2, 16.5),
    defaultTarget: new THREE.Vector3(0, 4.4, 0),
    minDistance: 6,
    maxDistance: 68,
    update: (elapsed, _dt, env) => {
      mist.update(elapsed);
      birds.update(elapsed);
      porchLight.intensity = 1.2 + env.duskGlow * 22;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}
