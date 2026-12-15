import * as THREE from 'three';

const NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p) {
  float f = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    f += amp * snoise(p);
    p *= 2.07;
    amp *= 0.5;
  }
  return f;
}
`;

export function createSunSurfaceMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vObjPos;
      varying vec3 vViewDir;

      void main() {
        vObjPos = normalize(position);
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vObjPos;
      varying vec3 vViewDir;
      ${NOISE_GLSL}

      void main() {
        vec3 p = vObjPos * 4.2;
        float t = uTime * 0.14;
        float n1 = fbm(p + vec3(t, -t * 0.6, t * 0.4));
        float n2 = fbm(p * 2.4 + vec3(-t * 1.1, t * 0.8, n1 * 0.7));
        float granules = clamp(0.5 + 0.55 * n1 + 0.35 * n2, 0.0, 1.0);

        // Sunspot active magnetic regions
        float spots = snoise(vObjPos * 2.6 + vec3(0.0, t * 0.15, 0.0));
        float sunspotMask = smoothstep(0.52, 0.68, spots);

        vec3 darkPlasma = vec3(0.75, 0.16, 0.02);
        vec3 midPlasma = vec3(0.99, 0.55, 0.06);
        vec3 hotPlasma = vec3(1.0, 0.91, 0.56);

        vec3 col = mix(darkPlasma, midPlasma, smoothstep(0.18, 0.62, granules));
        col = mix(col, hotPlasma, smoothstep(0.62, 0.96, granules));
        col = mix(col, vec3(0.32, 0.08, 0.01), sunspotMask * 0.72);

        // Realistic solar limb darkening & fiery rim
        float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
        float limb = pow(ndotv, 0.42);
        vec3 limbRim = vec3(1.0, 0.34, 0.04) * pow(1.0 - ndotv, 2.2) * 0.85;

        vec3 finalColor = col * (0.55 + 0.75 * limb) + limbRim;
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
  });
}

export function createSunCoronaMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vObjPos;
      void main() {
        vObjPos = normalize(position);
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vObjPos;
      ${NOISE_GLSL}

      void main() {
        float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
        float rim = pow(clamp(1.0 - ndotv, 0.0, 1.0), 3.4);
        float streamer = 0.75 + 0.25 * snoise(vObjPos * 5.0 + vec3(uTime * 0.12));
        vec3 col = mix(vec3(1.0, 0.42, 0.05), vec3(1.0, 0.85, 0.42), rim);
        float alpha = rim * streamer * 0.68;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
}

export function createAtmosphereMaterial(
  colorHex: string,
  intensity = 0.45
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 mvPos = viewMatrix * worldPos;
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform vec3 uSunPos;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;

      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewDir);
        float rim = pow(clamp(1.0 - abs(dot(n, v)), 0.0, 1.0), 3.1);

        // Brighter atmospheric scattering on the sun-lit hemisphere
        vec3 worldNormal = normalize(vWorldPos - (uSunPos));
        // Actually approximate sun direction from origin (Sun is at 0,0,0)
        vec3 toSun = normalize(uSunPos - vWorldPos);
        // Compute world normal approx using view/sun alignment is fine; use dot with radial vector
        float daySide = clamp(dot(normalize(vWorldPos), -toSun) * 0.5 + 0.75, 0.25, 1.15);

        gl_FragColor = vec4(uColor * 1.15, rim * uIntensity * daySide);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
}

export function createEarthNightMaterial(nightTex: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uNightTex: { value: nightTex },
      uSunPos: { value: new THREE.Vector3(42, 26, 36) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uNightTex;
      uniform vec3 uSunPos;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 n = normalize(vWorldNormal);
        vec3 toSun = normalize(uSunPos - vWorldPos);
        float ndotl = dot(n, toSun);
        float nightMask = smoothstep(0.14, -0.24, ndotl);
        vec3 lights = texture2D(uNightTex, vUv).rgb;
        float glow = max(lights.r, max(lights.g, lights.b));
        gl_FragColor = vec4(lights * 1.45, glow * nightMask * 0.92);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createMilkyWaySkyTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Deep cosmic void base
  ctx.fillStyle = '#03050a';
  ctx.fillRect(0, 0, w, h);

  // Subtle tilted Milky Way galactic band + cosmic dust lanes
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.34);
  const bandGrad = ctx.createLinearGradient(0, -135, 0, 135);
  bandGrad.addColorStop(0, 'rgba(10, 16, 34, 0)');
  bandGrad.addColorStop(0.28, 'rgba(30, 54, 105, 0.14)');
  bandGrad.addColorStop(0.5, 'rgba(92, 128, 198, 0.22)');
  bandGrad.addColorStop(0.72, 'rgba(34, 52, 98, 0.13)');
  bandGrad.addColorStop(1, 'rgba(10, 16, 34, 0)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(-w, -135, w * 2, 270);

  // Warm galactic core glow
  const coreGrad = ctx.createRadialGradient(80, 0, 10, 80, 0, 220);
  coreGrad.addColorStop(0, 'rgba(255, 214, 165, 0.16)');
  coreGrad.addColorStop(0.45, 'rgba(130, 160, 230, 0.08)');
  coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = coreGrad;
  ctx.fillRect(-w, -220, w * 2, 440);

  // Dark dust rifts inside the Milky Way band
  for (let i = 0; i < 45; i++) {
    const s = Math.sin(i * 91.7) * 43758.5453;
    const rx = ((s - Math.floor(s)) - 0.5) * w * 1.1;
    const ry = ((Math.sin(i * 37.3) * 0.5) * 44);
    const rr = 30 + (i % 7) * 14;
    const dust = ctx.createRadialGradient(rx, ry, 2, rx, ry, rr);
    dust.addColorStop(0, 'rgba(2, 4, 8, 0.35)');
    dust.addColorStop(1, 'rgba(2, 4, 8, 0)');
    ctx.fillStyle = dust;
    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Dense faint background stars baked into sky dome
  for (let i = 0; i < 2200; i++) {
    const r1 = Math.sin(i * 12.9898) * 43758.5453;
    const r2 = Math.sin(i * 78.233) * 24634.6345;
    const r3 = Math.sin(i * 45.164) * 19283.1234;
    const u = r1 - Math.floor(r1);
    const v = r2 - Math.floor(r2);
    const b = r3 - Math.floor(r3);
    const x = u * w;
    const y = v * h;
    const radius = b > 0.94 ? 1.3 : 0.65;
    const alpha = 0.2 + b * 0.65;
    const tint = b > 0.85 ? '185, 212, 255' : b < 0.2 ? '255, 216, 178' : '235, 240, 255';
    ctx.fillStyle = `rgba(${tint}, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSoftGlowTexture(innerHex: string, outerHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.28, outerHex);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
