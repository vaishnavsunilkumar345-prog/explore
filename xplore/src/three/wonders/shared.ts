import * as THREE from 'three';

export interface WonderDioramaRuntime {
  root: THREE.Group;
  defaultCameraPos: THREE.Vector3;
  defaultTarget: THREE.Vector3;
  minDistance: number;
  maxDistance: number;
  update: (
    elapsed: number,
    dt: number,
    env: { duskGlow: number; sunDir: THREE.Vector3 }
  ) => void;
  dispose: () => void;
}

export const _dummy = new THREE.Object3D();

export function trackGeo<T extends THREE.BufferGeometry>(
  list: THREE.BufferGeometry[],
  g: T
): T {
  list.push(g);
  return g;
}

export function trackMat<T extends THREE.Material>(
  list: THREE.Material[],
  m: T
): T {
  list.push(m);
  return m;
}

/* --------------------------------------------------------------------------
 * PHYSICAL ATMOSPHERIC SKY DOME (Rayleigh + Mie + Drifting Cirrus Clouds)
 * -------------------------------------------------------------------------- */
export interface SkyDomeHandle {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  dispose: () => void;
}

export function createAtmosphericSkyDome(radius = 290): SkyDomeHandle {
  const geo = new THREE.SphereGeometry(radius, 48, 32);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTopColor: { value: new THREE.Color('#2563eb') },
      uHorizonColor: { value: new THREE.Color('#dbeafe') },
      uGroundColor: { value: new THREE.Color('#1f2937') },
      uSunDir: { value: new THREE.Vector3(0.5, 0.7, 0.4).normalize() },
      uSunColor: { value: new THREE.Color('#fff5e0') },
      uTime: { value: 0 },
      uCloudTint: { value: new THREE.Color('#ffffff') },
      uDuskGlow: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGroundColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uCloudTint;
      uniform float uTime;
      uniform float uDuskGlow;
      varying vec3 vWorldDir;

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbmCloud(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = dir.y;

        // Above horizon: smooth physical gradient; below: blend to terrain haze
        float upFactor = clamp(h, 0.0, 1.0);
        vec3 sky = mix(uHorizonColor, uTopColor, pow(upFactor, 0.52));
        if (h < 0.0) {
          sky = mix(uHorizonColor, uGroundColor, clamp(-h * 4.5, 0.0, 1.0));
        }

        // Solar disk & Mie scattering warm glow
        float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);
        float mie = pow(sunCos, 10.0) * (0.28 + uDuskGlow * 0.45);
        float disk = smoothstep(0.9993, 0.99985, sunCos) * (1.0 - uDuskGlow * 0.65);
        sky += uSunColor * (mie + disk * 2.1) * smoothstep(-0.08, 0.08, h);

        // Volumetric drifting altitude clouds projected onto celestial dome
        if (h > 0.015) {
          vec2 cloudUv = dir.xz / (h + 0.18) * 1.45 + vec2(uTime * 0.012, uTime * 0.005);
          float c1 = fbmCloud(cloudUv);
          float c2 = fbmCloud(cloudUv * 2.15 - vec2(uTime * 0.008, 0.0));
          float cloudDensity = smoothstep(0.51, 0.82, c1 * 0.72 + c2 * 0.34);
          float horizonFade = smoothstep(0.015, 0.24, h);
          vec3 litCloud = mix(uCloudTint, uSunColor, pow(sunCos, 4.0) * 0.55);
          sky = mix(sky, litCloud, cloudDensity * horizonFade * (0.68 - uDuskGlow * 0.35));
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.renderOrder = -10;

  return {
    mesh,
    material,
    dispose: () => {
      geo.dispose();
      material.dispose();
    },
  };
}

/* --------------------------------------------------------------------------
 * ANIMATED FRESNEL REFLECTIVE WATER SHADER
 * -------------------------------------------------------------------------- */
export function createFresnelWaterMaterial(options: {
  deepHex?: string;
  shallowHex?: string;
  skyHex?: string;
  opacity?: number;
} = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.5, 0.7, 0.4).normalize() },
      uDeepColor: { value: new THREE.Color(options.deepHex ?? '#0f3d4c') },
      uShallowColor: { value: new THREE.Color(options.shallowHex ?? '#1e7888') },
      uSkyColor: { value: new THREE.Color(options.skyHex ?? '#dbeafe') },
      uOpacity: { value: options.opacity ?? 0.92 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSkyColor;
      uniform float uOpacity;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec2 p = vWorldPos.xz;
        float w1 = sin(p.x * 2.4 + uTime * 1.4) * cos(p.y * 2.1 - uTime * 1.1);
        float w2 = sin(p.x * 5.7 - p.y * 4.3 + uTime * 2.1);
        float w3 = cos(p.x * 9.5 + p.y * 8.8 - uTime * 2.9);

        float dx = cos(p.x * 2.4 + uTime * 1.4) * 0.045 + cos(p.x * 5.7 - p.y * 4.3 + uTime * 2.1) * 0.028;
        float dz = -sin(p.y * 2.1 - uTime * 1.1) * 0.045 + sin(p.x * 9.5 + p.y * 8.8 - uTime * 2.9) * 0.025;
        vec3 N = normalize(vec3(-dx, 1.0, -dz));

        vec3 V = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 3.6);
        fresnel = clamp(0.14 + 0.86 * fresnel, 0.0, 1.0);

        vec3 baseWater = mix(uDeepColor, uShallowColor, 0.45 + 0.25 * (w1 * 0.5 + w2 * 0.3 + w3 * 0.2));
        vec3 col = mix(baseWater, uSkyColor, fresnel * 0.72);

        // Crisp sun specular sparkle
        vec3 H = normalize(normalize(uSunDir) + V);
        float spec = pow(max(dot(N, H), 0.0), 140.0);
        col += vec3(1.0, 0.96, 0.85) * spec * 1.25;

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
    transparent: true,
  });
}

