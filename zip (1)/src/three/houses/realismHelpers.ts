import * as THREE from 'three';
import { fbm2D } from '../noise';
import { createOrganicCanopyGeometry, trackGeo, trackMat } from '../wonders/shared';

function seededRand(seed: number): () => number {
  let s = seed | 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}

/**
 * Recessed 3D Multi-Pane Glazed Window with Mullions, Sill, Optional Louvered Shutters, & Flower Box
 */
export function buildDetailedWindow(
  width: number,
  height: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  ironMat: THREE.Material,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[],
  options: {
    shutters?: boolean;
    shutterMat?: THREE.Material;
    flowerBox?: boolean;
    flowerColors?: number[];
    panesX?: number;
    panesY?: number;
    isSoftwareGl?: boolean;
  } = {}
): THREE.Group {
  const g = new THREE.Group();
  const panesX = options.panesX ?? 2;
  const panesY = options.panesY ?? 3;
  const frameT = 0.08;
  const depth = 0.16;

  // Outer timber casing rails
  const topBottomGeo = trackGeo(geos, new THREE.BoxGeometry(width + frameT * 2, frameT, depth));
  const leftRightGeo = trackGeo(geos, new THREE.BoxGeometry(frameT, height, depth));

  const topRail = new THREE.Mesh(topBottomGeo, frameMat);
  topRail.position.y = height * 0.5 + frameT * 0.5;
  const botSill = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(width + frameT * 3.2, frameT * 1.15, depth + 0.1)),
    frameMat
  );
  botSill.position.set(0, -height * 0.5 - frameT * 0.45, 0.03);

  const lStile = new THREE.Mesh(leftRightGeo, frameMat);
  lStile.position.x = -width * 0.5 - frameT * 0.5;
  const rStile = new THREE.Mesh(leftRightGeo, frameMat);
  rStile.position.x = width * 0.5 + frameT * 0.5;
  g.add(topRail, botSill, lStile, rStile);

  // Reflective glazing plane recessed inside casing
  const pane = new THREE.Mesh(
    trackGeo(geos, new THREE.PlaneGeometry(width, height)),
    glassMat
  );
  pane.position.z = -depth * 0.18;
  g.add(pane);

  // Wooden muntin crossbars
  for (let cx = 1; cx < panesX; cx++) {
    const bar = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(0.032, height, 0.045)),
      frameMat
    );
    bar.position.set(-width * 0.5 + (cx / panesX) * width, 0, -depth * 0.1);
    g.add(bar);
  }
  for (let cy = 1; cy < panesY; cy++) {
    const bar = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(width, 0.032, 0.045)),
      frameMat
    );
    bar.position.set(0, -height * 0.5 + (cy / panesY) * height, -depth * 0.1);
    g.add(bar);
  }

  // Open timber shutters with iron strap hinges
  if (options.shutters) {
    const sMat = options.shutterMat ?? frameMat;
    const sw = width * 0.48;
    for (const side of [-1, 1]) {
      const shutter = new THREE.Group();
      shutter.position.set(side * (width * 0.5 + frameT * 0.8), 0, depth * 0.45);
      shutter.rotation.y = side * -0.18;
      const panel = new THREE.Mesh(
        trackGeo(geos, new THREE.BoxGeometry(sw, height, 0.055)),
        sMat
      );
      panel.position.x = side * (sw * 0.5);
      panel.castShadow = !options.isSoftwareGl;
      shutter.add(panel);

      for (const hy of [-height * 0.34, height * 0.34]) {
        const strap = new THREE.Mesh(
          trackGeo(geos, new THREE.BoxGeometry(sw * 0.72, 0.045, 0.072)),
          ironMat
        );
        strap.position.set(side * (sw * 0.42), hy, 0);
        shutter.add(strap);
      }
      g.add(shutter);
    }
  }

  // Hewn timber planter box with leafy greenery + wildflowers
  if (options.flowerBox) {
    const box = new THREE.Mesh(
      trackGeo(geos, new THREE.BoxGeometry(width + 0.18, 0.24, 0.28)),
      frameMat
    );
    box.position.set(0, -height * 0.5 - 0.18, 0.16);
    g.add(box);

    const leafMat = trackMat(
      localMats,
      new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.88 })
    );
    const flCols = options.flowerColors ?? [0xe11d48, 0xf43f5e, 0xd946ef];
    const flMats = flCols.map((c) =>
      trackMat(localMats, new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 }))
    );

    const count = Math.max(5, Math.floor(width * 6));
    for (let i = 0; i < count; i++) {
      const fx = -width * 0.46 + (i / (count - 1)) * (width * 0.92);
      const leaf = new THREE.Mesh(
        trackGeo(geos, new THREE.DodecahedronGeometry(0.11, 1)),
        leafMat
      );
      leaf.scale.set(1.2, 0.8, 1.1);
      leaf.position.set(fx, -height * 0.5 - 0.04, 0.17);
      g.add(leaf);

      const bloom = new THREE.Mesh(
        trackGeo(geos, new THREE.DodecahedronGeometry(0.068, 0)),
        flMats[i % flMats.length]
      );
      bloom.position.set(fx + ((i % 2) - 0.5) * 0.05, -height * 0.5 + 0.06, 0.2 + (i % 3) * 0.03);
      g.add(bloom);
    }
  }

  return g;
}

