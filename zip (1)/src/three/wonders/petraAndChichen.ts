import * as THREE from 'three';
import { fbm2D } from '../noise';
import { WonderMaterialLibrary } from '../wonderTextures';
import {
  createBirdsFlock,
  createFlutedColumnGeometry,
  createMistSystem,
  createOrganicCanopyGeometry,
  trackGeo,
  trackMat,
  WonderDioramaRuntime,
} from './shared';

/* --------------------------------------------------------------------------
 * 3. PETRA — AL-KHAZNEH (Ma'an, Jordan)
 * -------------------------------------------------------------------------- */
export function buildPetra(
  mats: WonderMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  // Rippled Wadi Sandstone Canyon Floor
  const floorGeo = trackGeo(geos, new THREE.CircleGeometry(170, 64)).rotateX(-Math.PI / 2);
  const fPos = floorGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i);
    const z = fPos.getZ(i);
    const d = Math.hypot(x, z);
    if (d > 14) {
      fPos.setY(i, fbm2D(x * 0.06, z * 0.06, 3, 2, 0.5, 19) * 0.65);
    }
  }
  floorGeo.computeVertexNormals();
  const canyonFloor = new THREE.Mesh(floorGeo, mats.desertSand);
  canyonFloor.receiveShadow = true;
  root.add(canyonFloor);

  // Continuous Sculpted Rose-Sandstone Gorge Cliffs Framing Al-Khazneh & Winding Siq Canyon
  const buildSculptedCliff = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    ry = 0,
    seed = 19
  ) => {
    const geo = trackGeo(geos, new THREE.BoxGeometry(w, h, d, 18, 18, 10));
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const strata = Math.sin(vy * 0.65 + fbm2D(vx * 0.1, vz * 0.1, 2, 2, 0.5, seed) * 2) * 0.7;
      const crag = fbm2D(vx * 0.12 + x, vy * 0.14, 4, 2, 0.5, seed) * 2.1;
      const taperTop = vy > 0 ? 1 - (vy / h) * 0.18 : 1;
      pos.setXYZ(i, (vx + crag * 0.45) * taperTop, vy, vz + crag + strata);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mats.petraCliffRock);
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    mesh.castShadow = !isSoftwareGl;
    mesh.receiveShadow = true;
    root.add(mesh);
  };

  // Main Backing Sandstone Face + Overhanging Natural Ledge + Side Siq Canyon Cliffs
  buildSculptedCliff(64, 40, 20, 0, 19, -18, 0, 19);
  buildSculptedCliff(32, 38, 18, -26, 18, -5, 0.34, 29);
  buildSculptedCliff(32, 39, 18, 26, 18.5, -5, -0.34, 37);
  buildSculptedCliff(18, 34, 44, -23, 16, 26, -0.18, 43);
  buildSculptedCliff(18, 35, 44, 23, 16.5, 26, 0.18, 53);

  // Carved Natural Rock Niche Overhang Frame around Al-Khazneh
  buildSculptedCliff(24, 6.5, 6, 0, 26.2, -7.2, 0, 61);

  // Al-Khazneh (The Treasury) Sculpted Facade Carved Into the Cliff
  const treasury = new THREE.Group();
  treasury.position.set(0, 0, -6.2);
  root.add(treasury);

  // Stepped Carved Sandstone Stylobate
  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(16.0 - s * 0.35, 0.32, 3.2 - s * 0.45)),
      mats.petraSandstone
    );
    step.position.set(0, 0.16 + s * 0.32, 1.4 - s * 0.18);
    step.receiveShadow = true;
    treasury.add(step);
  }

  // Deep Recessed Cliff Alcove Backing Plate
  const backingFace = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(17.2, 23.2, 1.8)),
    mats.petraSandstone
  );
  backingFace.position.set(0, 12.4, -1.4);
  backingFace.receiveShadow = true;
  treasury.add(backingFace);

  // Sculpted Recessed Wall Alcoves & Sanctuary Doorway
  const darkVoidMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x160b09, roughness: 0.96 })
  );
  const sanctuaryVoid = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(2.7, 5.8, 1.0)),
    darkVoidMat
  );
  sanctuaryVoid.position.set(0, 4.1, -0.45);
  treasury.add(sanctuaryVoid);

  // Inner carved doorway frame & cornice above Sanctuary portal
  const portalFrame = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(3.4, 0.55, 0.95)),
    mats.petraSandstone
  );
  portalFrame.position.set(0, 7.15, -0.35);
  treasury.add(portalFrame);

  // Lower Portico: 6 Fluted Corinthian Columns with Tiered Plinths & Foliate Capitals
  const shaftGeo = trackGeo(geos, createFlutedColumnGeometry(0.39, 0.47, 7.7, 16));
  const baseGeo = trackGeo(geos, new THREE.CylinderGeometry(0.54, 0.62, 0.5, 16));
  const capGeo = trackGeo(geos, new THREE.CylinderGeometry(0.68, 0.42, 0.78, 16));
  const colXs = [-6.2, -3.9, -1.8, 1.8, 3.9, 6.2];

  colXs.forEach((cx) => {
    const base = new THREE.Mesh(baseGeo, mats.petraSandstone);
    base.position.set(cx, 1.5, 0.48);
    treasury.add(base);

    const shaft = new THREE.Mesh(shaftGeo, mats.petraSandstone);
    shaft.position.set(cx, 5.6, 0.48);
    shaft.castShadow = !isSoftwareGl;
    treasury.add(shaft);

    const cap = new THREE.Mesh(capGeo, mats.petraSandstone);
    cap.position.set(cx, 9.8, 0.48);
    treasury.add(cap);
  });

  // Lower Carved Entablature + Projecting Dentil Molding + Triangular Pediment
  const entablature = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(15.6, 1.4, 1.8)),
    mats.petraSandstone
  );
  entablature.position.set(0, 10.85, 0.15);
  entablature.castShadow = !isSoftwareGl;
  treasury.add(entablature);

  const pedShape = new THREE.Shape();
  pedShape.moveTo(-4.8, 0);
  pedShape.lineTo(4.8, 0);
  pedShape.lineTo(0, 2.35);
  pedShape.closePath();
  const pedimentGeo = trackGeo(
    geos,
    new THREE.ExtrudeGeometry(pedShape, {
      depth: 1.5,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
    })
  );
  const lowerPediment = new THREE.Mesh(pedimentGeo, mats.petraSandstone);
  lowerPediment.position.set(0, 11.5, -0.65);
  lowerPediment.castShadow = !isSoftwareGl;
  treasury.add(lowerPediment);

  // Upper Story: Iconic Central Tholos Rotunda + Broken Flanking Pediments
  const upperBase = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(15.6, 0.95, 1.6)),
    mats.petraSandstone
  );
  upperBase.position.set(0, 13.8, 0);
  treasury.add(upperBase);

  const tholosCore = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(1.78, 1.86, 5.1, 28)),
    mats.petraSandstone
  );
  tholosCore.position.set(0, 16.75, -0.12);
  tholosCore.castShadow = !isSoftwareGl;
  treasury.add(tholosCore);

  const tholosColGeo = trackGeo(geos, createFlutedColumnGeometry(0.24, 0.28, 4.9, 12));
  for (let i = 0; i < 6; i++) {
    const ang = -Math.PI * 0.42 + (i / 5) * Math.PI * 0.84;
    const tcol = new THREE.Mesh(tholosColGeo, mats.petraSandstone);
    tcol.position.set(Math.sin(ang) * 2.1, 16.75, -0.12 + Math.cos(ang) * 2.1);
    treasury.add(tcol);
  }

  // Sweeping Concave-Conical Tholos Canopy via LatheGeometry + Sacred Stone Urn
  const tholosRoofPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r = 2.42 * Math.pow(1 - t, 0.85) + 0.16;
    tholosRoofPts.push(new THREE.Vector2(r, t * 2.3));
  }
  const tholosRoof = new THREE.Mesh(
    trackGeo(geos, new THREE.LatheGeometry(tholosRoofPts, 28)),
    mats.petraSandstone
  );
  tholosRoof.position.set(0, 19.3, -0.12);
  tholosRoof.castShadow = !isSoftwareGl;
  treasury.add(tholosRoof);

  const urn = new THREE.Mesh(
    trackGeo(geos, new THREE.SphereGeometry(0.68, 18, 14)),
    mats.petraSandstone
  );
  urn.scale.set(0.84, 1.38, 0.84);
  urn.position.set(0, 22.35, -0.12);
  treasury.add(urn);

  // Flanking Broken-Pediment Pavilions (Left & Right Wings)
  const wingColGeo = trackGeo(geos, createFlutedColumnGeometry(0.3, 0.35, 5.0, 12));
  for (const side of [-1, 1]) {
    for (const cx of [4.3, 6.6]) {
      const wc = new THREE.Mesh(wingColGeo, mats.petraSandstone);
      wc.position.set(side * cx, 16.75, 0.3);
      wc.castShadow = !isSoftwareGl;
      treasury.add(wc);
    }

    const brokenShape = new THREE.Shape();
    brokenShape.moveTo(-1.85, 0);
    brokenShape.lineTo(1.85, 0);
    brokenShape.lineTo(side > 0 ? 1.85 : -1.85, 1.55);
    brokenShape.closePath();

    const wingRoof = new THREE.Mesh(
      trackGeo(
        geos,
        new THREE.ExtrudeGeometry(brokenShape, {
          depth: 1.5,
          bevelEnabled: true,
          bevelThickness: 0.05,
          bevelSize: 0.04,
        })
      ),
      mats.petraSandstone
    );
    wingRoof.position.set(side * 5.45, 19.3, -0.45);
    wingRoof.castShadow = !isSoftwareGl;
    treasury.add(wingRoof);
  }

  // Flickering Courtyard Bedouin Lanterns
  const lanternMat = trackMat(localMats, new THREE.MeshBasicMaterial({ color: 0xffb74d }));
  const lanternGeo = trackGeo(geos, new THREE.CylinderGeometry(0.16, 0.18, 0.34, 8));
  const lanternCoords: [number, number][] = [
    [-5.5, 5.5],
    [-2.5, 5.8],
    [0, 6.2],
    [2.5, 5.8],
    [5.5, 5.5],
    [-4.2, 9.5],
    [4.2, 9.5],
    [-3.0, 14.0],
    [3.0, 14.0],
  ];
  lanternCoords.forEach(([lx, lz]) => {
    const lm = new THREE.Mesh(lanternGeo, lanternMat);
    lm.position.set(lx, 0.18, lz);
    root.add(lm);
  });

  const fireLight = new THREE.PointLight(0xff8a3d, 2.5, 36, 1.45);
  fireLight.position.set(0, 3.5, -1.5);
  root.add(fireLight);

  const desertDust = createMistSystem(
    14,
    24,
    24,
    1.5,
    11,
    [2.5, 5.5],
    localMats,
    mats.mistSpriteTex,
    0xfed7aa,
    0.16
  );
  desertDust.group.position.set(0, 0, 4);
  root.add(desertDust.group);

  const hawks = createBirdsFlock(5, geos, localMats, 0x3b2416);
  hawks.group.position.set(0, 11, 5);
  root.add(hawks.group);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(13.5, 10.5, 29),
    defaultTarget: new THREE.Vector3(0, 10.4, -4),
    minDistance: 8,
    maxDistance: 74,
    update: (elapsed, _dt, env) => {
      desertDust.update(elapsed);
      hawks.update(elapsed);
      const flicker =
        0.88 + 0.12 * Math.sin(elapsed * 8.3) + 0.08 * Math.cos(elapsed * 13.7);
      fireLight.intensity = (3.5 + env.duskGlow * 28) * flicker;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 4. CHICHÉN ITZÁ — EL CASTILLO (Yucatán, Mexico)
 * -------------------------------------------------------------------------- */
export function buildChichenItza(
  mats: WonderMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  // Textured Yucatan Grassy Clearing
  const ground = new THREE.Mesh(
    trackGeo(geos, new THREE.CircleGeometry(170, 64)).rotateX(-Math.PI / 2),
    mats.incaTerraceGrass
  );
  ground.receiveShadow = true;
  root.add(ground);

  // El Castillo (9 Stepped Limestone Talud-Tablero Terraces with Recessed Relief Panels)
  const tiers = 9;
  const tierHeight = 1.5;
  const baseWidth = 26.8;

  const panelFrameMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0xa69f8c, roughness: 0.9 })
  );

  for (let i = 0; i < tiers; i++) {
    const wBottom = baseWidth - i * 2.08;
    const wTop = wBottom - 0.68;
    const radiusTop = wTop / Math.SQRT2;
    const radiusBot = wBottom / Math.SQRT2;
    const tierGeo = trackGeo(
      geos,
      new THREE.CylinderGeometry(radiusTop, radiusBot, tierHeight, 4)
    );
    tierGeo.rotateY(Math.PI / 4);
    const tierMesh = new THREE.Mesh(tierGeo, mats.mayaLimestone);
    tierMesh.position.y = i * tierHeight + tierHeight / 2;
    tierMesh.castShadow = !isSoftwareGl;
    tierMesh.receiveShadow = true;
    root.add(tierMesh);

    // Recessed Maya tablero decorative molding inset panels on all 4 sloped faces
    const midW = (wBottom + wTop) * 0.5;
    const halfD = midW * 0.5;
    for (let f = 0; f < 4; f++) {
      const fGroup = new THREE.Group();
      fGroup.rotation.y = (f * Math.PI) / 2;
      for (const side of [-1, 1]) {
        const span = Math.max(0.8, midW * 0.25);
        const panel = new THREE.Mesh(
          trackGeo(geos, new THREE.BoxGeometry(span, tierHeight * 0.42, 0.14)),
          panelFrameMat
        );
        panel.position.set(side * (midW * 0.31), i * tierHeight + tierHeight * 0.56, halfD + 0.04);
        panel.rotation.x = -0.22;
        fGroup.add(panel);
      }
      root.add(fGroup);
    }
  }

  // 4 Monumental 91-Step Balustrades + Dense Staircase Steps
  const stairLength = 16.4;
  const stairHeight = tiers * tierHeight + 0.25;
  const rampAngle = Math.atan2(stairHeight, 8.8);
  const rampHypot = Math.hypot(stairHeight, 8.8);

  const serpentGoldMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xd97706,
      emissiveIntensity: 0.2,
      roughness: 0.55,
    })
  );

  for (let face = 0; face < 4; face++) {
    const stairGroup = new THREE.Group();
    stairGroup.rotation.y = (face * Math.PI) / 2;

    for (const bx of [-1.85, 1.85]) {
      const bal = new THREE.Mesh(
        trackGeo(geos, new THREE.BoxGeometry(0.55, 0.85, rampHypot)),
        mats.mayaLimestone
      );
      bal.position.set(bx, stairHeight / 2 + 0.35, baseWidth / 2 - 2.6);
      bal.rotation.x = -rampAngle;
      bal.castShadow = !isSoftwareGl;
      stairGroup.add(bal);
    }

    const core = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(3.2, 0.9, rampHypot)),
      mats.mayaLimestone
    );
    core.position.set(0, stairHeight / 2, baseWidth / 2 - 2.75);
    core.rotation.x = -rampAngle;
    stairGroup.add(core);

    // Dense carved limestone stairs (46 crisp visible step risers representing 91 steps)
    const stepsCount = 44;
    for (let s = 0; s < stepsCount; s++) {
      const t = s / stepsCount;
      const step = new THREE.Mesh(
        trackGeo(geos, new THREE.BoxGeometry(3.2, 0.26, 0.45)),
        mats.mayaLimestone
      );
      step.position.set(
        0,
        0.18 + t * stairHeight,
        baseWidth / 2 + 1.75 - t * (stairLength - 7.5)
      );
      stairGroup.add(step);
    }

    // Iconic Sculpted Feathered Serpent Heads (Kukulcán) at the base of the North Staircase (face === 2)
    if (face === 2) {
      for (const sx of [-1.85, 1.85]) {
        const sHead = new THREE.Group();
        sHead.position.set(sx, 0.6, baseWidth / 2 + 2.35);

        const skull = new THREE.Mesh(
          trackGeo(geos, new THREE.BoxGeometry(0.92, 0.88, 1.38)),
          mats.mayaLimestone
        );
        sHead.add(skull);

        const upperJaw = new THREE.Mesh(
          trackGeo(geos, new THREE.BoxGeometry(0.76, 0.34, 0.72)),
          mats.mayaLimestone
        );
        upperJaw.position.set(0, 0.2, 0.78);
        sHead.add(upperJaw);

        const lowerJaw = new THREE.Mesh(
          trackGeo(geos, new THREE.BoxGeometry(0.7, 0.22, 0.65)),
          mats.mayaLimestone
        );
        lowerJaw.position.set(0, -0.32, 0.74);
        sHead.add(lowerJaw);

        // Carved Stone Fangs + Plumed Collar Ruff
        for (const fx of [-0.22, 0.22]) {
          const fang = new THREE.Mesh(
            trackGeo(geos, new THREE.ConeGeometry(0.06, 0.26, 6)).rotateX(Math.PI),
            mats.mayaLimestone
          );
          fang.position.set(fx, -0.02, 1.0);
          sHead.add(fang);
        }

        const ruff = new THREE.Mesh(
          trackGeo(geos, new THREE.BoxGeometry(1.12, 1.08, 0.3)),
          mats.mayaLimestone
        );
        ruff.position.set(0, 0.12, -0.62);
        sHead.add(ruff);

        stairGroup.add(sHead);
      }

      // Equinox Sunlight Serpent Triangles (7 Glowing Isosceles Projections Along West Balustrade)
      for (let t = 0; t < 7; t++) {
        const triShape = new THREE.Shape();
        triShape.moveTo(0, 0);
        triShape.lineTo(0.85, 0.5);
        triShape.lineTo(0, 1.0);
        triShape.closePath();
        const tri = new THREE.Mesh(
          trackGeo(geos, new THREE.ShapeGeometry(triShape)),
          serpentGoldMat
        );
        tri.position.set(-2.15, 1.85 + t * 1.48, baseWidth / 2 + 1.05 - t * 1.1);
        tri.rotation.y = Math.PI / 2;
        stairGroup.add(tri);
      }
    }

    root.add(stairGroup);
  }

  // Summit Temple of Kukulcán with Recessed Portal Shadow, Carved Lintel & Roof Crest
  const summitY = tiers * tierHeight;
  const temple = new THREE.Group();
  temple.position.y = summitY;
  root.add(temple);

  const templeBody = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(5.6, 2.9, 5.6)),
    mats.mayaLimestone
  );
  templeBody.position.y = 1.45;
  templeBody.castShadow = !isSoftwareGl;
  temple.add(templeBody);

  const templeRoof = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(6.1, 0.65, 6.1)),
    mats.mayaLimestone
  );
  templeRoof.position.y = 3.15;
  temple.add(templeRoof);

  const templeDoorMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x1a1915, roughness: 0.95 })
  );
  for (let d = 0; d < 4; d++) {
    const dg = new THREE.Group();
    dg.rotation.y = (d * Math.PI) / 2;
    const door = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(1.9, 2.0, 0.25)),
      templeDoorMat
    );
    door.position.set(0, 1.05, 2.75);
    dg.add(door);
    temple.add(dg);
  }

  // Sacred Organic Tropical Ceiba Jungle Tree Perimeter (Multi-Branch & Organic Crown Clusters)
  const treeCount = 30;
  const trunkGeo = trackGeo(geos, new THREE.CylinderGeometry(0.32, 0.56, 4.8, 10));
  trunkGeo.translate(0, 2.4, 0);
  const crownGeo1 = trackGeo(geos, createOrganicCanopyGeometry(3.4, 0.62, 1.3, 2));
  crownGeo1.translate(0, 5.5, 0);
  const crownGeo2 = trackGeo(geos, createOrganicCanopyGeometry(2.3, 0.68, 4.8, 2));
  crownGeo2.translate(1.4, 6.2, 0.9);
  const trunkMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x4d3a2c, roughness: 0.92 })
  );

  const tMeshes = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const c1Meshes = new THREE.InstancedMesh(crownGeo1, mats.foliageCanopy, treeCount);
  const c2Meshes = new THREE.InstancedMesh(crownGeo2, mats.foliageCanopy, treeCount);
  for (let i = 0; i < treeCount; i++) {
    const ang = (i / treeCount) * Math.PI * 2;
    const rad = 32 + (i % 4) * 5.2;
    const sc = 0.85 + (i % 5) * 0.14;
    const _dummyMat = new THREE.Object3D();
    _dummyMat.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
    _dummyMat.rotation.set(0, ang * 2.1, 0);
    _dummyMat.scale.setScalar(sc);
    _dummyMat.updateMatrix();
    tMeshes.setMatrixAt(i, _dummyMat.matrix);
    c1Meshes.setMatrixAt(i, _dummyMat.matrix);
    c2Meshes.setMatrixAt(i, _dummyMat.matrix);
  }
  tMeshes.instanceMatrix.needsUpdate = true;
  c1Meshes.instanceMatrix.needsUpdate = true;
  c2Meshes.instanceMatrix.needsUpdate = true;
  c1Meshes.castShadow = !isSoftwareGl;
  root.add(tMeshes, c1Meshes, c2Meshes);

  const birds = createBirdsFlock(8, geos, localMats, 0x1e293b);
  birds.group.position.set(0, 2, 0);
  root.add(birds.group);

  const nightBeacon = new THREE.PointLight(0xf59e0b, 0, 40, 1.4);
  nightBeacon.position.set(0, summitY + 2, 0);
  root.add(nightBeacon);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(-25, 16.5, -28),
    defaultTarget: new THREE.Vector3(0, 6.2, 0),
    minDistance: 9,
    maxDistance: 85,
    update: (elapsed, _dt, env) => {
      birds.update(elapsed);
      const pulse = 0.72 + 0.28 * Math.sin(elapsed * 1.4);
      serpentGoldMat.emissiveIntensity = 0.25 + env.duskGlow * 1.15 + pulse * 0.28;
      nightBeacon.intensity = env.duskGlow * 18;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}
