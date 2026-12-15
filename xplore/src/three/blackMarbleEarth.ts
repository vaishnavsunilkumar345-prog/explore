import * as THREE from 'three';

export interface BlackMarbleEarthRig {
  group: THREE.Group;
  update: (camera: THREE.Camera, simElapsed: number) => void;
  dispose: () => void;
}

function createSunburstTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft outer cyan-blue atmospheric bloom
  const outer = ctx.createRadialGradient(half, half, 2, half, half, half * 0.92);
  outer.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  outer.addColorStop(0.07, 'rgba(235, 248, 255, 0.96)');
  outer.addColorStop(0.16, 'rgba(182, 224, 255, 0.56)');
  outer.addColorStop(0.32, 'rgba(116, 178, 238, 0.22)');
  outer.addColorStop(0.58, 'rgba(64, 124, 200, 0.06)');
  outer.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = outer;
  ctx.fillRect(0, 0, size, size);

  // Delicate vertical diffraction spike (matches orbital sunrise lens streak)
  ctx.save();
  ctx.translate(half, half);
  const vGrad = ctx.createLinearGradient(0, -half * 0.85, 0, half * 0.85);
  vGrad.addColorStop(0.0, 'rgba(200, 235, 255, 0.0)');
  vGrad.addColorStop(0.42, 'rgba(220, 242, 255, 0.18)');
  vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.65)');
  vGrad.addColorStop(0.58, 'rgba(220, 242, 255, 0.18)');
  vGrad.addColorStop(1.0, 'rgba(200, 235, 255, 0.0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(-2, -half * 0.85, 4, half * 1.7);

  // Subtle horizontal horizon glint
  const hGrad = ctx.createLinearGradient(-half * 0.62, 0, half * 0.62, 0);
  hGrad.addColorStop(0.0, 'rgba(200, 235, 255, 0.0)');
  hGrad.addColorStop(0.42, 'rgba(220, 242, 255, 0.14)');
  hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
  hGrad.addColorStop(0.58, 'rgba(220, 242, 255, 0.14)');
  hGrad.addColorStop(1.0, 'rgba(200, 235, 255, 0.0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(-half * 0.62, -1.5, half * 1.24, 3);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBlackMarbleSurfaceMaterial(
  lightsTex: THREE.Texture,
  waterTex: THREE.Texture,
  topoTex: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uLightsTex: { value: lightsTex },
      uWaterTex: { value: waterTex },
      uTopoTex: { value: topoTex },
      uSunDir: { value: new THREE.Vector3(0.68, 0.56, -0.47).normalize() },
      uTexelSize: { value: new THREE.Vector2(1.0 / 2048.0, 1.0 / 1024.0) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uLightsTex;
      uniform sampler2D uWaterTex;
      uniform sampler2D uTopoTex;
      uniform vec3 uSunDir;
      uniform vec2 uTexelSize;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;

      float sampleCity(vec2 uv) {
        vec3 c = texture2D(uLightsTex, uv).rgb;
        float lum = dot(c, vec3(0.45, 0.50, 0.05));
        // Strip the dark-navy land floor (<= 0.116) while preserving faint towns & corridors
        return clamp((lum - 0.135) / 0.865, 0.0, 1.0);
      }

      void main() {
        vec3 n = normalize(vWorldNormal);
        vec3 v = normalize(vViewDir);
        vec3 sunDir = normalize(uSunDir);

        float ndotl = dot(n, sunDir);
        float ndotv = clamp(dot(n, v), 0.0, 1.0);

        // Crisp land vs ocean mask (1.0 = ocean, 0.0 = land)
        float water = smoothstep(0.35, 0.65, texture2D(uWaterTex, vUv).r);
        float elev = texture2D(uTopoTex, vUv).r;

        // Subtle topographic normal perturbation for mountain ranges (Himalayas, Zagros, Alps, Andes)
        vec2 dx = vec2(uTexelSize.x * 2.0, 0.0);
        vec2 dy = vec2(0.0, uTexelSize.y * 2.0);
        float hL = texture2D(uTopoTex, vUv - dx).r;
        float hR = texture2D(uTopoTex, vUv + dx).r;
        float hD = texture2D(uTopoTex, vUv - dy).r;
        float hU = texture2D(uTopoTex, vUv + dy).r;

        vec3 upRef = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 tangent = normalize(cross(upRef, n));
        vec3 bitangent = normalize(cross(n, tangent));
        vec3 terrainNormal = normalize(n + tangent * ((hL - hR) * 2.8 * (1.0 - water)) + bitangent * ((hD - hU) * 2.8 * (1.0 - water)));

        float latDeg = (vUv.y - 0.5) * 180.0;
        float lonDeg = (vUv.x - 0.5) * 360.0;

        // Night-side dark Earth palette (matching Black Marble photography)
        vec3 oceanNight = vec3(0.009, 0.017, 0.032);
        vec3 oceanLit = vec3(0.045, 0.105, 0.165);

        vec3 landNight = vec3(0.046, 0.044, 0.038) + elev * vec3(0.034, 0.032, 0.026);
        vec3 landLit = vec3(0.115, 0.128, 0.140) + elev * vec3(0.09, 0.095, 0.10);

        // Arctic / Antarctic snow & ice sheets catching cool sunrise & twilight sheen
        float polarIce = smoothstep(61.0, 75.0, abs(latDeg) + elev * 15.0) * (1.0 - water * 0.45);
        vec3 iceNight = vec3(0.085, 0.115, 0.155);
        vec3 iceLit = vec3(0.58, 0.67, 0.76);

        float sunScatter = smoothstep(-0.34, 0.34, ndotl);
        float terrainGrazing = smoothstep(-0.24, 0.48, dot(terrainNormal, sunDir));

        vec3 landCol = mix(landNight, landLit, terrainGrazing);
        vec3 iceCol = mix(iceNight, iceLit, smoothstep(-0.36, 0.28, ndotl));
        landCol = mix(landCol, iceCol, polarIce);

        vec3 oceanCol = mix(oceanNight, oceanLit, sunScatter);
        // Grazing specular glint across sunlit ocean limb
        vec3 halfVec = normalize(sunDir + v);
        float oceanSpec = pow(max(dot(n, halfVec), 0.0), 26.0) * water * smoothstep(-0.18, 0.32, ndotl);
        oceanCol += vec3(0.22, 0.36, 0.48) * oceanSpec * 0.72;

        vec3 baseCol = mix(landCol, oceanCol, water);

        // Inner atmospheric Rayleigh rim glow across Earth's horizon edge
        float fresnel = pow(1.0 - ndotv, 3.8);
        float sunSide = smoothstep(-0.38, 0.78, ndotl);
        vec3 rimDark = vec3(0.075, 0.155, 0.255);
        vec3 rimSun = vec3(0.58, 0.84, 1.0);
        baseCol += mix(rimDark, rimSun, sunSide) * fresnel * (0.36 + 1.25 * sunSide);

        // City Lights with warm golden bloom + crisp white-gold cores
        float coreRaw = sampleCity(vUv);
        vec2 t1 = uTexelSize * 1.15;
        vec2 t2 = uTexelSize * 2.6;
        float haloNear = (
          sampleCity(vUv + vec2(t1.x, 0.0)) +
          sampleCity(vUv - vec2(t1.x, 0.0)) +
          sampleCity(vUv + vec2(0.0, t1.y)) +
          sampleCity(vUv - vec2(0.0, t1.y))
        ) * 0.25;
        float haloWide = (
          sampleCity(vUv + vec2(t2.x, t2.y)) +
          sampleCity(vUv + vec2(-t2.x, t2.y)) +
          sampleCity(vUv + vec2(t2.x, -t2.y)) +
          sampleCity(vUv + vec2(-t2.x, -t2.y))
        ) * 0.25;

        float core = pow(coreRaw, 0.76) * 1.65;
        float halo = pow(haloNear * 0.65 + haloWide * 0.35, 0.88) * 0.92;

        // Subtle cool violet-lavender hue in Western/Central Europe (matching photo)
        float euroRegion =
          smoothstep(-10.0, -2.0, lonDeg) *
          (1.0 - smoothstep(10.0, 20.0, lonDeg)) *
          smoothstep(42.0, 47.0, latDeg) *
          (1.0 - smoothstep(54.0, 59.0, latDeg));

        vec3 warmHalo = vec3(1.0, 0.56, 0.15);
        vec3 warmCore = mix(vec3(1.0, 0.78, 0.36), vec3(1.0, 0.96, 0.82), clamp(core * 0.7, 0.0, 1.0));

        vec3 euroHalo = vec3(0.62, 0.44, 1.0);
        vec3 euroCore = mix(vec3(0.80, 0.68, 1.0), vec3(0.98, 0.94, 1.0), clamp(core * 0.7, 0.0, 1.0));

        vec3 haloCol = mix(warmHalo, euroHalo, euroRegion * 0.76);
        vec3 coreCol = mix(warmCore, euroCore, euroRegion * 0.70);

        float nightMask = smoothstep(0.42, -0.05, ndotl);
        baseCol += (haloCol * halo + coreCol * core) * nightMask;

        gl_FragColor = vec4(baseCol, 1.0);
      }
    `,
  });
}

function createBlackMarbleCloudMaterial(cloudTex: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCloudTex: { value: cloudTex },
      uSunDir: { value: new THREE.Vector3(0.68, 0.56, -0.47).normalize() },
      uCloudOffset: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      void main() {
        vUv = uv;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uCloudTex;
      uniform vec3 uSunDir;
      uniform float uCloudOffset;
      varying vec2 vUv;
      varying vec3 vWorldNormal;

      void main() {
        vec3 n = normalize(vWorldNormal);
        float ndotl = dot(n, normalize(uSunDir));

        vec2 cuv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
        float rawCloud = texture2D(uCloudTex, cuv).r;
        // Blend away tiny polar-row pinch near exact north/south pole
        float polarSmooth = smoothstep(0.90, 0.985, vUv.y);
        float cloud = mix(rawCloud, 0.52, polarSmooth * 0.85);
        cloud = smoothstep(0.18, 0.86, cloud);

        float latDeg = (vUv.y - 0.5) * 180.0;
        float arcticBand = smoothstep(54.0, 74.0, latDeg);
        float sunLit = smoothstep(-0.22, 0.36, ndotl);

        // Clouds stay nearly invisible over dark night-side cities, glowing icy-silver near sunrise & Arctic
        float vis = clamp(sunLit * 0.88 + arcticBand * smoothstep(-0.52, 0.18, ndotl) * 0.55, 0.0, 1.0);
        vec3 cloudCol = mix(vec3(0.45, 0.56, 0.68), vec3(0.92, 0.96, 1.0), sunLit);

        gl_FragColor = vec4(cloudCol, cloud * vis * 0.72);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

function createBlackMarbleAtmosphereMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.68, 0.56, -0.47).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        vec3 n = normalize(vWorldNormal);
        vec3 v = normalize(vViewDir);
        // BackSide sphere at 1.06 * R: |dot(n, v)| is ~0.335 at Earth's surface edge and 0 at outer boundary
        float edge = clamp(abs(dot(n, v)) / 0.34, 0.0, 1.0);
        float halo = pow(edge, 3.0);

        float sunSide = smoothstep(-0.42, 0.82, dot(n, normalize(uSunDir)));
        vec3 darkAtmo = vec3(0.11, 0.22, 0.36);
        vec3 sunlitAtmo = vec3(0.56, 0.83, 1.0);
        vec3 col = mix(darkAtmo, sunlitAtmo, sunSide);

        float alpha = halo * (0.28 + 0.92 * sunSide);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
}

export function createBlackMarbleEarthGroup(
  earthRadius: number,
  anisotropy = 4
): BlackMarbleEarthRig {
  const group = new THREE.Group();
  const loader = new THREE.TextureLoader();

  const configureTex = (tex: THREE.Texture, repeatX = false) => {
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = repeatX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = anisotropy;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };

  const lightsTex = configureTex(loader.load('/assets/earth/earth_lights_2048.png'), true);
  const waterTex = configureTex(loader.load('/assets/earth/earth-water.png'), true);
  const topoTex = configureTex(loader.load('/assets/earth/earth-topology.png'), true);
  const cloudTex = configureTex(loader.load('/assets/earth/earth_clouds_1024.png'), true);

  const earthGeo = new THREE.SphereGeometry(earthRadius, 96, 64);
  const earthMat = createBlackMarbleSurfaceMaterial(lightsTex, waterTex, topoTex);
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  group.add(earthMesh);

  const cloudGeo = new THREE.SphereGeometry(earthRadius * 1.01, 72, 48);
  const cloudMat = createBlackMarbleCloudMaterial(cloudTex);
  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  group.add(cloudMesh);

  const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.06, 64, 48);
  const atmoMat = createBlackMarbleAtmosphereMaterial();
  const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
  group.add(atmoMesh);

  const flareTex = createSunburstTexture();
  const flareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xffffff,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
  });
  const flareSprite = new THREE.Sprite(flareMat);
  flareSprite.scale.setScalar(earthRadius * 0.72);
  group.add(flareSprite);

  const _camRight = new THREE.Vector3();
  const _camUp = new THREE.Vector3();
  const _camBack = new THREE.Vector3();
  const _limbDir = new THREE.Vector3();
  const _tangentNormal = new THREE.Vector3();
  const _sunDir = new THREE.Vector3();

  const update = (camera: THREE.Camera, simElapsed: number) => {
    camera.updateMatrixWorld();
    camera.matrixWorld.extractBasis(_camRight, _camUp, _camBack);
    _camBack.normalize();
    _camRight.normalize();
    _camUp.normalize();

    // Upper-right ~39 deg limb direction (matching 1:45-2:00 position in reference image)
    _limbDir
      .copy(_camRight)
      .multiplyScalar(0.775)
      .addScaledVector(_camUp, 0.632)
      .normalize();

    const dist = Math.max(earthRadius * 1.08, camera.position.length());
    const sinAlpha = Math.min(0.95, earthRadius / dist);
    const cosAlpha = Math.sqrt(Math.max(0.01, 1 - sinAlpha * sinAlpha));

    // Geometric horizon tangent point on the upper-right limb
    _tangentNormal
      .copy(_limbDir)
      .multiplyScalar(cosAlpha)
      .addScaledVector(_camBack, sinAlpha)
      .normalize();

    // Grazing sunrise direction peeking just behind the upper-right horizon
    _sunDir
      .copy(_limbDir)
      .multiplyScalar(0.88)
      .addScaledVector(_camBack, -0.475)
      .normalize();

    earthMat.uniforms.uSunDir.value.copy(_sunDir);
    cloudMat.uniforms.uSunDir.value.copy(_sunDir);
    atmoMat.uniforms.uSunDir.value.copy(_sunDir);
    cloudMat.uniforms.uCloudOffset.value = (simElapsed * 0.0022) % 1;

    // Place sunburst sprite right at the upper-right horizon limb
    flareSprite.position
      .copy(_tangentNormal)
      .multiplyScalar(earthRadius * 1.022)
      .addScaledVector(_camBack, -0.35);

    const scaleFactor = earthRadius * (0.58 + (dist / 32) * 0.14);
    flareSprite.scale.setScalar(scaleFactor);
  };

  const dispose = () => {
    earthGeo.dispose();
    earthMat.dispose();
    cloudGeo.dispose();
    cloudMat.dispose();
    atmoGeo.dispose();
    atmoMat.dispose();
    flareMat.dispose();
    flareTex.dispose();
    lightsTex.dispose();
    waterTex.dispose();
    topoTex.dispose();
    cloudTex.dispose();
  };

  return { group, update, dispose };
}
