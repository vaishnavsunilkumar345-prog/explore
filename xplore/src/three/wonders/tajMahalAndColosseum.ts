import * as THREE from 'three';
import { WonderMaterialLibrary } from '../wonderTextures';
import {
  _dummy,
  buildMediterraneanPine,
  createBirdsFlock,
  createFlutedColumnGeometry,
  createFresnelWaterMaterial,
  createMistSystem,
  createMughalPishtaqGeometry,
  createOnionDomeGeometry,
  createOrganicCanopyGeometry,
  createRomanArchBayGeometry,
  trackGeo,
  trackMat,
  WonderDioramaRuntime,
} from './shared';

function buildChhatriPavilion(
  radius: number,
  height: number,
  marbleMat: THREE.Material,
  brassMat: THREE.Material,
  geos: THREE.BufferGeometry[],
  castShadows: boolean
): THREE.Group {
  const g = new THREE.Group();
  const baseGeo = trackGeo(
    geos,
    new THREE.CylinderGeometry(radius * 1.1, radius * 1.15, 0.24, 8)
  );
  const base = new THREE.Mesh(baseGeo, marbleMat);
  base.position.y = 0.12;
  g.add(base);

  const colGeo = trackGeo(geos, createFlutedColumnGeometry(0.11, 0.13, height * 0.54, 10));
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(colGeo, marbleMat);
    col.position.set(
      Math.cos(ang) * radius * 0.8,
      0.24 + height * 0.27,
      Math.sin(ang) * radius * 0.8
    );
    col.castShadow = castShadows;
    g.add(col);
  }

  // Projecting sloped chhajja eaves
  const eaveGeo = trackGeo(
    geos,
    new THREE.CylinderGeometry(radius * 1.02, radius * 1.32, 0.24, 8)
  );
  const eave = new THREE.Mesh(eaveGeo, marbleMat);
  eave.position.y = 0.24 + height * 0.54;
  g.add(eave);

  const domeGeo = createOnionDomeGeometry(radius * 0.94, height * 0.5, geos);
  const dome = new THREE.Mesh(domeGeo, marbleMat);
  dome.position.y = 0.34 + height * 0.54;
  dome.castShadow = castShadows;
  g.add(dome);

  const finialGeo = trackGeo(geos, new THREE.CylinderGeometry(0.02, 0.08, height * 0.26, 8));
  const finial = new THREE.Mesh(finialGeo, brassMat);
  finial.position.y = 0.34 + height * 1.04 + height * 0.13;
  g.add(finial);

  return g;
}

/* --------------------------------------------------------------------------
 * 1. TAJ MAHAL (Agra, India)
 * -------------------------------------------------------------------------- */
