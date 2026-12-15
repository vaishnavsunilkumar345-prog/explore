import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GlassSurface } from './GlassSurface';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CelestialBody, MoonData, SOLAR_DATA } from '../data/solarData';
import {
  buildMoonTextures,
  buildPlanetTextures,
  buildRingTexture,
} from '../three/planetaryTextures';
import {
  createAtmosphereMaterial,
  createMilkyWaySkyTexture,
  createSoftGlowTexture,
  createSunCoronaMaterial,
  createSunSurfaceMaterial,
} from '../three/shaders';

interface SolarCanvasProps {
  selectedBodyId: string | null;
  selectedMoonId: string | null;
  isPaused: boolean;
  speedMultiplier: number;
  showOrbits: boolean;
  showLabels: boolean;
  showAsteroids: boolean;
  showComets: boolean;
  resetTrigger: number;
  onSelect: (bodyId: string, moonId: string | null) => void;
  onSimDateChange: (dateStr: string) => void;
}

const BASE_EPOCH_MS = Date.UTC(2026, 11, 15);
const DEG2RAD = Math.PI / 180;

function formatUtcDate(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createSculptedAsteroidGeometry(radius: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;
    const bump =
      0.78 +
      0.18 * Math.sin(nx * 4.3 + seed) * Math.cos(ny * 3.7 - seed) +
      0.12 * Math.sin(nz * 5.1 + seed * 1.7);
    pos.setXYZ(i, x * bump * 1.15, y * bump * 0.82, z * bump * 0.96);
  }
  geo.computeVertexNormals();
  return geo;
}