/**
 * 3D Multi-Course Chiseled Stone Stack (for Authentic Chimneys, Pillars, Retaining Walls)
 */
export function buildStackedStoneColumn(
  w: number,
  h: number,
  d: number,
  courses: number,
  stoneMat: THREE.Material,
  mortarMat: THREE.Material,
  capMat: THREE.Material,
  geos: THREE.BufferGeometry[],
  seed: number,
  isSoftwareGl: boolean
): THREE.Group {
  const g = new THREE.Group();
  const rand = seededRand(seed);

  // Dark recessed mortar core
  const core = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(w * 0.88, h, d * 0.88)),
    mortarMat
  );
  core.position.y = h * 0.5;
  g.add(core);

  const courseH = h / courses;
  const blockGeo = trackGeo(geos, new THREE.BoxGeometry(1, 1, 1));
  const totalEst = courses * 6;
  const inst = new THREE.InstancedMesh(blockGeo, stoneMat, totalEst);
  inst.castShadow = !isSoftwareGl;
  inst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let idx = 0;

  for (let c = 0; c < courses; c++) {
    const cy = (c + 0.5) * courseH;
    const perim = 6;
    for (let s = 0; s < perim; s++) {
      if (idx >= totalEst) break;
      const ang = (s / perim) * Math.PI * 2 + (c % 2) * 0.52;
      const px = Math.cos(ang) * w * 0.28;
      const pz = Math.sin(ang) * d * 0.28;

      dummy.position.set(px, cy, pz);
      dummy.rotation.set(
        (rand() - 0.5) * 0.05,
        ang + (rand() - 0.5) * 0.15,
        (rand() - 0.5) * 0.05
      );
      dummy.scale.set(
        w * (0.42 + rand() * 0.16),
        courseH * (0.86 + rand() * 0.12),
        d * (0.42 + rand() * 0.16)
      );
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      const v = 0.78 + rand() * 0.34;
      color.setRGB(v, v * 0.98, v * 0.94);
      inst.setColorAt(idx, color);
      idx++;
    }
  }
  inst.count = idx;
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  g.add(inst);

  // Heavy Stone Drip Cap + Flue Coping Slabs (matching Swiss Chalet chimney)
  const cap = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(w * 1.24, 0.14, d * 1.24)),
    capMat
  );
  cap.position.y = h + 0.07;
  cap.castShadow = !isSoftwareGl;
  g.add(cap);

  const flueCap = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(w * 0.56, 0.32, d * 0.56)),
    stoneMat
  );
  flueCap.position.y = h + 0.28;
  g.add(flueCap);

  const topSlate = new THREE.Mesh(
    trackGeo(geos, new THREE.BoxGeometry(w * 0.92, 0.09, d * 0.92)),
    capMat
  );
  topSlate.position.y = h + 0.46;
  g.add(topSlate);

  return g;
}

/**
 * Multi-Tier Natural Conifer / Alpine Larch Forest via InstancedMesh
 */
