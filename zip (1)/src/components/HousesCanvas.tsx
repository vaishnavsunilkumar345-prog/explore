import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HOUSES_DATA, TraditionalHouseSite } from '../data/housesData';
import { calculateDistanceKm } from '../data/wondersData';
import { latLonToVector3 } from '../three/earthMapTexture';
import { createBlackMarbleEarthGroup } from '../three/blackMarbleEarth';
import { buildHouseDiorama } from '../three/houseBuilders';
import { createHouseMaterialLibrary } from '../three/houseTextures';
import { createMilkyWaySkyTexture } from '../three/shaders';
import {
  createAtmosphericSkyDome,
  WonderDioramaRuntime,
} from '../three/wonders/shared';

export type HouseTimeOfDay = 'day' | 'golden' | 'twilight';

interface HousesCanvasProps {
  selectedHouseId: string | null;
  referenceHouseId: string | null;
  timeOfDay: HouseTimeOfDay;
  isPaused: boolean;
  showDistances: boolean;
  showLabels: boolean;
  resetTrigger: number;
  onSelectHouse: (houseId: string) => void;
}

const EARTH_RADIUS = 12;

export function HousesCanvas({
  selectedHouseId,
  referenceHouseId,
  timeOfDay,
  isPaused,
  showDistances,
  showLabels,
  resetTrigger,
  onSelectHouse,
}: HousesCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    selectedHouseId,
    referenceHouseId,
    timeOfDay,
    isPaused,
    showDistances,
    showLabels,
    onSelectHouse,
  });
  stateRef.current = {
    selectedHouseId,
    referenceHouseId,
    timeOfDay,
    isPaused,
    showDistances,
    showLabels,
    onSelectHouse,
  };

  const sceneSwitchRef = useRef<{
    houseId: string | null;
    resetCount: number;
  }>({ houseId: selectedHouseId, resetCount: resetTrigger });

  useEffect(() => {
    sceneSwitchRef.current = {
      houseId: selectedHouseId,
      resetCount: resetTrigger,
    };
  }, [selectedHouseId, resetTrigger]);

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
    const bgColor = new THREE.Color(0x03050a);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(0x03050a, 0.0);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 600);
    camera.position.set(14, 15, 25);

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

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x332b24, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4de, 2.25);
    sunLight.position.set(42, 34, 28);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 140;
    const d = 32;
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

    const milkyGeo = new THREE.SphereGeometry(340, 36, 24);
    const milkyTex = createMilkyWaySkyTexture();
    const milkyMat = new THREE.MeshBasicMaterial({
      map: milkyTex,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const milkyDome = new THREE.Mesh(milkyGeo, milkyMat);
    scene.add(milkyDome);

    const dioramaSkyDome = createAtmosphericSkyDome(290);
    dioramaSkyDome.mesh.visible = false;
    scene.add(dioramaSkyDome.mesh);

    // EARTH GLOBE GROUP
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const earthRig = createBlackMarbleEarthGroup(EARTH_RADIUS, maxAniso);
    globeGroup.add(earthRig.group);

    // 10 Traditional House Pins & Raycast Targets
    interface PinEntry {
      house: TraditionalHouseSite;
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

    HOUSES_DATA.forEach((h) => {
      const surf = latLonToVector3(h.lat, h.lon, EARTH_RADIUS + 0.08);
      const normal = surf.clone().normalize();
      const col = new THREE.Color(h.accentColor);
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
      hitMesh.userData = { houseId: h.id };
      globeGroup.add(hitMesh);
      pinHitMeshes.push(hitMesh);

      pins.push({ house: h, surfacePos: surf, hitMesh, ringMesh, beaconMesh });
    });

    // Circuit & Reference Geodesic Distance Arcs
    interface ArcEntry {
      from: TraditionalHouseSite;
      to: TraditionalHouseSite;
      distanceKm: number;
      midPoint: THREE.Vector3;
    }
    const arcsGroup = new THREE.Group();
    globeGroup.add(arcsGroup);
    const arcEntries: ArcEntry[] = [];
    const arcGeos: THREE.BufferGeometry[] = [];
    const arcMats: THREE.Material[] = [];

    const createArc = (
      from: TraditionalHouseSite,
      to: TraditionalHouseSite,
      targetGroup: THREE.Group,
      colorHex: number,
      gList: THREE.BufferGeometry[],
      mList: THREE.Material[]
    ) => {
      const pA = latLonToVector3(from.lat, from.lon, EARTH_RADIUS + 0.1).normalize();
      const pB = latLonToVector3(to.lat, to.lon, EARTH_RADIUS + 0.1).normalize();
      const distKm = calculateDistanceKm(from.lat, from.lon, to.lat, to.lon);
      const omega = Math.acos(THREE.MathUtils.clamp(pA.dot(pB), -1, 1));
      const sinOmega = Math.sin(omega);

      const segs = 44;
      const pts: THREE.Vector3[] = [];
      const maxLift = THREE.MathUtils.clamp((distKm / 12000) * 2.5, 0.5, 2.7);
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
        const pt = dir.multiplyScalar(EARTH_RADIUS + 0.14 + Math.sin(t * Math.PI) * maxLift);
        pts.push(pt);
        if (i === segs / 2) midPoint = pt.clone();
      }

      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.72,
      });
      gList.push(geo);
      mList.push(mat);
      targetGroup.add(new THREE.Line(geo, mat));
      return { distKm, midPoint };
    };

    for (let i = 0; i < HOUSES_DATA.length - 1; i++) {
      const { distKm, midPoint } = createArc(
        HOUSES_DATA[i],
        HOUSES_DATA[i + 1],
        arcsGroup,
        0x60a5fa,
        arcGeos,
        arcMats
      );
      arcEntries.push({
        from: HOUSES_DATA[i],
        to: HOUSES_DATA[i + 1],
        distanceKm: distKm,
        midPoint,
      });
    }

    const dynamicSpokesGroup = new THREE.Group();
    globeGroup.add(dynamicSpokesGroup);
    let lastRefId: string | null = null;
    let dynamicSpokes: { to: TraditionalHouseSite; distanceKm: number; midPoint: THREE.Vector3 }[] = [];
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
      const refHouse = HOUSES_DATA.find((h) => h.id === refId);
      if (!refHouse) return;
      HOUSES_DATA.forEach((other) => {
        if (other.id === refHouse.id) return;
        const { distKm, midPoint } = createArc(
          refHouse,
          other,
          dynamicSpokesGroup,
          0xf59e0b,
          spokeGeos,
          spokeMats
        );
        dynamicSpokes.push({ to: other, distanceKm: distKm, midPoint });
      });
    };

    // HOUSE DIORAMA HOST
    const houseMats = createHouseMaterialLibrary(maxAniso);
    let activeDiorama: WonderDioramaRuntime | null = null;
    let activeHouseSite: TraditionalHouseSite | null = null;
    let appliedHouseId: string | null = '__init__';
    let appliedResetCount = -1;

    // Reusable DOM Labels
    const pinButtons = new Map<string, HTMLButtonElement>();
    const distanceTags: HTMLDivElement[] = [];

    if (labelsLayer) {
      labelsLayer.innerHTML = '';
      HOUSES_DATA.forEach((h) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'absolute -translate-x-1/2 -translate-y-full pointer-events-auto px-2.5 py-1 rounded-full glass-pill text-dark-on-surface hover:border-cobalt font-label text-label-sm whitespace-nowrap transition-colors cursor-pointer';
        btn.style.marginTop = '-10px';
        btn.innerHTML = `<span class="font-mono text-dark-primary mr-1">${h.order}.</span>${h.name}`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          stateRef.current.onSelectHouse(h.id);
        });
        labelsLayer.appendChild(btn);
        pinButtons.set(h.id, btn);
      });

      for (let i = 0; i < 6; i++) {
        const div = document.createElement('div');
        div.className =
          'absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none px-2 py-0.5 rounded-full glass-pill font-mono text-[11px] text-accent whitespace-nowrap tabular-nums';
        div.style.display = 'none';
        labelsLayer.appendChild(div);
        distanceTags.push(div);
      }
    }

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

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (stateRef.current.selectedHouseId !== null) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinHitMeshes, false);
      if (hits.length > 0) {
        const hId = hits[0].object.userData.houseId as string | undefined;
        if (hId) stateRef.current.onSelectHouse(hId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.selectedHouseId !== null) {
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

    let camGoalPos: THREE.Vector3 | null = null;
    let camGoalTarget: THREE.Vector3 | null = null;
    const onControlStart = () => {
      camGoalPos = null;
      camGoalTarget = null;
    };
    controls.addEventListener('start', onControlStart);

    const switchMode = (targetHouseId: string | null) => {
      if (activeDiorama) {
        scene.remove(activeDiorama.root);
        activeDiorama.dispose();
        activeDiorama = null;
      }
      activeHouseSite = null;

      if (!targetHouseId) {
        globeGroup.visible = true;
        stars.visible = true;
        sunLight.shadow.camera.left = -32;
        sunLight.shadow.camera.right = 32;
        sunLight.shadow.camera.top = 32;
        sunLight.shadow.camera.bottom = -32;
        sunLight.shadow.camera.updateProjectionMatrix();
        controls.minPolarAngle = 0.04;
        controls.maxPolarAngle = Math.PI - 0.04;
        controls.minDistance = 15.5;
        controls.maxDistance = 54;
        camGoalTarget = new THREE.Vector3(0, 0, 0);
        const refId = stateRef.current.referenceHouseId;
        const focusSite = refId
          ? HOUSES_DATA.find((h) => h.id === refId)
          : HOUSES_DATA[3]; // Swiss Chalet centered cleanly on globe!
        if (focusSite) {
          const dir = latLonToVector3(focusSite.lat, focusSite.lon, 1).normalize();
          camGoalPos = dir.multiplyScalar(32);
        } else {
          camGoalPos = new THREE.Vector3(16, 12, 26);
        }
      } else {
        const site = HOUSES_DATA.find((h) => h.id === targetHouseId) ?? HOUSES_DATA[3];
        activeHouseSite = site;
        globeGroup.visible = false;
        sunLight.shadow.camera.left = -18;
        sunLight.shadow.camera.right = 18;
        sunLight.shadow.camera.top = 18;
        sunLight.shadow.camera.bottom = -18;
        sunLight.shadow.camera.updateProjectionMatrix();
        activeDiorama = buildHouseDiorama(site.id, houseMats, isSoftwareGl);
        scene.add(activeDiorama.root);

        controls.minPolarAngle = 0.05;
        controls.maxPolarAngle = Math.PI * 0.492;
        controls.minDistance = activeDiorama.minDistance;
        controls.maxDistance = activeDiorama.maxDistance;

        camGoalTarget = activeDiorama.defaultTarget.clone();
        camGoalPos = activeDiorama.defaultCameraPos.clone();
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
        selectedHouseId: curHouseId,
        referenceHouseId: curRefId,
        timeOfDay: curTod,
        isPaused: paused,
        showDistances: distVisible,
        showLabels: labelsVisible,
      } = stateRef.current;

      if (!paused) simElapsed += rawDt;

      const sw = sceneSwitchRef.current;
      if (sw.houseId !== appliedHouseId || sw.resetCount !== appliedResetCount) {
        appliedHouseId = sw.houseId;
        appliedResetCount = sw.resetCount;
        switchMode(curHouseId);
      }

      if (curRefId !== lastRefId) {
        lastRefId = curRefId;
        rebuildDynamicSpokes(curRefId);
      }

      let duskGlow = 0;
      if (!curHouseId) {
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
      } else if (activeHouseSite) {
        milkyDome.visible = false;
        dioramaSkyDome.mesh.visible = true;
        const pal = activeHouseSite.skyPalette;
        if (curTod === 'day') {
          _topSky.set(pal.dayTop);
          _horSky.set(pal.dayHorizon);
          sunLight.color.copy(_daySunColor);
          sunLight.intensity = 2.65;
          sunLight.position.set(34, 44, 28);
          hemiLight.color.setHex(0xdbeafe);
          hemiLight.groundColor.setHex(0x524b3a);
          hemiLight.intensity = 0.92;
          dioramaSkyDome.material.uniforms.uSunColor.value.setHex(0xfff6e0);
          dioramaSkyDome.material.uniforms.uCloudTint.value.setHex(0xf8fafc);
          dioramaSkyDome.material.uniforms.uGroundColor.value.setHex(0x3a4035);
          stars.visible = false;
          duskGlow = 0.0;
        } else if (curTod === 'golden') {
          _topSky.set(pal.goldenTop);
          _horSky.set(pal.goldenHorizon);
          sunLight.color.copy(_goldenSunColor);
          sunLight.intensity = 2.4;
          sunLight.position.set(54, 14, 34);
          hemiLight.color.setHex(0xfdba74);
          hemiLight.groundColor.setHex(0x281e19);
          hemiLight.intensity = 0.62;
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

      if (!curHouseId) {
        arcsGroup.visible = distVisible && !curRefId;
        dynamicSpokesGroup.visible = distVisible && Boolean(curRefId);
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

      const cw = container?.clientWidth || window.innerWidth;
      const ch = container?.clientHeight || window.innerHeight;
      if (curHouseId && cw >= 768) {
        camera.setViewOffset(cw, ch, -cw * 0.15, 0, cw, ch);
      } else {
        camera.clearViewOffset();
      }

      controls.update();
      if (!curHouseId) {
        earthRig.update(camera, simElapsed);
      }
      renderer.render(scene, camera);

      if (labelsLayer) {
        if (!curHouseId && labelsVisible) {
          labelsLayer.style.display = 'block';
          camera.getWorldDirection(_camForward);

          pins.forEach((p) => {
            const btn = pinButtons.get(p.house.id);
            if (!btn) return;
            _worldPin.copy(p.surfacePos);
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
            if (p.house.id === curRefId) {
              btn.classList.add('border-cobalt', 'text-accent');
            } else {
              btn.classList.remove('border-cobalt', 'text-accent');
            }
          });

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
      houseMats.dispose();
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