function createRingMesh(
  innerR: number,
  outerR: number,
  style: 'saturn' | 'uranus' | 'jupiter',
  anisotropy: number
): THREE.Mesh {
  const geo = new THREE.RingGeometry(innerR, outerR, 128, 1);
  // Remap UVs radially from inner edge (u=0) to outer edge (u=1)
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.hypot(x, y);
    const u = Math.max(0, Math.min(1, (r - innerR) / (outerR - innerR)));
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;

  const tex = buildRingTexture(style, anisotropy);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    side: THREE.DoubleSide,
    roughness: 0.85,
    metalness: 0.0,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

/** Computes 3D orbital position on an inclined Keplerian ellipse with Sun at focus */
function computeOrbitalPosition(
  a: number,
  e: number,
  inc: number,
  ascNode: number,
  angle: number,
  out: THREE.Vector3
): THREE.Vector3 {
  if (a === 0) return out.set(0, 0, 0);
  const b = a * Math.sqrt(Math.max(0.05, 1 - e * e));
  const localX = a * (Math.cos(angle) - e);
  const localZ = b * Math.sin(angle);

  // Tilt by inclination around X, then rotate by ascending node around Y
  const y1 = localZ * Math.sin(inc);
  const z1 = localZ * Math.cos(inc);

  const cosN = Math.cos(ascNode);
  const sinN = Math.sin(ascNode);
  const wx = localX * cosN - z1 * sinN;
  const wz = localX * sinN + z1 * cosN;
  return out.set(wx, y1, wz);
}

// Pre-allocated math helpers for zero GC in render loop
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _mat4 = new THREE.Matrix4();
const _scaleVec = new THREE.Vector3();
const _euler = new THREE.Euler();

export function SolarCanvas({
  selectedBodyId,
  selectedMoonId,
  isPaused,
  speedMultiplier,
  showOrbits,
  showLabels,
  showAsteroids,
  showComets,
  resetTrigger,
  onSelect,
  onSimDateChange,
}: SolarCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelsLayerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const stateRef = useRef({
    selectedBodyId,
    selectedMoonId,
    isPaused,
    speedMultiplier,
    showOrbits,
    showLabels,
    showAsteroids,
    showComets,
    onSelect,
    onSimDateChange,
  });
  stateRef.current = {
    selectedBodyId,
    selectedMoonId,
    isPaused,
    speedMultiplier,
    showOrbits,
    showLabels,
    showAsteroids,
    showComets,
    onSelect,
    onSimDateChange,
  };

  // Trigger camera transition when selection or reset changes
  const cameraCmdRef = useRef<{
    type: 'focus' | 'reset' | null;
    bodyId: string | null;
    moonId: string | null;
  }>({ type: null, bodyId: null, moonId: null });

  useEffect(() => {
    cameraCmdRef.current = {
      type: selectedBodyId ? 'focus' : 'reset',
      bodyId: selectedBodyId,
      moonId: selectedMoonId,
    };
  }, [selectedBodyId, selectedMoonId]);

  useEffect(() => {
    if (resetTrigger > 0) {
      cameraCmdRef.current = { type: 'reset', bodyId: null, moonId: null };
    }
  }, [resetTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL probe
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL 3D context could not be initialized on this device.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Scene & Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x03050a);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.2, 6000);
    camera.position.set(0, 155, 290);

    // Subtle studio environment reflection for oceans & icy moons
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.22;
    pmremGenerator.dispose();

    // 360-Degree OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 1.1;
    controls.panSpeed = 0.9;
    controls.minPolarAngle = 0.01;
    controls.maxPolarAngle = Math.PI - 0.01;
    controls.minDistance = 4;
    controls.maxDistance = 1400;

    // WebGL context safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context was paused. Restoring...');
    };
    const onContextRestored = () => setWebglError(null);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Lighting Rig: Warm Solar PointLight + Cool Galactic Hemisphere Fill
    const sunLight = new THREE.PointLight(0xfff4df, 3.6, 0, 0);
    sunLight.position.set(0, 0, 0);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.bias = -0.0005;
    }
    scene.add(sunLight);

    const galacticFill = new THREE.HemisphereLight(0x6e9eff, 0x0b1021, 0.34);
    scene.add(galacticFill);

    // Track disposables
    const disposables: Array<{ dispose: () => void }> = [];

    // Milky Way Deep Space Sky Dome
    const skyGeo = new THREE.SphereGeometry(2800, 48, 32);
    const skyTex = createMilkyWaySkyTexture();
    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);
    disposables.push(skyGeo, skyTex, skyMat);

    // 3D Multi-Spectral Pinpoint Starfield
    const starCount = 2400;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const spectralPalette = [
      new THREE.Color(0x9bb8ff), // O/B blue-white
      new THREE.Color(0xdbe7ff), // A white
      new THREE.Color(0xfff4ea), // F/G yellow-white
      new THREE.Color(0xffd2a1), // K warm orange
      new THREE.Color(0xffb56c), // M red-orange
    ];
    for (let i = 0; i < starCount; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 24634.6345;
      const s3 = Math.sin(i * 45.164) * 19283.1234;
      const u = s1 - Math.floor(s1);
      const v = s2 - Math.floor(s2);
      const w = s3 - Math.floor(s3);
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const dist = 1400 + w * 1100;
      starPos[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = dist * Math.cos(phi);
      starPos[i * 3 + 2] = dist * Math.sin(phi) * Math.sin(theta);

      const c = spectralPalette[i % spectralPalette.length];
      const bright = 0.55 + w * 0.45;
      starCol[i * 3] = c.r * bright;
      starCol[i * 3 + 1] = c.g * bright;
      starCol[i * 3 + 2] = c.b * bright;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 2.2,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);
    disposables.push(starGeo, starMat);

    // Runtime records for planets, moons, comets, and raycasting
    interface MoonRuntime {
      data: MoonData;
      parentId: string;
      pivot: THREE.Group;
      mesh: THREE.Mesh;
      hitMesh: THREE.Mesh;
      angle: number;
      worldPos: THREE.Vector3;
    }

    interface BodyRuntime {
      data: CelestialBody;
      root: THREE.Group;
      tiltGroup: THREE.Group;
      mesh: THREE.Mesh;
      hitMesh: THREE.Mesh;
      cloudMesh?: THREE.Mesh;
      atmosphereMat?: THREE.ShaderMaterial;
      orbitLine?: THREE.Line;
      moonOrbitGroup?: THREE.Group;
      cometTailGroup?: THREE.Group;
      comaSprite?: THREE.Sprite;
      angle: number;
      worldPos: THREE.Vector3;
      moons: MoonRuntime[];
    }

    const bodyRuntimes: BodyRuntime[] = [];
    const clickableMeshes: THREE.Object3D[] = [];
    const sphereGeoHigh = new THREE.SphereGeometry(1, 64, 48);
    const sphereGeoMoon = new THREE.SphereGeometry(1, 32, 24);
    const hitSphereGeo = new THREE.SphereGeometry(1, 12, 12);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    disposables.push(sphereGeoHigh, sphereGeoMoon, hitSphereGeo, hitMat);

    const sunSurfaceMat = createSunSurfaceMaterial();
    const sunCoronaMat = createSunCoronaMaterial();
    const sunGlowTex = createSoftGlowTexture('rgba(255, 224, 130, 0.9)', 'rgba(255, 115, 15, 0.2)');
    const cometComaTex = createSoftGlowTexture('rgba(210, 242, 255, 0.95)', 'rgba(56, 189, 248, 0.25)');
    const dustComaTex = createSoftGlowTexture('rgba(255, 244, 200, 0.92)', 'rgba(245, 158, 11, 0.22)');
    disposables.push(sunSurfaceMat, sunCoronaMat, sunGlowTex, cometComaTex, dustComaTex);

    const earthNightUniforms: Array<{ uSunPos: { value: THREE.Vector3 } }> = [];

    // Build all celestial bodies
    SOLAR_DATA.forEach((b, idx) => {
      const root = new THREE.Group();
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = b.tilt * DEG2RAD;
      root.add(tiltGroup);
      scene.add(root);

      let mesh: THREE.Mesh;
      let cloudMesh: THREE.Mesh | undefined;
      let atmosphereMat: THREE.ShaderMaterial | undefined;
      let cometTailGroup: THREE.Group | undefined;
      let comaSprite: THREE.Sprite | undefined;

      if (b.id === 'sun') {
        mesh = new THREE.Mesh(sphereGeoHigh, sunSurfaceMat);
        mesh.scale.setScalar(b.radius);
        tiltGroup.add(mesh);

        const coronaMesh = new THREE.Mesh(sphereGeoHigh, sunCoronaMat);
        coronaMesh.scale.setScalar(b.radius * 1.18);
        tiltGroup.add(coronaMesh);

        const spriteMat = new THREE.SpriteMaterial({
          map: sunGlowTex,
          color: 0xffb347,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.setScalar(b.radius * 4.8);
        root.add(sprite);
        disposables.push(spriteMat);
      } else if (b.category === 'comet') {
        const nucGeo = createSculptedAsteroidGeometry(b.radius, idx * 17);
        const nucMat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          roughness: 0.92,
          metalness: 0.05,
        });
        mesh = new THREE.Mesh(nucGeo, nucMat);
        tiltGroup.add(mesh);
        disposables.push(nucGeo, nucMat);

        // Glowing Coma
        const isWarm = b.id === 'halebopp';
        const comaMat = new THREE.SpriteMaterial({
          map: isWarm ? dustComaTex : cometComaTex,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        comaSprite = new THREE.Sprite(comaMat);
        comaSprite.scale.setScalar(b.radius * 8.5);
        root.add(comaSprite);
        disposables.push(comaMat);

        // Dual Tails (Ion Tail + Dust Tail) oriented anti-solar in render loop
        cometTailGroup = new THREE.Group();

        // Ion Tail (straight, electric cyan-blue)
        const ionGeo = new THREE.ConeGeometry(b.radius * 1.4, 1, 24, 1, true);
        ionGeo.translate(0, 0.5, 0);
        const ionMat = new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(0x38bdf8) },
          },
          vertexShader: /* glsl */ `
            varying float vY;
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              vY = position.y;
              vNormal = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vView = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uColor;
            varying float vY;
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              float edge = pow(abs(dot(normalize(vNormal), normalize(vView))), 1.4);
              float fade = pow(clamp(1.0 - vY, 0.0, 1.0), 1.6);
              gl_FragColor = vec4(uColor, fade * edge * 0.58);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        });
        const ionTail = new THREE.Mesh(ionGeo, ionMat);
        ionTail.scale.set(1, 26, 1);
        cometTailGroup.add(ionTail);

        // Dust Tail (broader, slightly angled warm cream-amber)
        const dustGeo = new THREE.ConeGeometry(b.radius * 2.5, 1, 24, 1, true);
        dustGeo.translate(0, 0.5, 0);
        const dustMat = new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(isWarm ? 0xfde68a : 0xe2e8f0) },
          },
          vertexShader: ionMat.vertexShader,
          fragmentShader: /* glsl */ `
            uniform vec3 uColor;
            varying float vY;
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              float edge = pow(abs(dot(normalize(vNormal), normalize(vView))), 1.2);
              float fade = pow(clamp(1.0 - vY, 0.0, 1.0), 2.1);
              gl_FragColor = vec4(uColor, fade * edge * 0.42);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        });
        const dustTail = new THREE.Mesh(dustGeo, dustMat);
        dustTail.scale.set(1, 18, 1);
        dustTail.rotation.z = 0.16;
        cometTailGroup.add(dustTail);

        root.add(cometTailGroup);
        disposables.push(ionGeo, ionMat, dustGeo, dustMat);
      } else {
        const textures = buildPlanetTextures(b.id, maxAnisotropy);
        disposables.push(textures.map);
        if (textures.bumpMap) disposables.push(textures.bumpMap);
        if (textures.roughnessMap) disposables.push(textures.roughnessMap);
        if (textures.cloudMap) disposables.push(textures.cloudMap);
        if (textures.nightMap) disposables.push(textures.nightMap);

        const mat = new THREE.MeshStandardMaterial({
          map: textures.map,
          bumpMap: textures.bumpMap,
          bumpScale: b.id === 'mercury' || b.id === 'mars' || b.id === 'ceres' ? 0.08 : 0.04,
          roughnessMap: textures.roughnessMap,
          roughness: b.id === 'earth' ? 1.0 : b.category === 'planet' && ['jupiter', 'saturn', 'uranus', 'neptune'].includes(b.id) ? 0.72 : 0.88,
          metalness: 0.02,
        });

        // Inject realistic night-side city lights on Earth
        if (b.id === 'earth' && textures.nightMap) {
          mat.emissive = new THREE.Color(0xffc978);
          mat.emissiveMap = textures.nightMap;
          mat.emissiveIntensity = 1.25;
          mat.onBeforeCompile = (shader) => {
            const uSun = { value: new THREE.Vector3(0, 0, 0) };
            shader.uniforms.uSunPos = uSun;
            earthNightUniforms.push({ uSunPos: uSun });

            shader.vertexShader = shader.vertexShader
              .replace(
                '#include <common>',
                `#include <common>
                varying vec3 vEarthWorldPos;
                varying vec3 vEarthWorldNormal;`
              )
              .replace(
                '#include <worldpos_vertex>',
                `#include <worldpos_vertex>
                vEarthWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
                vEarthWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
              );

            shader.fragmentShader = shader.fragmentShader
              .replace(
                '#include <common>',
                `#include <common>
                uniform vec3 uSunPos;
                varying vec3 vEarthWorldPos;
                varying vec3 vEarthWorldNormal;`
              )
              .replace(
                '#include <emissivemap_fragment>',
                `#include <emissivemap_fragment>
                vec3 toSunDir = normalize(uSunPos - vEarthWorldPos);
                float sunDot = dot(normalize(vEarthWorldNormal), toSunDir);
                float nightFactor = smoothstep(0.14, -0.18, sunDot);
                totalEmissiveRadiance *= nightFactor;`
              );
          };
        }

        mesh = new THREE.Mesh(sphereGeoHigh, mat);
        mesh.scale.setScalar(b.radius);
        mesh.castShadow = !isSoftwareGl;
        mesh.receiveShadow = !isSoftwareGl;
        tiltGroup.add(mesh);
        disposables.push(mat);

        // Earth moving clouds
        if (textures.cloudMap) {
          const cloudMat = new THREE.MeshStandardMaterial({
            map: textures.cloudMap,
            transparent: true,
            opacity: 0.92,
            roughness: 0.9,
            depthWrite: false,
          });
          cloudMesh = new THREE.Mesh(sphereGeoHigh, cloudMat);
          cloudMesh.scale.setScalar(b.radius * 1.016);
          tiltGroup.add(cloudMesh);
          disposables.push(cloudMat);
        }

        // Rayleigh atmospheric scattering shell
        if (b.atmosphereColor) {
          atmosphereMat = createAtmosphereMaterial(
            b.atmosphereColor,
            b.atmosphereOpacity ?? 0.35
          );
          const atmoMesh = new THREE.Mesh(sphereGeoHigh, atmosphereMat);
          atmoMesh.scale.setScalar(b.radius * 1.055);
          tiltGroup.add(atmoMesh);
          disposables.push(atmosphereMat);
        }

        // Planetary Rings
        if (b.hasRings && b.ringStyle) {
          const innerScale = b.ringStyle === 'saturn' ? 1.32 : b.ringStyle === 'uranus' ? 1.45 : 1.4;
          const outerScale = b.ringStyle === 'saturn' ? 2.45 : b.ringStyle === 'uranus' ? 1.95 : 1.75;
          const ringMesh = createRingMesh(
            b.radius * innerScale,
            b.radius * outerScale,
            b.ringStyle,
            maxAnisotropy
          );
          ringMesh.receiveShadow = !isSoftwareGl;
          tiltGroup.add(ringMesh);
          disposables.push(ringMesh.geometry, ringMesh.material as THREE.Material);
        }
      }

      // Generous invisible hit sphere for easy clicking
      const hitMesh = new THREE.Mesh(hitSphereGeo, hitMat);
      hitMesh.scale.setScalar(Math.max(b.radius * 1.45, 3.2));
      hitMesh.userData = { bodyId: b.id, moonId: null };
      root.add(hitMesh);
      clickableMeshes.push(hitMesh);

      // Orbital path line
      let orbitLine: THREE.Line | undefined;
      if (b.orbitRadius > 0) {
        const steps = 160;
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const p = new THREE.Vector3();
          computeOrbitalPosition(
            b.orbitRadius,
            b.eccentricity,
            b.inclination,
            b.ascendingNode ?? 0,
            a,
            p
          );
          pts.push(p);
        }
        const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const orbitMat = new THREE.LineBasicMaterial({
          color: b.category === 'comet' ? 0x38bdf8 : 0x424754,
          transparent: true,
          opacity: b.category === 'comet' ? 0.35 : 0.45,
        });
        orbitLine = new THREE.Line(orbitGeo, orbitMat);
        scene.add(orbitLine);
        disposables.push(orbitGeo, orbitMat);
      }

      // Moons
      const moonOrbitGroup = new THREE.Group();
      root.add(moonOrbitGroup);
      const moonsRuntime: MoonRuntime[] = b.moons.map((m, mIdx) => {
        const mPivot = new THREE.Group();
        mPivot.rotation.z = m.inclination;
        root.add(mPivot);

        const mTextures = buildMoonTextures(m.textureKind, maxAnisotropy);
        const mGeo = m.irregular
          ? createSculptedAsteroidGeometry(m.radius, mIdx * 29 + idx * 7)
          : sphereGeoMoon;
        const mMat = new THREE.MeshStandardMaterial({
          map: mTextures.map,
          bumpMap: mTextures.bumpMap,
          bumpScale: 0.04,
          roughness: 0.88,
          metalness: 0.02,
        });
        const mMesh = new THREE.Mesh(mGeo, mMat);
        if (!m.irregular) mMesh.scale.setScalar(m.radius);
        mMesh.castShadow = !isSoftwareGl;
        mMesh.receiveShadow = !isSoftwareGl;
        mPivot.add(mMesh);

        const mHit = new THREE.Mesh(hitSphereGeo, hitMat);
        mHit.scale.setScalar(Math.max(m.radius * 2.0, 1.5));
        mHit.userData = { bodyId: b.id, moonId: m.id };
        mPivot.add(mHit);
        clickableMeshes.push(mHit);

        // Moon orbit path ring
        const mOrbitPts: THREE.Vector3[] = [];
        for (let k = 0; k <= 64; k++) {
          const ma = (k / 64) * Math.PI * 2;
          mOrbitPts.push(new THREE.Vector3(Math.cos(ma) * m.dist, 0, Math.sin(ma) * m.dist));
        }
        const mOrbitGeo = new THREE.BufferGeometry().setFromPoints(mOrbitPts);
        const mOrbitMat = new THREE.LineBasicMaterial({
          color: 0x64748b,
          transparent: true,
          opacity: 0.38,
        });
        const mOrbitLine = new THREE.Line(mOrbitGeo, mOrbitMat);
        mOrbitLine.rotation.z = m.inclination;
        moonOrbitGroup.add(mOrbitLine);

        if (m.irregular) disposables.push(mGeo);
        disposables.push(mTextures.map, mTextures.bumpMap, mMat, mOrbitGeo, mOrbitMat);

        return {
          data: m,
          parentId: b.id,
          pivot: mPivot,
          mesh: mMesh,
          hitMesh: mHit,
          angle: mIdx * 2.1,
          worldPos: new THREE.Vector3(),
        };
      });

      bodyRuntimes.push({
        data: b,
        root,
        tiltGroup,
        mesh,
        hitMesh,
        cloudMesh,
        atmosphereMat,
        orbitLine,
        moonOrbitGroup,
        cometTailGroup,
        comaSprite,
        angle: b.category === 'comet' ? (idx % 2 === 0 ? 0.65 : 2.3) : idx * 1.05,
        worldPos: new THREE.Vector3(),
        moons: moonsRuntime,
      });
    });

    // Main Asteroid Belt (1,400 sculpted instanced asteroids between Mars & Jupiter)
    const mainBeltCount = 1400;
    const asteroidGeo = createSculptedAsteroidGeometry(0.42, 42);
    const asteroidMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.08,
      flatShading: true,
    });
    const mainBeltMesh = new THREE.InstancedMesh(asteroidGeo, asteroidMat, mainBeltCount);
    mainBeltMesh.frustumCulled = false;

    interface AsteroidState {
      r: number;
      angle: number;
      speed: number;
      y: number;
      sx: number;
      sy: number;
      sz: number;
      rx: number;
      ry: number;
      rz: number;
      spinX: number;
      spinY: number;
    }

    const mainBeltData: AsteroidState[] = [];
    const astColor = new THREE.Color();
    for (let i = 0; i < mainBeltCount; i++) {
      const s1 = Math.sin(i * 19.31) * 43758.5453;
      const s2 = Math.sin(i * 47.17) * 24634.6345;
      const s3 = Math.sin(i * 83.79) * 19283.1234;
      const u1 = s1 - Math.floor(s1);
      const u2 = s2 - Math.floor(s2);
      const u3 = s3 - Math.floor(s3);
      const r = 128 + u1 * 30;
      const angle = u2 * Math.PI * 2;
      const speed = (18.5 / Math.pow(r, 1.4)) * 14;
      const y = (u3 - 0.5) * 9.5;
      const baseScale = 0.35 + Math.pow(u3, 2.2) * 1.45;
      mainBeltData.push({
        r,
        angle,
        speed,
        y,
        sx: baseScale * (0.7 + u1 * 0.6),
        sy: baseScale * (0.6 + u2 * 0.5),
        sz: baseScale * (0.7 + u3 * 0.6),
        rx: u1 * Math.PI * 2,
        ry: u2 * Math.PI * 2,
        rz: u3 * Math.PI * 2,
        spinX: (u1 - 0.5) * 1.2,
        spinY: (u2 - 0.5) * 1.2,
      });
      // Realistic C-type, S-type, M-type mineral tints
      if (i % 5 === 0) astColor.setRGB(0.68, 0.62, 0.55);
      else if (i % 3 === 0) astColor.setRGB(0.54, 0.52, 0.5);
      else astColor.setRGB(0.42, 0.4, 0.38);
      mainBeltMesh.setColorAt(i, astColor);
    }
    if (mainBeltMesh.instanceColor) mainBeltMesh.instanceColor.needsUpdate = true;
    scene.add(mainBeltMesh);

    // Kuiper Belt (600 icy bodies beyond Neptune)
    const kuiperCount = 600;
    const kuiperMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.05,
      flatShading: true,
    });
    const kuiperMesh = new THREE.InstancedMesh(asteroidGeo, kuiperMat, kuiperCount);
    kuiperMesh.frustumCulled = false;
    const kuiperData: AsteroidState[] = [];
    for (let i = 0; i < kuiperCount; i++) {
      const s1 = Math.sin((i + 2000) * 23.11) * 43758.5453;
      const s2 = Math.sin((i + 2000) * 53.71) * 24634.6345;
      const s3 = Math.sin((i + 2000) * 91.37) * 19283.1234;
      const u1 = s1 - Math.floor(s1);
      const u2 = s2 - Math.floor(s2);
      const u3 = s3 - Math.floor(s3);
      const r = 368 + u1 * 64;
      const angle = u2 * Math.PI * 2;
      const speed = (18.5 / Math.pow(r, 1.4)) * 14;
      const y = (u3 - 0.5) * 22;
      const baseScale = 0.55 + Math.pow(u3, 2.0) * 1.7;
      kuiperData.push({
        r,
        angle,
        speed,
        y,
        sx: baseScale,
        sy: baseScale * 0.85,
        sz: baseScale * 0.9,
        rx: u1 * Math.PI * 2,
        ry: u2 * Math.PI * 2,
        rz: u3 * Math.PI * 2,
        spinX: (u1 - 0.5) * 0.7,
        spinY: (u2 - 0.5) * 0.7,
      });
      astColor.setRGB(0.62 + u1 * 0.16, 0.67 + u2 * 0.14, 0.76 + u3 * 0.12);
      kuiperMesh.setColorAt(i, astColor);
    }
    if (kuiperMesh.instanceColor) kuiperMesh.instanceColor.needsUpdate = true;
    scene.add(kuiperMesh);

    const asteroidGroup = new THREE.Group();
    asteroidGroup.add(mainBeltMesh, kuiperMesh);
    scene.add(asteroidGroup);
    disposables.push(asteroidGeo, asteroidMat, kuiperMat);

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Create lightweight DOM label pins for bodies & moons
    const labelMap = new Map<string, HTMLButtonElement>();
    const labelsLayer = labelsLayerRef.current;
    if (labelsLayer) {
      labelsLayer.innerHTML = '';
      bodyRuntimes.forEach((b) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'absolute top-0 left-0 -translate-x-1/2 translate-y-2 px-1.5 py-0.5 rounded text-[11px] font-label tracking-wide whitespace-nowrap pointer-events-auto cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt';
        btn.textContent = b.data.name;
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          stateRef.current.onSelect(b.data.id, null);
        });
        labelsLayer.appendChild(btn);
        labelMap.set(`body:${b.data.id}`, btn);

        b.moons.forEach((m) => {
          const mBtn = document.createElement('button');
          mBtn.type = 'button';
          mBtn.className =
            'absolute top-0 left-0 -translate-x-1/2 translate-y-1.5 px-1.5 py-0.5 rounded text-[10px] font-mono whitespace-nowrap pointer-events-auto cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt';
          mBtn.textContent = m.data.name;
          mBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            stateRef.current.onSelect(b.data.id, m.data.id);
          });
          labelsLayer.appendChild(mBtn);
          labelMap.set(`moon:${b.data.id}:${m.data.id}`, mBtn);
        });
      });
    }

    // Raycasting for 3D clicking and hover cursor
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      if (e.buttons !== 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 5) return; // Dragged to orbit, not a click
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const { bodyId, moonId } = hits[0].object.userData as {
          bodyId: string;
          moonId: string | null;
        };
        if (bodyId) {
          stateRef.current.onSelect(bodyId, moonId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Keyboard 360-degree orbit & zoom support (Arrow keys / WASD)
    const keysDown = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Equal', 'Minus'].includes(e.code)) {
        keysDown.add(e.code);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Resize handling
    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Smooth camera transition state
    let prevTrackPos = new THREE.Vector3(0, 0, 0);
    let hasPrevTrack = false;
    let cameraGoalPos: THREE.Vector3 | null = null;
    let cameraGoalTarget: THREE.Vector3 | null = null;

    // Cancel scripted zoom-in position if user starts manually orbiting/zooming,
    // while keeping target locked on the selected body
    const onControlStart = () => {
      cameraGoalPos = null;
    };
    controls.addEventListener('start', onControlStart);

    // Animation loop
    let frameId = 0;
    let lastTime = performance.now();
    let simDays = 0;
    let lastFormattedDate = formatUtcDate(BASE_EPOCH_MS);
    let sunShaderTime = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      const now = performance.now();
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const {
        selectedBodyId: curBodyId,
        selectedMoonId: curMoonId,
        isPaused: paused,
        speedMultiplier: speed,
        showOrbits: orbitsVisible,
        showLabels: labelsVisible,
        showAsteroids: asteroidsVisible,
        showComets: cometsVisible,
        onSimDateChange: emitDate,
      } = stateRef.current;

      const dt = paused ? 0 : rawDt * speed;
      sunShaderTime += rawDt;
      sunSurfaceMat.uniforms.uTime.value = sunShaderTime;
      sunCoronaMat.uniforms.uTime.value = sunShaderTime;

      if (!paused) {
        simDays += rawDt * 7.5 * speed;
        const formatted = formatUtcDate(BASE_EPOCH_MS + Math.floor(simDays) * 86400000);
        if (formatted !== lastFormattedDate) {
          lastFormattedDate = formatted;
          emitDate(formatted);
        }
      }

      // Visibility toggles
      asteroidGroup.visible = asteroidsVisible;

      // Update planets, moons, comets
      bodyRuntimes.forEach((b) => {
        const isComet = b.data.category === 'comet';
        b.root.visible = isComet ? cometsVisible : true;
        if (b.orbitLine) {
          b.orbitLine.visible = orbitsVisible && (!isComet || cometsVisible);
          const lMat = b.orbitLine.material as THREE.LineBasicMaterial;
          if (b.data.id === curBodyId) {
            lMat.color.setHex(0x3b82f6);
            lMat.opacity = 0.85;
          } else {
            lMat.color.setHex(isComet ? 0x38bdf8 : 0x424754);
            lMat.opacity = isComet ? 0.32 : 0.44;
          }
        }
        if (b.moonOrbitGroup) {
          b.moonOrbitGroup.visible = orbitsVisible && b.data.id === curBodyId;
        }

        if (b.data.orbitRadius > 0) {
          // Kepler-like faster motion near perihelion for eccentric orbits
          const distFromFocus = Math.max(0.25, 1 - b.data.eccentricity * Math.cos(b.angle));
          const keplerFactor = isComet ? 1 / (distFromFocus * distFromFocus) : 1 / distFromFocus;
          b.angle += b.data.orbitSpeed * 0.25 * keplerFactor * dt;

          computeOrbitalPosition(
            b.data.orbitRadius,
            b.data.eccentricity,
            b.data.inclination,
            b.data.ascendingNode ?? 0,
            b.angle,
            b.worldPos
          );
          b.root.position.copy(b.worldPos);
        }

        // Axial spin
        b.mesh.rotation.y += b.data.rotationSpeed * dt;
        if (b.cloudMesh) {
          b.cloudMesh.rotation.y += b.data.rotationSpeed * 1.18 * dt;
        }
        if (b.atmosphereMat) {
          b.atmosphereMat.uniforms.uSunPos.value.set(0, 0, 0);
        }

        // Orient comet tails directly away from the Sun & scale coma/tail by solar proximity
        if (b.cometTailGroup && b.comaSprite) {
          const solarDist = b.worldPos.length();
          const proximity = THREE.MathUtils.clamp(220 / Math.max(22, solarDist), 0.35, 2.2);
          _vecA.copy(b.worldPos).normalize(); // anti-solar direction
          _quat.setFromUnitVectors(_up, _vecA);
          b.cometTailGroup.quaternion.copy(_quat);
          b.cometTailGroup.scale.set(1, proximity, 1);
          b.comaSprite.scale.setScalar(b.data.radius * (6.5 + proximity * 4.5));
          (b.comaSprite.material as THREE.SpriteMaterial).opacity = Math.min(0.98, 0.45 + proximity * 0.3);
        }

        // Update Moons
        b.moons.forEach((m) => {
          m.angle += m.data.speed * 0.4 * dt;
          const mx = Math.cos(m.angle) * m.data.dist;
          const mz = Math.sin(m.angle) * m.data.dist;
          m.mesh.position.set(mx, 0, mz);
          m.hitMesh.position.set(mx, 0, mz);
          m.mesh.rotation.y = -m.angle;
          m.mesh.getWorldPosition(m.worldPos);
        });
      });

      // Update Earth night-light sun uniform
      for (let i = 0; i < earthNightUniforms.length; i++) {
        earthNightUniforms[i].uSunPos.value.set(0, 0, 0);
      }

      // Animate Asteroid Belt & Kuiper Belt
      if (asteroidsVisible) {
        for (let i = 0; i < mainBeltCount; i++) {
          const a = mainBeltData[i];
          a.angle += a.speed * dt;
          a.rx += a.spinX * dt;
          a.ry += a.spinY * dt;
          _vecA.set(Math.cos(a.angle) * a.r, a.y, Math.sin(a.angle) * a.r);
          _euler.set(a.rx, a.ry, a.rz);
          _quat.setFromEuler(_euler);
          _scaleVec.set(a.sx, a.sy, a.sz);
          _mat4.compose(_vecA, _quat, _scaleVec);
          mainBeltMesh.setMatrixAt(i, _mat4);
        }
        mainBeltMesh.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < kuiperCount; i++) {
          const a = kuiperData[i];
          a.angle += a.speed * dt;
          a.rx += a.spinX * dt;
          a.ry += a.spinY * dt;
          _vecA.set(Math.cos(a.angle) * a.r, a.y, Math.sin(a.angle) * a.r);
          _euler.set(a.rx, a.ry, a.rz);
          _quat.setFromEuler(_euler);
          _scaleVec.set(a.sx, a.sy, a.sz);
          _mat4.compose(_vecA, _quat, _scaleVec);
          kuiperMesh.setMatrixAt(i, _mat4);
        }
        kuiperMesh.instanceMatrix.needsUpdate = true;
      }

      // Keyboard 360-degree camera orbit & zoom
      if (keysDown.size > 0) {
        cameraGoalPos = null;
        _vecA.copy(camera.position).sub(controls.target);
        const spherical = new THREE.Spherical().setFromVector3(_vecA);
        const rotStep = 1.65 * rawDt;
        if (keysDown.has('ArrowLeft') || keysDown.has('KeyA')) spherical.theta -= rotStep;
        if (keysDown.has('ArrowRight') || keysDown.has('KeyD')) spherical.theta += rotStep;
        if (keysDown.has('ArrowUp') || keysDown.has('KeyW')) {
          spherical.phi = Math.max(0.02, spherical.phi - rotStep);
        }
        if (keysDown.has('ArrowDown') || keysDown.has('KeyS')) {
          spherical.phi = Math.min(Math.PI - 0.02, spherical.phi + rotStep);
        }
        if (keysDown.has('Equal')) {
          spherical.radius = Math.max(controls.minDistance, spherical.radius * (1 - 0.9 * rawDt));
        }
        if (keysDown.has('Minus')) {
          spherical.radius = Math.min(controls.maxDistance, spherical.radius * (1 + 0.9 * rawDt));
        }
        _vecA.setFromSpherical(spherical);
        camera.position.copy(controls.target).add(_vecA);
      }

      // Handle camera focus / reset commands
      if (cameraCmdRef.current.type) {
        const cmd = cameraCmdRef.current;
        cameraCmdRef.current.type = null;
        if (cmd.type === 'reset') {
          cameraGoalTarget = new THREE.Vector3(0, 0, 0);
          cameraGoalPos = new THREE.Vector3(0, 155, 290);
          controls.minDistance = 4;
          hasPrevTrack = false;
        } else if (cmd.type === 'focus' && cmd.bodyId) {
          const targetBody = bodyRuntimes.find((b) => b.data.id === cmd.bodyId);
          if (targetBody) {
            const targetMoon = cmd.moonId
              ? targetBody.moons.find((m) => m.data.id === cmd.moonId)
              : null;
            const focusPos = targetMoon ? targetMoon.worldPos : targetBody.worldPos;
            const focusR = targetMoon ? targetMoon.data.radius : targetBody.data.radius;
            controls.minDistance = Math.max(0.75, focusR * 1.35);

            // Choose an enlarged sunlit three-quarter inspection angle
            let viewDir: THREE.Vector3;
            if (focusPos.lengthSq() > 1) {
              const toSun = focusPos.clone().negate().normalize();
              toSun.applyAxisAngle(_up, 0.58);
              toSun.y += 0.28;
              viewDir = toSun.normalize();
            } else {
              viewDir = camera.position.clone().sub(controls.target);
              if (viewDir.lengthSq() < 0.01) viewDir.set(0, 0.35, 1);
              viewDir.normalize();
            }

            const idealDist = targetMoon
              ? Math.max(1.2, focusR * 2.8)
              : targetBody.data.category === 'comet'
                ? focusR * 11.5
                : targetBody.data.id === 'sun'
                  ? focusR * 3.0
                  : targetBody.data.ringStyle === 'saturn'
                    ? focusR * 4.2
                    : targetBody.data.hasRings
                      ? focusR * 3.4
                      : Math.max(2.6, focusR * 2.55);

            cameraGoalTarget = focusPos.clone();
            cameraGoalPos = focusPos.clone().add(viewDir.multiplyScalar(idealDist));
            prevTrackPos.copy(focusPos);
            hasPrevTrack = true;
          }
        }
      }

      // Continuous moving target tracking (keeps 360 OrbitControls smooth around moving planets!)
      if (curBodyId) {
        const targetBody = bodyRuntimes.find((b) => b.data.id === curBodyId);
        if (targetBody) {
          const targetMoon = curMoonId
            ? targetBody.moons.find((m) => m.data.id === curMoonId)
            : null;
          const livePos = targetMoon ? targetMoon.worldPos : targetBody.worldPos;

          if (hasPrevTrack) {
            _vecB.copy(livePos).sub(prevTrackPos);
            controls.target.add(_vecB);
            camera.position.add(_vecB);
            if (cameraGoalTarget) cameraGoalTarget.add(_vecB);
            if (cameraGoalPos) cameraGoalPos.add(_vecB);
          }
          // Smoothly lock controls.target onto the selected planet even if user drags mid-flight
          if (cameraGoalTarget) {
            cameraGoalTarget.copy(livePos);
          }
          prevTrackPos.copy(livePos);
          hasPrevTrack = true;
        }
      } else {
        hasPrevTrack = false;
      }

      // Smooth damped camera fly-to
      if (cameraGoalTarget) {
        const alpha = 1 - Math.exp(-6.5 * rawDt);
        controls.target.lerp(cameraGoalTarget, alpha);
        if (controls.target.distanceTo(cameraGoalTarget) < 0.05) {
          controls.target.copy(cameraGoalTarget);
          cameraGoalTarget = null;
        }
      }
      if (cameraGoalPos) {
        const alpha = 1 - Math.exp(-5.8 * rawDt);
        camera.position.lerp(cameraGoalPos, alpha);
        if (camera.position.distanceTo(cameraGoalPos) < 0.15) {
          camera.position.copy(cameraGoalPos);
          cameraGoalPos = null;
        }
      }

      // Offset framing on desktop when left DetailSheet is open so planet is centered in open space
      const cw = container?.clientWidth || window.innerWidth;
      const ch = container?.clientHeight || window.innerHeight;
      if (curBodyId && cw >= 768) {
        camera.setViewOffset(cw, ch, -cw * 0.14, 0, cw, ch);
      } else {
        camera.clearViewOffset();
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected 3D DOM labels
      if (labelsLayer) {
        labelsLayer.style.display = labelsVisible ? 'block' : 'none';
        if (labelsVisible) {
          const camDistGlobal = camera.position.length();
          bodyRuntimes.forEach((b) => {
            const btn = labelMap.get(`body:${b.data.id}`);
            if (!btn) return;
            const isComet = b.data.category === 'comet';
            if (isComet && !cometsVisible) {
              btn.style.display = 'none';
              return;
            }
            _vecC.copy(b.worldPos);
            _vecC.y -= b.data.radius * 1.15;
            _vecC.project(camera);
            if (_vecC.z > 1 || _vecC.z < -1) {
              btn.style.display = 'none';
            } else {
              const sx = ((_vecC.x + 1) / 2) * cw;
              const sy = ((-_vecC.y + 1) / 2) * ch;
              btn.style.display = 'block';
              btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, 6px)`;
              const isSelected = b.data.id === curBodyId && !curMoonId;
              btn.style.color = isSelected ? '#BFDBFE' : '#C2C6D6';
              btn.style.backgroundColor = isSelected ? 'rgba(30, 58, 138, 0.72)' : 'rgba(10, 14, 23, 0.55)';
              btn.style.border = isSelected ? '1px solid rgba(59, 130, 246, 0.75)' : '1px solid transparent';
            }

            // Moon labels: only display for the currently focused planet (or when zoomed very close)
            b.moons.forEach((m) => {
              const mBtn = labelMap.get(`moon:${b.data.id}:${m.data.id}`);
              if (!mBtn) return;
              const showThisMoon = b.data.id === curBodyId || (camDistGlobal < 120 && b.worldPos.distanceTo(camera.position) < 40);
              if (!showThisMoon) {
                mBtn.style.display = 'none';
                return;
              }
              _vecC.copy(m.worldPos);
              _vecC.y -= m.data.radius * 1.25;
              _vecC.project(camera);
              if (_vecC.z > 1 || _vecC.z < -1) {
                mBtn.style.display = 'none';
              } else {
                const sx = ((_vecC.x + 1) / 2) * cw;
                const sy = ((-_vecC.y + 1) / 2) * ch;
                mBtn.style.display = 'block';
                mBtn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, 4px)`;
                const isSelectedMoon = m.data.id === curMoonId;
                mBtn.style.color = isSelectedMoon ? '#BFDBFE' : '#8C909F';
                mBtn.style.backgroundColor = isSelectedMoon ? 'rgba(30, 58, 138, 0.72)' : 'rgba(10, 14, 23, 0.55)';
              }
            });
          });
        }
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposables.forEach((d) => d.dispose());
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="absolute inset-0 z-0">
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label="Interactive 3D Solar System"
      />
      <div
        ref={labelsLayerRef}
        className="absolute inset-0 pointer-events-none overflow-hidden z-10"
      />
      {webglError && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#040710]/80 backdrop-blur-md p-gutter-lg">
          <GlassSurface
            borderRadius={18}
            distortionScale={-180}
            displace={0.5}
            backgroundOpacity={0.22}
            blur={11}
            className="max-w-md p-gutter-lg text-center flex flex-col gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-headline-lg text-dark-primary mx-auto">
              planet
            </span>
            <p className="font-title text-title-md text-dark-on-surface">{webglError}</p>
          </GlassSurface>
        </div>
      )}
    </div>
  );
}
