import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  calculateDistanceKm,
  WONDERS_DATA,
  WonderSite,
} from '../data/wondersData';
import { latLonToVector3 } from '../three/earthMapTexture';
import { createBlackMarbleEarthGroup } from '../three/blackMarbleEarth';
import { createMilkyWaySkyTexture } from '../three/shaders';
import { buildWonderDiorama, WonderDioramaRuntime } from '../three/wonderBuilders';
import { createAtmosphericSkyDome } from '../three/wonders/shared';
import { createWonderMaterialLibrary } from '../three/wonderTextures';

export type WonderTimeOfDay = 'day' | 'golden' | 'twilight';

interface WondersCanvasProps {
  selectedWonderId: string | null;
  referenceWonderId: string | null;
  timeOfDay: WonderTimeOfDay;
  isPaused: boolean;
  showDistances: boolean;
  showLabels: boolean;
  resetTrigger: number;
  onSelectWonder: (wonderId: string) => void;
}

const EARTH_RADIUS = 12;

export function WondersCanvas({
  selectedWonderId,
  referenceWonderId,
  timeOfDay,
  isPaused,
  showDistances,
  showLabels,
  resetTrigger,
  onSelectWonder,
}: WondersCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    selectedWonderId,
    referenceWonderId,
    timeOfDay,
    isPaused,
    showDistances,
    showLabels,
    onSelectWonder,
  });
  stateRef.current = {
    selectedWonderId,
    referenceWonderId,
    timeOfDay,
    isPaused,
    showDistances,
    showLabels,
    onSelectWonder,
  };

  const sceneSwitchRef = useRef<{
    wonderId: string | null;
    resetCount: number;
  }>({ wonderId: selectedWonderId, resetCount: resetTrigger });

  useEffect(() => {
    sceneSwitchRef.current = {
      wonderId: selectedWonderId,
      resetCount: resetTrigger,
    };
  }, [selectedWonderId, resetTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    const labelsLayer = labelsRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(0x0a0e17);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(0x0a0e17, 0.004);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 600);
    camera.position.set(16, 12, 26);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.id = 'space-canvas';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 15;
    controls.maxDistance = 54;

    // Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x332b24, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4de, 2.2);
    sunLight.position.set(42, 34, 28);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 140;
    const d = 42;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.42);
    rimLight.position.set(-34, 18, -32);
    scene.add(rimLight);

    // Subtle procedural Starfield (visible on Earth Globe & Twilight Diorama Sky)
    const starCount = 1200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 180 + (i % 7) * 22;
      const theta = ((i * 73) % 360) * (Math.PI / 180);
      const phi = Math.acos(2 * (((i * 197) % 1000) / 1000) - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe2e8f0,
      size: 0.48,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.68,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Deep Space Milky Way Sky Dome (Earth Globe Overview Only)
    const milkyGeo = new THREE.SphereGeometry(340, 36, 24);
    const milkyTex = createMilkyWaySkyTexture();
    const milkyMat = new THREE.MeshBasicMaterial({
      map: milkyTex,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const milkyDome = new THREE.Mesh(milkyGeo, milkyMat);
    scene.add(milkyDome);

    // Physical Atmospheric Sky Dome (Wonder Diorama Views Only)
    const dioramaSkyDome = createAtmosphericSkyDome(290);
    dioramaSkyDome.mesh.visible = false;
    scene.add(dioramaSkyDome.mesh);

    // ----------------------------------------------------------------------
    // EARTH GLOBE GROUP (with Night Lights, Clouds, Pins & Geodesic Arcs)
    // ----------------------------------------------------------------------
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const earthRig = createBlackMarbleEarthGroup(EARTH_RADIUS, maxAniso);
    globeGroup.add(earthRig.group);

    // 7 Wonder Pins & Raycast Targets
    interface PinEntry {
      wonder: WonderSite;
      surfacePos: THREE.Vector3;
      hitMesh: THREE.Mesh;
      ringMesh: THREE.Mesh;
      beaconMesh: THREE.Mesh;
    }
    const pins: PinEntry[] = [];
    const pinHitMeshes: THREE.Mesh[] = [];
    const pinGeo = new THREE.SphereGeometry(0.24, 14, 12);
    const pinRingGeo = new THREE.RingGeometry(0.32, 0.46, 24);
    const pinHitGeo = new THREE.SphereGeometry(0.85, 10, 10);

    WONDERS_DATA.forEach((w) => {
      const surf = latLonToVector3(w.lat, w.lon, EARTH_RADIUS + 0.08);
      const normal = surf.clone().normalize();

      const col = new THREE.Color(w.accentColor);
      const bMat = new THREE.MeshBasicMaterial({ color: col });
      const beaconMesh = new THREE.Mesh(pinGeo, bMat);
      beaconMesh.position.copy(surf);
      globeGroup.add(beaconMesh);

      const rMat = new THREE.MeshBasicMaterial({
        color: col,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ringMesh = new THREE.Mesh(pinRingGeo, rMat);
      ringMesh.position.copy(normal.clone().multiplyScalar(EARTH_RADIUS + 0.04));
      ringMesh.lookAt(normal.clone().multiplyScalar(EARTH_RADIUS + 5));
      globeGroup.add(ringMesh);

      const hMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(pinHitGeo, hMat);
      hitMesh.position.copy(surf);
      hitMesh.userData = { wonderId: w.id };
      globeGroup.add(hitMesh);
      pinHitMeshes.push(hitMesh);

      pins.push({ wonder: w, surfacePos: surf, hitMesh, ringMesh, beaconMesh });
    });

    // Geodesic Great-Circle Arcs (Consecutive Expedition Route + Active Reference Star-Spokes)
    interface ArcEntry {
      from: WonderSite;
      to: WonderSite;
      distanceKm: number;
      midPoint: THREE.Vector3;
      line: THREE.Line;
      isCircuit: boolean;
    }
    const arcsGroup = new THREE.Group();
    globeGroup.add(arcsGroup);
    const arcEntries: ArcEntry[] = [];
    const arcGeos: THREE.BufferGeometry[] = [];
    const arcMats: THREE.Material[] = [];

    const createGeodesicArc = (from: WonderSite, to: WonderSite, isCircuit: boolean) => {
      const pA = latLonToVector3(from.lat, from.lon, EARTH_RADIUS + 0.1).normalize();
      const pB = latLonToVector3(to.lat, to.lon, EARTH_RADIUS + 0.1).normalize();
      const distKm = calculateDistanceKm(from.lat, from.lon, to.lat, to.lon);
      const omega = Math.acos(THREE.MathUtils.clamp(pA.dot(pB), -1, 1));
      const sinOmega = Math.sin(omega);

      const segments = 48;
      const pts: THREE.Vector3[] = [];
      const maxLift = THREE.MathUtils.clamp((distKm / 12000) * 2.4, 0.45, 2.5);
      let midPoint = new THREE.Vector3();

      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const dir = new THREE.Vector3();
        if (sinOmega < 0.001) {
          dir.copy(pA).lerp(pB, t).normalize();
        } else {
          const w1 = Math.sin((1 - t) * omega) / sinOmega;
          const w2 = Math.sin(t * omega) / sinOmega;
          dir.copy(pA).multiplyScalar(w1).addScaledVector(pB, w2).normalize();
        }
        const arch = Math.sin(t * Math.PI) * maxLift;
        const pt = dir.multiplyScalar(EARTH_RADIUS + 0.12 + arch);
        pts.push(pt);
        if (i === segments / 2) midPoint = pt.clone();
      }

      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      arcGeos.push(geo);
      const mat = new THREE.LineBasicMaterial({
        color: isCircuit ? 0x60a5fa : 0xfbbf24,
        transparent: true,
        opacity: isCircuit ? 0.65 : 0.85,
      });
      arcMats.push(mat);
      const line = new THREE.Line(geo, mat);
      arcsGroup.add(line);
      arcEntries.push({ from, to, distanceKm: distKm, midPoint, line, isCircuit });
    };

    // Circuit connecting 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7
    for (let i = 0; i < WONDERS_DATA.length - 1; i++) {
      createGeodesicArc(WONDERS_DATA[i], WONDERS_DATA[i + 1], true);
    }

    // Also store star-spoke arcs from selected reference wonder dynamically
    const dynamicSpokesGroup = new THREE.Group();
    globeGroup.add(dynamicSpokesGroup);
    let lastRefId: string | null = null;
    interface SpokeEntry {
      to: WonderSite;
      distanceKm: number;
      midPoint: THREE.Vector3;
    }
    let dynamicSpokes: SpokeEntry[] = [];
    const spokeGeos: THREE.BufferGeometry[] = [];
    const spokeMats: THREE.Material[] = [];

    const rebuildDynamicSpokes = (refId: string | null) => {
      spokeGeos.forEach((g) => g.dispose());
      spokeMats.forEach((m) => m.dispose());
      spokeGeos.length = 0;
      spokeMats.length = 0;
      dynamicSpokesGroup.clear();
      dynamicSpokes = [];
      if (!refId) return;

      const refWonder = WONDERS_DATA.find((w) => w.id === refId);
      if (!refWonder) return;

      WONDERS_DATA.forEach((other) => {
        if (other.id === refWonder.id) return;
        const pA = latLonToVector3(refWonder.lat, refWonder.lon, EARTH_RADIUS + 0.12).normalize();
        const pB = latLonToVector3(other.lat, other.lon, EARTH_RADIUS + 0.12).normalize();
        const distKm = calculateDistanceKm(refWonder.lat, refWonder.lon, other.lat, other.lon);
        const omega = Math.acos(THREE.MathUtils.clamp(pA.dot(pB), -1, 1));
        const sinOmega = Math.sin(omega);

        const segs = 44;
        const pts: THREE.Vector3[] = [];
        const maxLift = THREE.MathUtils.clamp((distKm / 12000) * 3.1, 0.65, 3.2);
        let midPoint = new THREE.Vector3();

        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const dir = new THREE.Vector3();
          if (sinOmega < 0.001) {
            dir.copy(pA).lerp(pB, t).normalize();
          } else {
            const w1 = Math.sin((1 - t) * omega) / sinOmega;
            const w2 = Math.sin(t * omega) / sinOmega;
            dir.copy(pA).multiplyScalar(w1).addScaledVector(pB, w2).normalize();
          }
          const pt = dir.multiplyScalar(EARTH_RADIUS + 0.16 + Math.sin(t * Math.PI) * maxLift);
          pts.push(pt);
          if (i === segs / 2) midPoint = pt.clone();
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.9,
        });
        spokeGeos.push(geo);
        spokeMats.push(mat);
        dynamicSpokesGroup.add(new THREE.Line(geo, mat));
        dynamicSpokes.push({ to: other, distanceKm: distKm, midPoint });
      });
    };

    // ----------------------------------------------------------------------
    // WONDER DIORAMA HOST
    // ----------------------------------------------------------------------
    const wonderMats = createWonderMaterialLibrary(maxAniso);
    let activeDiorama: WonderDioramaRuntime | null = null;
    let activeWonderSite: WonderSite | null = null;
    let appliedWonderId: string | null = '__init__';
    let appliedResetCount = -1;

    // Create Reusable DOM Labels for Earth Pins & Distance Arcs
    const pinButtons = new Map<string, HTMLButtonElement>();
    const distanceTags: HTMLDivElement[] = [];

    if (labelsLayer) {
      labelsLayer.innerHTML = '';
      WONDERS_DATA.forEach((w) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'absolute -translate-x-1/2 -translate-y-full pointer-events-auto px-2.5 py-1 rounded-full glass-pill text-dark-on-surface hover:border-cobalt font-label text-label-sm whitespace-nowrap transition-colors cursor-pointer';
        btn.style.marginTop = '-10px';
        btn.innerHTML = `<span class="font-mono text-dark-primary mr-1">${w.order}.</span>${w.name}`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          stateRef.current.onSelectWonder(w.id);
        });
        labelsLayer.appendChild(btn);
        pinButtons.set(w.id, btn);
      });

      // Up to 6 distance tags along visible arcs
      for (let i = 0; i < 6; i++) {
        const div = document.createElement('div');
        div.className =
          'absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none px-2 py-0.5 rounded-full glass-pill font-mono text-[11px] text-accent whitespace-nowrap tabular-nums';
        div.style.display = 'none';
        labelsLayer.appendChild(div);
        distanceTags.push(div);
      }
    }

    // Keyboard 360-Degree Rotation & Zoom
    const keysDown = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Equal', 'Minus'].includes(
          e.code
        )
      ) {
        keysDown.add(e.code);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keysDown.delete(e.code);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Raycasting Click & Hover on Earth Globe Pins
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (stateRef.current.selectedWonderId !== null) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinHitMeshes, false);
      if (hits.length > 0) {
        const wId = hits[0].object.userData.wonderId as string | undefined;
        if (wId) stateRef.current.onSelectWonder(wId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.selectedWonderId !== null) {
        renderer.domElement.style.cursor = 'grab';
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinHitMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // Camera Glide Goals
    let camGoalPos: THREE.Vector3 | null = null;
    let camGoalTarget: THREE.Vector3 | null = null;

    const onControlStart = () => {
      camGoalPos = null;
      camGoalTarget = null;
    };
    controls.addEventListener('start', onControlStart);

    const switchMode = (targetWonderId: string | null) => {
      if (activeDiorama) {
        scene.remove(activeDiorama.root);
        activeDiorama.dispose();
        activeDiorama = null;
      }
      activeWonderSite = null;

      if (!targetWonderId) {
        globeGroup.visible = true;
        stars.visible = true;
        controls.minPolarAngle = 0.04;
        controls.maxPolarAngle = Math.PI - 0.04;
        controls.minDistance = 15.5;
        controls.maxDistance = 54;
        camGoalTarget = new THREE.Vector3(0, 0, 0);
        // Orient globe initially facing Africa/Europe/Asia/Americas crossroads cleanly
        const refId = stateRef.current.referenceWonderId;
        const focusSite = refId
          ? WONDERS_DATA.find((w) => w.id === refId)
          : WONDERS_DATA[3]; // Colosseum / Mediterranean crossroads
        if (focusSite) {
          const dir = latLonToVector3(focusSite.lat, focusSite.lon, 1).normalize();
          camGoalPos = dir.multiplyScalar(32);
        } else {
          camGoalPos = new THREE.Vector3(16, 12, 26);
        }
      } else {
        const site = WONDERS_DATA.find((w) => w.id === targetWonderId) ?? WONDERS_DATA[0];
        activeWonderSite = site;
        globeGroup.visible = false;
        activeDiorama = buildWonderDiorama(site.id, wonderMats, isSoftwareGl);
        scene.add(activeDiorama.root);

        controls.minPolarAngle = 0.06;
        controls.maxPolarAngle = Math.PI * 0.49;
        controls.minDistance = activeDiorama.minDistance;
        controls.maxDistance = activeDiorama.maxDistance;

        camGoalTarget = activeDiorama.defaultTarget.clone();
        camGoalPos = activeDiorama.defaultCameraPos.clone();
        // Immediate clean framing on mount switch, then damped glide
        controls.target.copy(camGoalTarget);
        camera.position.copy(camGoalPos);
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pre-warm Globe
    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let frameId = 0;
    let disposed = false;
    let simElapsed = 0;
    let lastTime = performance.now();

    const _topSky = new THREE.Color();
    const _horSky = new THREE.Color();
    const _daySunColor = new THREE.Color(0xfff5e4);
    const _goldenSunColor = new THREE.Color(0xff9f59);
    const _twilightSunColor = new THREE.Color(0x6366f1);
    const _sunDir = new THREE.Vector3();
    const _projVec = new THREE.Vector3();
    const _camForward = new THREE.Vector3();
    const _worldPin = new THREE.Vector3();
    const _sph = new THREE.Spherical();
    const _off = new THREE.Vector3();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const {
        selectedWonderId: curWonderId,
        referenceWonderId: curRefId,
        timeOfDay: curTod,
        isPaused: paused,
        showDistances: distVisible,
        showLabels: labelsVisible,
      } = stateRef.current;

      if (!paused) {
        simElapsed += rawDt;
      }

      // Check Mode / Wonder switch or Reset View
      const sw = sceneSwitchRef.current;
      if (sw.wonderId !== appliedWonderId || sw.resetCount !== appliedResetCount) {
        appliedWonderId = sw.wonderId;
        appliedResetCount = sw.resetCount;
        switchMode(curWonderId);
      }

      if (curRefId !== lastRefId) {
        lastRefId = curRefId;
        rebuildDynamicSpokes(curRefId);
      }

      // Atmosphere & Time-of-Day Lighting
      let duskGlow = 0;
      if (!curWonderId) {
        // Space Globe lighting
        bgColor.setHex(0x020306);
        scene.background = bgColor;
        fog.color.copy(bgColor);
        fog.density = 0.0;
        milkyDome.visible = false;
        dioramaSkyDome.mesh.visible = false;
        stars.visible = true;
        starMat.opacity = 0.65;
        sunLight.position.set(42, 26, 36);
        sunLight.color.setHex(0xfff5e4);
        sunLight.intensity = 2.25;
        hemiLight.color.setHex(0x93c5fd);
        hemiLight.groundColor.setHex(0x0f172a);
        hemiLight.intensity = 0.56;
      } else if (activeWonderSite) {
        milkyDome.visible = false;
        dioramaSkyDome.mesh.visible = true;
        const pal = activeWonderSite.skyPalette;
        if (curTod === 'day') {
          _topSky.set(pal.dayTop);
          _horSky.set(pal.dayHorizon);
          sunLight.color.copy(_daySunColor);
          sunLight.intensity = 2.55;
          sunLight.position.set(38, 48, 30);
          hemiLight.color.setHex(0xdbeafe);
          hemiLight.groundColor.setHex(0x423a32);
          hemiLight.intensity = 0.88;
          dioramaSkyDome.material.uniforms.uSunColor.value.setHex(0xfff6e0);
          dioramaSkyDome.material.uniforms.uCloudTint.value.setHex(0xf8fafc);
          dioramaSkyDome.material.uniforms.uGroundColor.value.setHex(0x3a4035);
          stars.visible = false;
          duskGlow = 0.0;
        } else if (curTod === 'golden') {
          _topSky.set(pal.goldenTop);
          _horSky.set(pal.goldenHorizon);
          sunLight.color.copy(_goldenSunColor);
          sunLight.intensity = 2.35;
          sunLight.position.set(54, 14, 34);
          hemiLight.color.setHex(0xfdba74);
          hemiLight.groundColor.setHex(0x281e19);
          hemiLight.intensity = 0.6;
          dioramaSkyDome.material.uniforms.uSunColor.value.setHex(0xff9e54);
          dioramaSkyDome.material.uniforms.uCloudTint.value.setHex(0xfed7aa);
          dioramaSkyDome.material.uniforms.uGroundColor.value.setHex(0x2a201b);
          stars.visible = true;
          starMat.opacity = 0.22;
          duskGlow = 0.45;
        } else {
          _topSky.set(pal.twilightTop);
          _horSky.set(pal.twilightHorizon);
          sunLight.color.copy(_twilightSunColor);
          sunLight.intensity = 0.85;
          sunLight.position.set(-28, 24, -26);
          hemiLight.color.setHex(0x4f6490);
          hemiLight.groundColor.setHex(0x111520);
          hemiLight.intensity = 0.46;
          dioramaSkyDome.material.uniforms.uSunColor.value.setHex(0x818cf8);
          dioramaSkyDome.material.uniforms.uCloudTint.value.setHex(0x334155);
          dioramaSkyDome.material.uniforms.uGroundColor.value.setHex(0x0f141e);
          stars.visible = true;
          starMat.opacity = 0.9;
          duskGlow = 1.0;
        }
        _sunDir.copy(sunLight.position).normalize();
        dioramaSkyDome.material.uniforms.uTopColor.value.copy(_topSky);
        dioramaSkyDome.material.uniforms.uHorizonColor.value.copy(_horSky);
        dioramaSkyDome.material.uniforms.uSunDir.value.copy(_sunDir);
        dioramaSkyDome.material.uniforms.uDuskGlow.value = duskGlow;
        dioramaSkyDome.material.uniforms.uTime.value = simElapsed;

        bgColor.copy(_topSky).lerp(_horSky, 0.5);
        scene.background = bgColor;
        fog.color.copy(_horSky);
        fog.density = 0.0022;
      }

      // Update Earth Globe or Active Monument Animations
      if (!curWonderId) {
        arcsGroup.visible = distVisible && !curRefId;
        dynamicSpokesGroup.visible = distVisible && Boolean(curRefId);
        // Gentle slow pulse on pin beacon rings
        for (let i = 0; i < pins.length; i++) {
          const s = 1 + 0.16 * Math.sin(simElapsed * 2.5 + i);
          pins[i].ringMesh.scale.setScalar(s);
        }
      } else if (activeDiorama) {
        _sunDir.copy(sunLight.position).normalize();
        activeDiorama.update(simElapsed, paused ? 0 : rawDt, {
          duskGlow,
          sunDir: _sunDir,
        });
      }

      // Keyboard 360 Orbit & Zoom
      if (keysDown.size > 0) {
        camGoalPos = null;
        camGoalTarget = null;
        _off.copy(camera.position).sub(controls.target);
        _sph.setFromVector3(_off);
        const step = 1.55 * rawDt;
        if (keysDown.has('ArrowLeft') || keysDown.has('KeyA')) _sph.theta -= step;
        if (keysDown.has('ArrowRight') || keysDown.has('KeyD')) _sph.theta += step;
        if (keysDown.has('ArrowUp') || keysDown.has('KeyW')) {
          _sph.phi = Math.max(controls.minPolarAngle, _sph.phi - step);
        }
        if (keysDown.has('ArrowDown') || keysDown.has('KeyS')) {
          _sph.phi = Math.min(controls.maxPolarAngle, _sph.phi + step);
        }
        if (keysDown.has('Equal')) {
          _sph.radius = Math.max(controls.minDistance, _sph.radius * (1 - 0.9 * rawDt));
        }
        if (keysDown.has('Minus')) {
          _sph.radius = Math.min(controls.maxDistance, _sph.radius * (1 + 0.9 * rawDt));
        }
        _off.setFromSpherical(_sph);
        camera.position.copy(controls.target).add(_off);
      }

      // Damped Camera Fly-To Transitions
      if (camGoalTarget) {
        const alpha = 1 - Math.exp(-6 * rawDt);
        controls.target.lerp(camGoalTarget, alpha);
        if (controls.target.distanceTo(camGoalTarget) < 0.05) {
          controls.target.copy(camGoalTarget);
          camGoalTarget = null;
        }
      }
      if (camGoalPos) {
        const alpha = 1 - Math.exp(-5.4 * rawDt);
        camera.position.lerp(camGoalPos, alpha);
        if (camera.position.distanceTo(camGoalPos) < 0.12) {
          camera.position.copy(camGoalPos);
          camGoalPos = null;
        }
      }

      // Desktop Framing Offset when WonderDetailSheet is open
      const cw = container?.clientWidth || window.innerWidth;
      const ch = container?.clientHeight || window.innerHeight;
      if (curWonderId && cw >= 768) {
        camera.setViewOffset(cw, ch, -cw * 0.15, 0, cw, ch);
      } else {
        camera.clearViewOffset();
      }

      controls.update();
      if (!curWonderId) {
        earthRig.update(camera, simElapsed);
      }
      renderer.render(scene, camera);

      // Update Projected DOM Labels & Distance Tags (Earth Globe Overview Only)
      if (labelsLayer) {
        if (!curWonderId && labelsVisible) {
          labelsLayer.style.display = 'block';
          camera.getWorldDirection(_camForward);

          pins.forEach((p) => {
            const btn = pinButtons.get(p.wonder.id);
            if (!btn) return;
            _worldPin.copy(p.surfacePos);
            // Occlude markers behind Earth horizon
            const camToPin = _worldPin.clone().sub(camera.position).normalize();
            const pinNormal = _worldPin.clone().normalize();
            const facingCam = pinNormal.dot(camera.position.clone().normalize()) > 0.05;

            if (!facingCam || camToPin.dot(_camForward) < 0.1) {
              btn.style.display = 'none';
              return;
            }
            _projVec.copy(_worldPin).project(camera);
            const sx = (_projVec.x * 0.5 + 0.5) * cw;
            const sy = (-_projVec.y * 0.5 + 0.5) * ch;
            if (sx < -40 || sx > cw + 40 || sy < -40 || sy > ch + 40) {
              btn.style.display = 'none';
              return;
            }
            btn.style.display = 'block';
            btn.style.left = `${sx}px`;
            btn.style.top = `${sy}px`;
            if (p.wonder.id === curRefId) {
              btn.classList.add('border-cobalt', 'text-accent');
            } else {
              btn.classList.remove('border-cobalt', 'text-accent');
            }
          });

          // Project up to 6 Geodesic Distance Tags along front-facing arcs
          const activeList = curRefId
            ? dynamicSpokes.map((s) => ({
                label: `${s.to.name} · ${s.distanceKm.toLocaleString()} km`,
                pt: s.midPoint,
              }))
            : arcEntries.map((a) => ({
                label: `${a.distanceKm.toLocaleString()} km`,
                pt: a.midPoint,
              }));

          for (let i = 0; i < distanceTags.length; i++) {
            const tag = distanceTags[i];
            const item = activeList[i];
            if (!distVisible || !item) {
              tag.style.display = 'none';
              continue;
            }
            const midNorm = item.pt.clone().normalize();
            const front = midNorm.dot(camera.position.clone().normalize()) > 0.12;
            if (!front) {
              tag.style.display = 'none';
              continue;
            }
            _projVec.copy(item.pt).project(camera);
            const sx = (_projVec.x * 0.5 + 0.5) * cw;
            const sy = (-_projVec.y * 0.5 + 0.5) * ch;
            if (sx < 40 || sx > cw - 40 || sy < 70 || sy > ch - 90) {
              tag.style.display = 'none';
              continue;
            }
            tag.textContent = item.label;
            tag.style.display = 'block';
            tag.style.left = `${sx}px`;
            tag.style.top = `${sy}px`;
          }
        } else {
          labelsLayer.style.display = 'none';
        }
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();

      if (activeDiorama) {
        activeDiorama.dispose();
        activeDiorama = null;
      }
      wonderMats.dispose();
      dioramaSkyDome.dispose();
      milkyGeo.dispose();
      milkyTex.dispose();
      milkyMat.dispose();
      earthRig.dispose();
      starGeo.dispose();
      starMat.dispose();
      pinGeo.dispose();
      pinRingGeo.dispose();
      pinHitGeo.dispose();
      pins.forEach((p) => {
        (p.beaconMesh.material as THREE.Material).dispose();
        (p.ringMesh.material as THREE.Material).dispose();
        (p.hitMesh.material as THREE.Material).dispose();
      });
      arcGeos.forEach((g) => g.dispose());
      arcMats.forEach((m) => m.dispose());
      spokeGeos.forEach((g) => g.dispose());
      spokeMats.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      if (labelsLayer) labelsLayer.innerHTML = '';
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full" />
      <div
        ref={labelsRef}
        className="pointer-events-none absolute inset-0 overflow-hidden z-10"
        aria-hidden={!showLabels}
      />
    </div>
  );
}