/* --------------------------------------------------------------------------
 * ARCHITECTURAL EXTRUDED ARCHES, COLUMNS, DOMES & ORGANIC FOLIAGE
 * -------------------------------------------------------------------------- */

/** Semicircular Roman Colosseum bay with true hollow arched opening */
export function createRomanArchBayGeometry(
  bayW: number,
  bayH: number,
  depth: number,
  archW: number,
  archH: number
): THREE.ExtrudeGeometry {
  const halfW = bayW / 2;
  const halfA = archW / 2;
  const springY = Math.max(0.2, archH - halfA);

  const shape = new THREE.Shape();
  shape.moveTo(-halfW, 0);
  shape.lineTo(-halfA, 0);
  shape.lineTo(-halfA, springY);
  shape.absarc(0, springY, halfA, Math.PI, 0, true);
  shape.lineTo(halfA, 0);
  shape.lineTo(halfW, 0);
  shape.lineTo(halfW, bayH);
  shape.lineTo(-halfW, bayH);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/** Mughal pointed four-centered ogee Pishtaq portal frame with hollow arch cutout */
export function createMughalPishtaqGeometry(
  outerW: number,
  outerH: number,
  depth: number,
  archW: number,
  archH: number
): THREE.ExtrudeGeometry {
  const hw = outerW / 2;
  const aw = archW / 2;
  const springY = archH * 0.56;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-aw, 0);
  shape.lineTo(-aw, springY);
  shape.quadraticCurveTo(-aw * 0.88, archH * 0.88, 0, archH);
  shape.quadraticCurveTo(aw * 0.88, archH * 0.88, aw, springY);
  shape.lineTo(aw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, outerH);
  shape.lineTo(-hw, outerH);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/** Fluted classical column shaft (Corinthian / Roman) */
export function createFlutedColumnGeometry(
  rTop: number,
  rBot: number,
  height: number,
  flutes = 16
): THREE.CylinderGeometry {
  const radSegs = flutes * 3;
  const geo = new THREE.CylinderGeometry(rTop, rBot, height, radSegs, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.001 && Math.abs(y) < height * 0.46) {
      const ang = Math.atan2(z, x);
      const fluteGroove = Math.max(0, Math.cos(ang * flutes)) * 0.045 * r;
      const scale = (r - fluteGroove) / r;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/** Realistic Mughal Bulbous Onion Dome with Inverted Lotus Petals Base */
export function createOnionDomeGeometry(
  baseR: number,
  height: number,
  geos: THREE.BufferGeometry[]
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let r: number;
    if (t < 0.27) {
      const k = t / 0.27;
      r = baseR * (0.9 + 0.17 * Math.sin(k * Math.PI * 0.5));
    } else {
      const k = (t - 0.27) / 0.73;
      r = baseR * 1.07 * Math.pow(Math.cos(k * Math.PI * 0.5), 1.36);
    }
    pts.push(new THREE.Vector2(Math.max(0.002, r), t * height));
  }
  return trackGeo(geos, new THREE.LatheGeometry(pts, 40));
}

/** Organic displaced foliage cluster geometry (never raw geometric cones) */
export function createOrganicCanopyGeometry(
  radius: number,
  squashY: number,
  seed: number,
  detail = 2
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;
    const lump =
      0.86 +
      0.16 * Math.sin(nx * 5.2 + seed) * Math.cos(ny * 4.7 - seed) +
      0.12 * Math.sin(nz * 6.3 + seed * 1.4);
    pos.setXYZ(i, x * lump, y * squashY * lump, z * lump);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Realistic Italian Mediterranean Stone Pine (Pinus pinea) */
export function buildMediterraneanPine(
  trunkGeo: THREE.BufferGeometry,
  crownGeo: THREE.BufferGeometry,
  trunkMat: THREE.Material,
  foliageMat: THREE.Material,
  scale: number,
  castShadows: boolean
): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 2.4;
  trunk.castShadow = castShadows;
  g.add(trunk);

  const offsets: [number, number, number, number][] = [
    [0, 4.9, 0, 1.05],
    [-0.95, 4.75, 0.55, 0.72],
    [0.95, 4.7, -0.45, 0.7],
    [0.25, 5.1, 0.85, 0.68],
  ];
  for (const [ox, oy, oz, sc] of offsets) {
    const c = new THREE.Mesh(crownGeo, foliageMat);
    c.position.set(ox, oy, oz);
    c.scale.setScalar(sc);
    c.castShadow = castShadows;
    c.receiveShadow = true;
    g.add(c);
  }
  g.scale.setScalar(scale);
  return g;
}

export function createBirdsFlock(
  count: number,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[],
  color = 0x1e293b
): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.quadraticCurveTo(0.28, 0.14, 0.52, 0.02);
  wingShape.quadraticCurveTo(0.25, 0.04, 0, -0.05);
  wingShape.quadraticCurveTo(-0.25, 0.04, -0.52, 0.02);
  wingShape.quadraticCurveTo(-0.28, 0.14, 0, 0);

  const geo = trackGeo(geos, new THREE.ShapeGeometry(wingShape));
  geo.rotateX(Math.PI / 2);
  const mat = trackMat(
    mats,
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
  );

  const birds: {
    mesh: THREE.Mesh;
    radius: number;
    baseY: number;
    speed: number;
    phase: number;
  }[] = [];

  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(geo, mat);
    const scale = 0.62 + (i % 3) * 0.16;
    mesh.scale.setScalar(scale);
    group.add(mesh);
    birds.push({
      mesh,
      radius: 10 + (i % 5) * 4.2,
      baseY: 16 + (i % 4) * 2.8,
      speed: 0.22 + (i % 4) * 0.06,
      phase: (i / count) * Math.PI * 2,
    });
  }

  return {
    group,
    update: (t: number) => {
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        const ang = t * b.speed + b.phase;
        b.mesh.position.set(
          Math.cos(ang) * b.radius,
          b.baseY + Math.sin(t * 1.4 + b.phase) * 0.9,
          Math.sin(ang) * b.radius
        );
        b.mesh.rotation.y = -ang;
        b.mesh.rotation.z = Math.sin(t * 7.5 + b.phase) * 0.28;
      }
    },
  };
}