export function buildConiferForest(
  spots: { x: number; z: number; scale: number }[],
  groundFn: (x: number, z: number) => number,
  barkMat: THREE.Material,
  foliageMat: THREE.Material,
  geos: THREE.BufferGeometry[],
  isSoftwareGl: boolean,
  seed = 101
): THREE.Group {
  const g = new THREE.Group();
  const count = spots.length;
  if (count === 0) return g;

  const rand = seededRand(seed);
  const trunkGeo = trackGeo(geos, new THREE.CylinderGeometry(0.11, 0.25, 5.4, 7));
  trunkGeo.translate(0, 2.7, 0);

  const boughGeo1 = trackGeo(geos, createOrganicCanopyGeometry(1.75, 0.92, 3.1, 2));
  const boughGeo2 = trackGeo(geos, createOrganicCanopyGeometry(1.38, 0.9, 6.2, 2));
  const boughGeo3 = trackGeo(geos, createOrganicCanopyGeometry(0.95, 0.85, 9.5, 2));

  const trunkInst = new THREE.InstancedMesh(trunkGeo, barkMat, count);
  const b1Inst = new THREE.InstancedMesh(boughGeo1, foliageMat, count);
  const b2Inst = new THREE.InstancedMesh(boughGeo2, foliageMat, count);
  const b3Inst = new THREE.InstancedMesh(boughGeo3, foliageMat, count);

  trunkInst.castShadow = !isSoftwareGl;
  b1Inst.castShadow = !isSoftwareGl;
  b2Inst.castShadow = !isSoftwareGl;
  b1Inst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const s = spots[i];
    const gy = groundFn(s.x, s.z) - 0.12;
    const sc = s.scale * (0.85 + rand() * 0.35);
    const ry = rand() * Math.PI * 2;
    const tiltX = (rand() - 0.5) * 0.06;
    const tiltZ = (rand() - 0.5) * 0.06;

    dummy.position.set(s.x, gy, s.z);
    dummy.rotation.set(tiltX, ry, tiltZ);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(s.x, gy + 2.4 * sc, s.z);
    dummy.updateMatrix();
    b1Inst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(s.x + (rand() - 0.5) * 0.15, gy + 3.65 * sc, s.z + (rand() - 0.5) * 0.15);
    dummy.rotation.y = ry + 1.1;
    dummy.updateMatrix();
    b2Inst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(s.x, gy + 4.8 * sc, s.z);
    dummy.rotation.y = ry + 2.2;
    dummy.updateMatrix();
    b3Inst.setMatrixAt(i, dummy.matrix);

    const gShift = 0.76 + rand() * 0.38;
    col.setRGB(gShift * 0.92, gShift * 1.05, gShift * 0.82);
    b1Inst.setColorAt(i, col);
    b2Inst.setColorAt(i, col);
    b3Inst.setColorAt(i, col);
  }

  for (const im of [trunkInst, b1Inst, b2Inst, b3Inst]) {
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
    g.add(im);
  }

  return g;
}

/**
 * Instanced Ground Grass Tufts & Blooming Alpine Wildflowers (e.g. Purple Fireweed)
 */
export function buildMeadowVegetation(
  bounds: { minR: number; maxR: number; countGrass: number; countFlowers: number },
  groundFn: (x: number, z: number) => number,
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[],
  options: {
    grassColors?: [number, number];
    flowerColors?: number[];
    seed?: number;
  } = {}
): THREE.Group {
  const g = new THREE.Group();
  const rand = seededRand(options.seed ?? 404);

  // Tapered curved grass blade cluster (3 crossed blades merged or single sleek triangle tuft)
  const bladeGeo = trackGeo(geos, new THREE.ConeGeometry(0.065, 0.52, 3));
  bladeGeo.translate(0, 0.26, 0);
  const grassMat = trackMat(
    localMats,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 })
  );
  const grassInst = new THREE.InstancedMesh(bladeGeo, grassMat, bounds.countGrass);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const darkG = new THREE.Color(options.grassColors?.[0] ?? 0x3b6324);
  const lightG = new THREE.Color(options.grassColors?.[1] ?? 0x769c38);

  for (let i = 0; i < bounds.countGrass; i++) {
    const r = bounds.minR + Math.sqrt(rand()) * (bounds.maxR - bounds.minR);
    const a = rand() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = groundFn(x, z) - 0.04;

    dummy.position.set(x, y, z);
    dummy.rotation.set((rand() - 0.5) * 0.35, rand() * Math.PI * 2, (rand() - 0.5) * 0.35);
    dummy.scale.set(0.8 + rand() * 0.6, 0.65 + rand() * 0.95, 0.8 + rand() * 0.6);
    dummy.updateMatrix();
    grassInst.setMatrixAt(i, dummy.matrix);

    col.copy(darkG).lerp(lightG, rand());
    grassInst.setColorAt(i, col);
  }
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  grassInst.computeBoundingSphere();
  g.add(grassInst);

  if (bounds.countFlowers > 0) {
    const stalkGeo = trackGeo(geos, new THREE.CylinderGeometry(0.025, 0.055, 0.42, 5));
    stalkGeo.translate(0, 0.52, 0);
    const stemGeo = trackGeo(geos, new THREE.CylinderGeometry(0.015, 0.022, 0.55, 4));
    stemGeo.translate(0, 0.27, 0);

    const flMat = trackMat(
      localMats,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 })
    );
    const stemMat = trackMat(
      localMats,
      new THREE.MeshStandardMaterial({ color: 0x3f6b2b, roughness: 0.88 })
    );

    const flInst = new THREE.InstancedMesh(stalkGeo, flMat, bounds.countFlowers);
    const stInst = new THREE.InstancedMesh(stemGeo, stemMat, bounds.countFlowers);
    const palette = (options.flowerColors ?? [0xc026d3, 0xd946ef, 0xe11d48, 0xf59e0b]).map(
      (hex) => new THREE.Color(hex)
    );

    for (let i = 0; i < bounds.countFlowers; i++) {
      const r = bounds.minR * 0.9 + rand() * (bounds.maxR * 0.62 - bounds.minR * 0.9);
      const a = rand() * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = groundFn(x, z) - 0.03;

      dummy.position.set(x, y, z);
      dummy.rotation.set((rand() - 0.5) * 0.28, rand() * Math.PI * 2, (rand() - 0.5) * 0.28);
      dummy.scale.setScalar(0.75 + rand() * 0.65);
      dummy.updateMatrix();
      flInst.setMatrixAt(i, dummy.matrix);
      stInst.setMatrixAt(i, dummy.matrix);

      flInst.setColorAt(i, palette[i % palette.length]);
    }
    for (const im of [flInst, stInst]) {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
      g.add(im);
    }
  }

  return g;
}