export function buildTajMahal(
  mats: WonderMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  // Rich Textured Charbagh Grounds + Yamuna Riverfront
  const ground = new THREE.Mesh(
    trackGeo(geos, new THREE.CircleGeometry(180, 64)).rotateX(-Math.PI / 2),
    mats.gardenLawn
  );
  ground.receiveShadow = true;
  root.add(ground);

  const riverWaterMat = trackMat(
    localMats,
    createFresnelWaterMaterial({
      deepHex: '#0f3d47',
      shallowHex: '#2c6e78',
      skyHex: '#d8e8f8',
      opacity: 0.95,
    })
  );
  const river = new THREE.Mesh(
    trackGeo(geos, new THREE.PlaneGeometry(340, 80, 16, 8)).rotateX(-Math.PI / 2),
    riverWaterMat
  );
  river.position.set(0, 0.09, -56);
  root.add(river);

  // Red Sandstone Riverfront Terrace Platform
  const sandstonePlinth = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(62, 0.95, 36)),
    mats.mughalSandstone
  );
  sandstonePlinth.position.set(0, 0.475, -10.5);
  sandstonePlinth.receiveShadow = true;
  root.add(sandstonePlinth);

  // Twin Red Sandstone Flanking Pavilions (Mosque on West, Jawab on East) with real Pointed Iwans
  const sideIwanGeo = trackGeo(geos, createMughalPishtaqGeometry(7.2, 4.9, 1.1, 3.6, 3.8));
  const sideFlankIwanGeo = trackGeo(geos, createMughalPishtaqGeometry(4.4, 4.5, 0.9, 2.2, 3.1));
  const recessMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x361814, roughness: 0.92 })
  );

  const buildSideWing = (sideX: number) => {
    const wing = new THREE.Group();
    wing.position.set(sideX, 0.95, -10.5);
    wing.rotation.y = sideX < 0 ? Math.PI / 2 : -Math.PI / 2;

    const core = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(17.5, 4.7, 6.2)),
      mats.mughalSandstone
    );
    core.position.set(0, 2.35, -0.4);
    core.castShadow = !isSoftwareGl;
    core.receiveShadow = true;
    wing.add(core);

    // Center pointed Mughal Pishtaq facing Mausoleum
    const centerPortal = new THREE.Mesh(sideIwanGeo, mats.mughalSandstone);
    centerPortal.position.set(0, 0, 2.65);
    centerPortal.castShadow = !isSoftwareGl;
    wing.add(centerPortal);

    // Dark recessed alcove behind arches
    const alcove = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(14.5, 3.9, 0.6)),
      recessMat
    );
    alcove.position.set(0, 1.95, 2.2);
    wing.add(alcove);

    for (const sx of [-5.8, 5.8]) {
      const sideArch = new THREE.Mesh(sideFlankIwanGeo, mats.mughalSandstone);
      sideArch.position.set(sx, 0, 2.6);
      wing.add(sideArch);
    }

    const mainDome = new THREE.Mesh(
      createOnionDomeGeometry(2.3, 3.0, geos),
      mats.makranaMarble
    );
    mainDome.position.set(0, 4.7, -0.4);
    mainDome.castShadow = !isSoftwareGl;
    wing.add(mainDome);

    for (const dz of [-5.6, 5.6]) {
      const sideDome = new THREE.Mesh(
        createOnionDomeGeometry(1.4, 1.85, geos),
        mats.makranaMarble
      );
      sideDome.position.set(dz, 4.7, -0.4);
      wing.add(sideDome);
    }
    return wing;
  };
  root.add(buildSideWing(-23.2));
  root.add(buildSideWing(23.2));

  // White Makrana Marble Elevated Main Plinth + Recessed Niche Course + Double Stairway
  const marblePlinth = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(28.2, 1.7, 28.2)),
    mats.marbleTileFloor
  );
  marblePlinth.position.set(0, 1.8, -10.5);
  marblePlinth.castShadow = !isSoftwareGl;
  marblePlinth.receiveShadow = true;
  root.add(marblePlinth);

  const plinthCornice = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(28.7, 0.22, 28.7)),
    mats.makranaMarble
  );
  plinthCornice.position.set(0, 2.6, -10.5);
  root.add(plinthCornice);

  // Grand Mausoleum Core at Center of Plinth
  const mausoleum = new THREE.Group();
  mausoleum.position.set(0, 2.65, -10.5);
  root.add(mausoleum);

  // Chamfered Baghdat (8-sided) Tomb Structure
  const octGeo = trackGeo(geos, new THREE.CylinderGeometry(8.35, 8.35, 7.8, 8));
  octGeo.rotateY(Math.PI / 8);
  const tombCore = new THREE.Mesh(octGeo, mats.makranaMarble);
  tombCore.position.y = 3.9;
  tombCore.castShadow = !isSoftwareGl;
  tombCore.receiveShadow = true;
  mausoleum.add(tombCore);

  // Real Extruded Pointed Four-Centered Pishtaq Portal & Two-Story Side Arches
  const mainPishtaqGeo = trackGeo(geos, createMughalPishtaqGeometry(7.2, 9.0, 0.9, 4.3, 6.7));
  const sideNicheGeo = trackGeo(geos, createMughalPishtaqGeometry(2.15, 3.1, 0.55, 1.32, 2.25));
  const shadowAlcoveMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x262936, roughness: 0.88 })
  );
  const iwanWarmMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({
      color: 0xfff3d4,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.12,
      roughness: 0.55,
    })
  );

  for (let i = 0; i < 4; i++) {
    const faceGroup = new THREE.Group();
    faceGroup.rotation.y = (i * Math.PI) / 2;

    // Extruded marble Pishtaq frame + inlaid pietra dura inner rectangular surround
    const pishtaq = new THREE.Mesh(mainPishtaqGeo, mats.makranaMarble);
    pishtaq.position.set(0, 0, 7.55);
    pishtaq.castShadow = !isSoftwareGl;
    faceGroup.add(pishtaq);

    const inlayBorder = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(7.55, 9.25, 0.24)),
      mats.pietraDuraInlay
    );
    inlayBorder.position.set(0, 4.625, 7.12);
    faceGroup.add(inlayBorder);

    // Shadowed semi-vault interior behind pointed Pishtaq
    const deepVault = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(4.5, 6.8, 1.1)),
      shadowAlcoveMat
    );
    deepVault.position.set(0, 3.4, 6.95);
    faceGroup.add(deepVault);

    const warmSanctuary = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(2.0, 3.8, 0.3)),
      iwanWarmMat
    );
    warmSanctuary.position.set(0, 1.9, 7.05);
    faceGroup.add(warmSanctuary);

    // Stacked Two-Tier Side Bays with real Pointed Arch Cutouts
    for (const sx of [-4.95, 4.95]) {
      for (const sy of [0.2, 3.9]) {
        const nicheFrame = new THREE.Mesh(sideNicheGeo, mats.makranaMarble);
        nicheFrame.position.set(sx, sy, 7.58);
        nicheFrame.castShadow = !isSoftwareGl;
        faceGroup.add(nicheFrame);

        const nicheBack = new THREE.Mesh(
          trackGeo(geos, new THREE.BoxGeometry(1.4, 2.35, 0.3)),
          shadowAlcoveMat
        );
        nicheBack.position.set(sx, sy + 1.18, 7.36);
        faceGroup.add(nicheBack);
      }
    }

    // Two slender fluted guldasta pinnacles framing Pishtaq corners
    for (const sx of [-3.65, 3.65]) {
      const pinnacle = new THREE.Mesh(
        trackGeo(geos, new THREE.CylinderGeometry(0.11, 0.14, 2.3, 10)),
        mats.makranaMarble
      );
      pinnacle.position.set(sx, 9.8, 7.55);
      faceGroup.add(pinnacle);

      const bud = new THREE.Mesh(
        trackGeo(geos, new THREE.SphereGeometry(0.16, 10, 10)),
        mats.makranaMarble
      );
      bud.position.set(sx, 11.0, 7.55);
      faceGroup.add(bud);
    }

    mausoleum.add(faceGroup);
  }

  // Chamfered 45° Corner Double-Arch Bays
  for (let i = 0; i < 4; i++) {
    const cornerGroup = new THREE.Group();
    cornerGroup.rotation.y = Math.PI / 4 + (i * Math.PI) / 2;
    for (const sy of [0.2, 3.9]) {
      const cn = new THREE.Mesh(sideNicheGeo, mats.makranaMarble);
      cn.position.set(0, sy, 7.75);
      cornerGroup.add(cn);
      const cb = new THREE.Mesh(
        trackGeo(geos, new THREE.BoxGeometry(1.4, 2.3, 0.3)),
        shadowAlcoveMat
      );
      cb.position.set(0, sy + 1.15, 7.54);
      cornerGroup.add(cb);
    }
    mausoleum.add(cornerGroup);
  }

  // Grand Cylindrical Drum + Carved Lotus Molded Rim + Double Onion Dome + Brass Finial
  const drum = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(4.35, 4.45, 3.2, 40)),
    mats.makranaMarble
  );
  drum.position.y = 9.3;
  drum.castShadow = !isSoftwareGl;
  mausoleum.add(drum);

  const drumInlay = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(4.46, 4.46, 0.38, 40)),
    mats.pietraDuraInlay
  );
  drumInlay.position.y = 10.6;
  mausoleum.add(drumInlay);

  const mainDome = new THREE.Mesh(
    createOnionDomeGeometry(4.48, 7.6, geos),
    mats.makranaMarble
  );
  mainDome.position.y = 10.8;
  mainDome.castShadow = !isSoftwareGl;
  mausoleum.add(mainDome);

  // Inverted Lotus Crown at Dome Summit
  const lotusCrown = new THREE.Mesh(
    trackGeo(geos, new THREE.ConeGeometry(0.92, 0.85, 16)).rotateX(Math.PI),
    mats.makranaMarble
  );
  lotusCrown.position.y = 18.05;
  mausoleum.add(lotusCrown);

  // Burnished Brass Kalash Spire + Crescent Tip
  const spireShaft = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(0.08, 0.22, 3.2, 12)),
    mats.gildedBrass
  );
  spireShaft.position.y = 19.8;
  mausoleum.add(spireShaft);

  for (const [sy, sr] of [
    [18.8, 0.36],
    [19.55, 0.28],
    [20.2, 0.21],
  ]) {
    const bulb = new THREE.Mesh(
      trackGeo(geos, new THREE.SphereGeometry(sr, 16, 12)),
      mats.gildedBrass
    );
    bulb.position.y = sy;
    mausoleum.add(bulb);
  }

  // 4 Corner Chhatri Cupolas
  for (const [cx, cz] of [
    [-5.0, -5.0],
    [5.0, -5.0],
    [-5.0, 5.0],
    [5.0, 5.0],
  ]) {
    const chhatri = buildChhatriPavilion(
      1.42,
      3.7,
      mats.makranaMarble,
      mats.gildedBrass,
      geos,
      !isSoftwareGl
    );
    chhatri.position.set(cx, 7.8, cz);
    mausoleum.add(chhatri);
  }

  // 4 Corner Marble Minarets with Balconies & Chhatris
  for (const [mx, mz] of [
    [-12.1, -12.1],
    [12.1, -12.1],
    [-12.1, 12.1],
    [12.1, 12.1],
  ]) {
    const minGroup = new THREE.Group();
    minGroup.position.set(mx, 0, mz);
    minGroup.rotation.z = mx > 0 ? -0.02 : 0.02;
    minGroup.rotation.x = mz > 0 ? 0.02 : -0.02;

    const minBase = new THREE.Mesh(
      trackGeo(geos, new THREE.CylinderGeometry(1.22, 1.32, 1.1, 8)),
      mats.makranaMarble
    );
    minBase.position.y = 0.55;
    minGroup.add(minBase);

    const shaft = new THREE.Mesh(
      trackGeo(geos, new THREE.CylinderGeometry(0.7, 1.05, 11.0, 20)),
      mats.makranaMarble
    );
    shaft.position.y = 6.5;
    shaft.castShadow = !isSoftwareGl;
    minGroup.add(shaft);

    for (const by of [4.3, 7.8, 11.4]) {
      const balcony = new THREE.Mesh(
        trackGeo(geos, new THREE.CylinderGeometry(1.12, 0.86, 0.36, 16)),
        mats.makranaMarble
      );
      balcony.position.y = by;
      minGroup.add(balcony);
    }

    const cup = buildChhatriPavilion(
      0.76,
      2.35,
      mats.makranaMarble,
      mats.gildedBrass,
      geos,
      false
    );
    cup.position.y = 11.7;
    minGroup.add(cup);
    mausoleum.add(minGroup);
  }

  // Charbagh Paradise Gardens & Reflecting Pool
  const centerPoolStone = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(6.2, 0.3, 40)),
    mats.marbleTileFloor
  );
  centerPoolStone.position.set(0, 0.15, 24);
  centerPoolStone.receiveShadow = true;
  root.add(centerPoolStone);

  const crossWalk = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(46, 0.28, 4.6)),
    mats.marbleTileFloor
  );
  crossWalk.position.set(0, 0.14, 24);
  crossWalk.receiveShadow = true;
  root.add(crossWalk);

  const lotusTank = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(7.2, 0.44, 7.2)),
    mats.marbleTileFloor
  );
  lotusTank.position.set(0, 0.22, 24);
  root.add(lotusTank);

  const poolWaterMat = trackMat(
    localMats,
    createFresnelWaterMaterial({
      deepHex: '#0d4c5c',
      shallowHex: '#258496',
      skyHex: '#e2effc',
      opacity: 0.9,
    })
  );
  const poolWater = new THREE.Mesh(
    trackGeo(geos, new THREE.PlaneGeometry(3.4, 37.5, 16, 48)).rotateX(-Math.PI / 2),
    poolWaterMat
  );
  poolWater.position.set(0, 0.33, 24);
  root.add(poolWater);

  // Sunken Manicured Mughal Garden Lawns + Marble Curb Borders
  for (const [lx, lz] of [
    [-12.8, 13.5],
    [12.8, 13.5],
    [-12.8, 34.5],
    [12.8, 34.5],
  ]) {
    const lawn = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(17.8, 0.14, 15.8)),
      mats.gardenLawn
    );
    lawn.position.set(lx, 0.07, lz);
    lawn.receiveShadow = true;
    root.add(lawn);
  }

  // Organic Multi-Cluster Cypress Trees framing the Reflecting Pool (never flat green cones!)
  const trunkMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x4c3626, roughness: 0.92 })
  );
  const trunkGeo = trackGeo(geos, new THREE.CylinderGeometry(0.11, 0.18, 1.4, 8));
  trunkGeo.translate(0, 0.7, 0);
  const cypLowGeo = trackGeo(geos, createOrganicCanopyGeometry(0.65, 1.85, 3.1, 2));
  cypLowGeo.translate(0, 2.2, 0);
  const cypTopGeo = trackGeo(geos, createOrganicCanopyGeometry(0.45, 2.1, 7.4, 2));
  cypTopGeo.translate(0, 3.85, 0);

  const cypressPositions: [number, number][] = [];
  for (let z = 8; z <= 40; z += 4.2) {
    if (Math.abs(z - 24) < 3.6) continue;
    cypressPositions.push([-4.4, z], [4.4, z]);
  }
  const cTrunks = new THREE.InstancedMesh(trunkGeo, trunkMat, cypressPositions.length);
  const cLow = new THREE.InstancedMesh(cypLowGeo, mats.foliageCanopy, cypressPositions.length);
  const cTop = new THREE.InstancedMesh(cypTopGeo, mats.foliageCanopy, cypressPositions.length);
  cypressPositions.forEach(([cx, cz], idx) => {
    _dummy.position.set(cx, 0.14, cz);
    _dummy.rotation.set(0, idx * 1.1, 0);
    _dummy.scale.setScalar(0.88 + (idx % 3) * 0.14);
    _dummy.updateMatrix();
    cTrunks.setMatrixAt(idx, _dummy.matrix);
    cLow.setMatrixAt(idx, _dummy.matrix);
    cTop.setMatrixAt(idx, _dummy.matrix);
  });
  cTrunks.instanceMatrix.needsUpdate = true;
  cLow.instanceMatrix.needsUpdate = true;
  cTop.instanceMatrix.needsUpdate = true;
  cLow.castShadow = !isSoftwareGl;
  cTop.castShadow = !isSoftwareGl;
  root.add(cTrunks, cLow, cTop);

  // Animated Fountain Plumes down the Reflecting Pool
  const fountainCount = 9;
  const fountainGeo = trackGeo(geos, new THREE.CylinderGeometry(0.05, 0.22, 1.2, 10));
  const fountainMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.78,
      roughness: 0.15,
    })
  );
  const fountainMesh = new THREE.InstancedMesh(fountainGeo, fountainMat, fountainCount);
  fountainMesh.frustumCulled = false;
  root.add(fountainMesh);

  const mist = createMistSystem(
    18,
    80,
    30,
    0.8,
    3.6,
    [7, 13],
    localMats,
    mats.mistSpriteTex,
    0xf8fafc,
    0.2
  );
  mist.group.position.z = -40;
  root.add(mist.group);

  const birds = createBirdsFlock(8, geos, localMats, 0xf1f5f9);
  birds.group.position.set(0, 2, -10);
  root.add(birds.group);

  const domeGlowLight = new THREE.PointLight(0xffedd5, 0, 50, 1.4);
  domeGlowLight.position.set(0, 7.5, -1);
  root.add(domeGlowLight);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(24, 15.5, 44),
    defaultTarget: new THREE.Vector3(0, 8.2, -4),
    minDistance: 8,
    maxDistance: 92,
    update: (elapsed, _dt, env) => {
      poolWaterMat.uniforms.uTime.value = elapsed;
      poolWaterMat.uniforms.uSunDir.value.copy(env.sunDir);
      riverWaterMat.uniforms.uTime.value = elapsed * 0.7;
      riverWaterMat.uniforms.uSunDir.value.copy(env.sunDir);

      for (let i = 0; i < fountainCount; i++) {
        const z = 8 + i * 4;
        const jetPulse = 0.72 + 0.35 * Math.sin(elapsed * 4.2 + i * 0.8);
        _dummy.position.set(0, 0.38 + jetPulse * 0.45, z);
        _dummy.rotation.set(0, elapsed * 2 + i, 0);
        _dummy.scale.set(1, jetPulse, 1);
        _dummy.updateMatrix();
        fountainMesh.setMatrixAt(i, _dummy.matrix);
      }
      fountainMesh.instanceMatrix.needsUpdate = true;

      mist.update(elapsed);
      birds.update(elapsed);

      iwanWarmMat.emissiveIntensity = 0.1 + env.duskGlow * 1.5;
      domeGlowLight.intensity = env.duskGlow * 22;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/* --------------------------------------------------------------------------
 * 2. COLOSSEUM (Rome, Italy)
 * -------------------------------------------------------------------------- */
export function buildColosseum(
  mats: WonderMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  // Roman Cobblestone Piazza & Elliptical Travertine Stylobate
  const piazzaGround = new THREE.Mesh(
    trackGeo(geos, new THREE.CircleGeometry(170, 64)).rotateX(-Math.PI / 2),
    mats.piazzaCobble
  );
  piazzaGround.receiveShadow = true;
  root.add(piazzaGround);

  const travertinePlinth = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(23.6, 24.1, 0.42, 64)),
    mats.romanTravertine
  );
  travertinePlinth.scale.set(1.2, 1, 1.0);
  travertinePlinth.position.y = 0.21;
  travertinePlinth.receiveShadow = true;
  root.add(travertinePlinth);

  const darkRecessMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x221d18, roughness: 0.92 })
  );

  // Authentic Elliptical Proportions (189m x 156m)
  const rxOuter = 19.2;
  const rzOuter = 15.8;
  const rxInner = 11.2;
  const rzInner = 8.4;

  // Exposed Hypogeum Basement Arena Floor + Brick Subterranean Labyrinth
  const hypogeumBase = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(11.1, 11.1, 0.28, 48)),
    darkRecessMat
  );
  hypogeumBase.scale.set(1, 1, rzInner / rxInner);
  hypogeumBase.position.y = 0.22;
  root.add(hypogeumBase);

  for (const scale of [0.38, 0.6, 0.82]) {
    const wallRing = new THREE.Mesh(
      trackGeo(geos, new THREE.TorusGeometry(11.1 * scale, 0.22, 6, 44)).rotateX(Math.PI / 2),
      mats.romanBrick
    );
    wallRing.scale.set(1, 1, rzInner / rxInner);
    wallRing.position.y = 0.85;
    wallRing.castShadow = !isSoftwareGl;
    root.add(wallRing);
  }

  for (let x = -8.5; x <= 8.5; x += 2.6) {
    const corrWall = new THREE.Mesh(
      trackGeo(
        geos,
        new THREE.BoxGeometry(0.32, 1.25, 11.8 * Math.sqrt(Math.max(0.1, 1 - (x / 11) ** 2)))
      ),
      mats.romanBrick
    );
    corrWall.position.set(x, 0.9, 0);
    root.add(corrWall);
  }

  // Reconstructed Wooden Arena Stage Deck Covered with Gold Sand (Eastern Wedge)
  const woodDeck = new THREE.Mesh(
    trackGeo(geos, new THREE.CylinderGeometry(11.0, 11.0, 0.24, 32, 1, false, -0.45, 1.35)),
    mats.arenaSand
  );
  woodDeck.scale.set(1, 1, rzInner / rxInner);
  woodDeck.position.y = 1.68;
  woodDeck.receiveShadow = true;
  root.add(woodDeck);

  const woodRimMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x7b5636, roughness: 0.86 })
  );
  const liftPlatform = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(2.1, 0.25, 1.7)),
    woodRimMat
  );
  liftPlatform.position.set(-1.5, 0.8, 0.4);
  root.add(liftPlatform);

  // Elliptical Terraced Seating Bowl (Cavea) + Inner Brick Arcade Backing Rings
  const caveaSteps = 6;
  for (let s = 0; s < caveaSteps; s++) {
    const t = s / (caveaSteps - 1);
    const rx = THREE.MathUtils.lerp(rxInner + 0.5, rxOuter - 1.6, t);
    const rz = THREE.MathUtils.lerp(rzInner + 0.5, rzOuter - 1.6, t);
    const seatGeo = trackGeo(geos, new THREE.TorusGeometry(rx, 0.78, 8, 56)).rotateX(
      Math.PI / 2
    );
    const seatMesh = new THREE.Mesh(
      seatGeo,
      s % 2 === 0 ? mats.romanTravertine : mats.romanBrick
    );
    seatMesh.scale.set(1, 1, rz / rx);
    seatMesh.position.y = 1.9 + s * 1.02;
    seatMesh.receiveShadow = true;
    root.add(seatMesh);
  }

  // Inner Ambulatory Masonry Wall Supporting Lower Southern Facade (Visible through Cutaway)
  const innerWallBayGeo = trackGeo(geos, createRomanArchBayGeometry(1.75, 2.55, 0.9, 1.0, 1.85));

  // OUTER TRAVERTINE FACADE WITH TRUE EXTRUDED SEMICIRCULAR ROMAN ARCH BAYS!
  const bayCount = 60;
  const outerBayGeo = trackGeo(geos, createRomanArchBayGeometry(2.02, 2.72, 1.05, 1.24, 2.02));
  const corniceGeo = trackGeo(geos, new THREE.BoxGeometry(2.16, 0.34, 1.38));
  const atticGeo = trackGeo(geos, new THREE.BoxGeometry(2.06, 2.95, 1.0));
  const pilasterGeo = trackGeo(geos, new THREE.BoxGeometry(0.28, 2.95, 1.18));
  const colGeo = trackGeo(geos, createFlutedColumnGeometry(0.15, 0.18, 2.45, 12));

  const outerBayMats: THREE.Matrix4[] = [];
  const innerBayMats: THREE.Matrix4[] = [];
  const corniceMats: THREE.Matrix4[] = [];
  const atticMats: THREE.Matrix4[] = [];
  const pilasterMats: THREE.Matrix4[] = [];
  const colMats: THREE.Matrix4[] = [];
  const lanternPositions: THREE.Vector3[] = [];

  for (let b = 0; b < bayCount; b++) {
    const theta = (b / bayCount) * Math.PI * 2;
    const x = Math.cos(theta) * rxOuter;
    const z = Math.sin(theta) * rzOuter;
    const nx = Math.cos(theta) / rxOuter;
    const nz = Math.sin(theta) / rzOuter;
    const yaw = Math.atan2(nx, nz);

    // Authentic 1349 Earthquake Cutaway: intact 4 tiers on North/West (sin(theta) <= 0.14), 2 tiers on South
    const isIntactNorth = Math.sin(theta) <= 0.14;
    const isStepEdge = Math.sin(theta) > 0.14 && Math.sin(theta) < 0.34;
    const outerTierCount = isIntactNorth ? 3 : isStepEdge ? 3 : 2;

    for (let tier = 0; tier < outerTierCount; tier++) {
      // At step transition drop off the 3rd tier cleanly
      if (isStepEdge && tier === 2 && b % 2 === 0) continue;

      const y = 0.42 + tier * 2.78;
      _dummy.position.set(x, y, z);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      outerBayMats.push(_dummy.matrix.clone());

      // Engaged half-column flanking right pier of bay
      const tx = Math.cos(yaw) * 0.96;
      const tz = -Math.sin(yaw) * 0.96;
      _dummy.position.set(
        x + tx + Math.sin(yaw) * 0.46,
        y + 1.32,
        z + tz + Math.cos(yaw) * 0.46
      );
      _dummy.updateMatrix();
      colMats.push(_dummy.matrix.clone());

      // Projecting horizontal cornice belt
      _dummy.position.set(x, y + 2.74, z);
      _dummy.updateMatrix();
      corniceMats.push(_dummy.matrix.clone());

      if (tier === 0 && b % 4 === 0) {
        lanternPositions.push(new THREE.Vector3(x * 0.88, 1.4, z * 0.88));
      }
    }

    // Inner Brick/Travertine Arcade Ring behind outer facade
    const ix = Math.cos(theta) * (rxOuter - 2.35);
    const iz = Math.sin(theta) * (rzOuter - 2.35);
    for (let tier = 0; tier < 2; tier++) {
      _dummy.position.set(ix, 0.42 + tier * 2.72, iz);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      innerBayMats.push(_dummy.matrix.clone());
    }

    // 4th-Story Intact Northern Attic Wall with Pilasters
    if (isIntactNorth) {
      const ay = 0.42 + 3 * 2.78 + 1.48;
      _dummy.position.set(x, ay, z);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      atticMats.push(_dummy.matrix.clone());

      const tx = Math.cos(yaw) * 0.98;
      const tz = -Math.sin(yaw) * 0.98;
      _dummy.position.set(x + tx, ay, z + tz);
      _dummy.updateMatrix();
      pilasterMats.push(_dummy.matrix.clone());
    }
  }

  const makeInst = (
    g: THREE.BufferGeometry,
    m: THREE.Material,
    list: THREE.Matrix4[],
    shadow: boolean
  ) => {
    const im = new THREE.InstancedMesh(g, m, list.length);
    list.forEach((mat4, i) => im.setMatrixAt(i, mat4));
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = shadow;
    im.receiveShadow = true;
    root.add(im);
  };

  makeInst(outerBayGeo, mats.romanTravertine, outerBayMats, !isSoftwareGl);
  makeInst(innerWallBayGeo, mats.romanBrick, innerBayMats, false);
  makeInst(corniceGeo, mats.romanTravertine, corniceMats, !isSoftwareGl);
  makeInst(colGeo, mats.romanTravertine, colMats, false);
  makeInst(atticGeo, mats.romanTravertine, atticMats, !isSoftwareGl);
  makeInst(pilasterGeo, mats.romanTravertine, pilasterMats, false);

  // Mediterranean Stone Pines (Pinus pinea) framing the Piazza with multi-cluster foliage canopies
  const trunkGeo = trackGeo(geos, new THREE.CylinderGeometry(0.18, 0.28, 4.8, 10));
  const crownGeo = trackGeo(geos, createOrganicCanopyGeometry(1.9, 0.45, 5.2, 2));
  const pineTrunkMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 })
  );
  const pineAngles = [0.55, 0.98, 1.48, 2.08, 3.78, 4.32, 5.15, 5.68];
  pineAngles.forEach((ang, i) => {
    const r = 27.5 + (i % 3) * 3.5;
    const pine = buildMediterraneanPine(
      trunkGeo,
      crownGeo,
      pineTrunkMat,
      mats.foliageCanopy,
      0.86 + (i % 3) * 0.16,
      !isSoftwareGl
    );
    pine.position.set(Math.cos(ang) * r * 1.14, 0, Math.sin(ang) * r);
    pine.rotation.y = ang * 1.7;
    root.add(pine);
  });

  // Twilight Arch Uplighting
  const archLights: THREE.PointLight[] = [];
  for (let i = 0; i < 4; i++) {
    const p = lanternPositions[i * 3] ?? new THREE.Vector3(0, 3, 0);
    const l = new THREE.PointLight(0xffb74d, 0, 28, 1.5);
    l.position.set(p.x, 3.5, p.z);
    root.add(l);
    archLights.push(l);
  }

  const birds = createBirdsFlock(10, geos, localMats, 0x1f2937);
  birds.group.position.set(0, 1.5, 0);
  root.add(birds.group);

  return {
    root,
    defaultCameraPos: new THREE.Vector3(28, 18.5, 34),
    defaultTarget: new THREE.Vector3(0, 4.8, 0),
    minDistance: 10,
    maxDistance: 92,
    update: (elapsed, _dt, env) => {
      liftPlatform.position.y = 0.65 + 0.95 * (0.5 + 0.5 * Math.sin(elapsed * 0.7));
      birds.update(elapsed);
      for (let i = 0; i < archLights.length; i++) {
        archLights[i].intensity = env.duskGlow * (18 + Math.sin(elapsed * 2 + i) * 1.5);
      }
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}