export function createMistSystem(
  count: number,
  areaX: number,
  areaZ: number,
  minY: number,
  maxY: number,
  scaleRange: [number, number],
  mats: THREE.Material[],
  tex: THREE.Texture,
  tintHex = 0xe2e8f0,
  baseOpacity = 0.22
): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const puffs: {
    sprite: THREE.Sprite;
    originX: number;
    originY: number;
    originZ: number;
    speed: number;
    amp: number;
    phase: number;
    baseOp: number;
  }[] = [];

  for (let i = 0; i < count; i++) {
    const mat = trackMat(
      mats,
      new THREE.SpriteMaterial({
        map: tex,
        color: tintHex,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
      })
    );
    const sprite = new THREE.Sprite(mat);
    const ox = (((i * 73) % 100) / 100 - 0.5) * areaX;
    const oz = (((i * 37) % 100) / 100 - 0.5) * areaZ;
    const oy = minY + (((i * 53) % 100) / 100) * (maxY - minY);
    const sc =
      scaleRange[0] + (((i * 29) % 100) / 100) * (scaleRange[1] - scaleRange[0]);
    sprite.scale.set(sc * 1.65, sc * 0.72, 1);
    sprite.position.set(ox, oy, oz);
    group.add(sprite);

    puffs.push({
      sprite,
      originX: ox,
      originY: oy,
      originZ: oz,
      speed: 0.14 + (i % 5) * 0.04,
      amp: 4 + (i % 4) * 2.5,
      phase: i * 1.17,
      baseOp: baseOpacity * (0.7 + (i % 3) * 0.18),
    });
  }

  return {
    group,
    update: (t: number) => {
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.sprite.position.x = p.originX + Math.sin(t * p.speed + p.phase) * p.amp;
        p.sprite.position.z =
          p.originZ + Math.cos(t * p.speed * 0.8 + p.phase) * (p.amp * 0.55);
        p.sprite.position.y = p.originY + Math.sin(t * 0.35 + p.phase) * 0.45;
        p.sprite.material.opacity =
          p.baseOp * (0.75 + 0.25 * Math.sin(t * 0.45 + p.phase));
      }
    },
  };
}