/**
 * Weathered Split-Plank Alpine Timber Fence Following Ground Contours
 */
export function buildTimberFence(
  points: [number, number][],
  groundFn: (x: number, z: number) => number,
  woodMat: THREE.Material,
  geos: THREE.BufferGeometry[],
  isSoftwareGl: boolean
): THREE.Group {
  const g = new THREE.Group();
  const postGeo = trackGeo(geos, new THREE.CylinderGeometry(0.08, 0.095, 1.25, 7));

  for (let i = 0; i < points.length; i++) {
    const [x0, z0] = points[i];
    const y0 = groundFn(x0, z0);

    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(x0, y0 + 0.55, z0);
    post.rotation.z = ((i % 3) - 1) * 0.04;
    post.castShadow = !isSoftwareGl;
    g.add(post);

    if (i < points.length - 1) {
      const [x1, z1] = points[i + 1];
      const y1 = groundFn(x1, z1);
      const dx = x1 - x0;
      const dz = z1 - z0;
      const dy = y1 - y0;
      const span = Math.hypot(dx, dy, dz);
      const yaw = Math.atan2(dx, dz);
      const pitch = Math.atan2(dy, Math.hypot(dx, dz));

      for (const railY of [0.48, 0.88]) {
        const board = new THREE.Mesh(
          trackGeo(geos, new THREE.BoxGeometry(0.055, 0.16, span + 0.12)),
          woodMat
        );
        board.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 + railY, (z0 + z1) * 0.5);
        board.rotation.order = 'YXZ';
        board.rotation.y = yaw;
        board.rotation.x = -pitch;
        board.castShadow = !isSoftwareGl;
        g.add(board);
      }
    }
  }
  return g;
}

/**
 * Natural Displaced Field Boulders Seated Into Ground
 */
export function buildBoulderCluster(
  spots: { x: number; z: number; rx: number; ry: number; rz: number }[],
  groundFn: (x: number, z: number) => number,
  stoneMat: THREE.Material,
  geos: THREE.BufferGeometry[],
  seed = 77,
  isSoftwareGl = false
): THREE.Group {
  const g = new THREE.Group();
  spots.forEach((b, i) => {
    const geo = trackGeo(geos, new THREE.IcosahedronGeometry(1, 2));
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const vx = p.getX(k);
      const vy = p.getY(k);
      const vz = p.getZ(k);
      const n = 1 + fbm2D(vx * 1.4 + i, vz * 1.4 + vy, 3, 2, 0.5, seed + i) * 0.28;
      p.setXYZ(k, vx * n, vy * n, vz * n);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, stoneMat);
    mesh.scale.set(b.rx, b.ry, b.rz);
    mesh.position.set(b.x, groundFn(b.x, b.z) + b.ry * 0.35, b.z);
    mesh.rotation.y = i * 1.1;
    mesh.castShadow = !isSoftwareGl;
    mesh.receiveShadow = true;
    g.add(mesh);
  });
  return g;
}
