import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { InstrumentId, INSTRUMENTS_DATA } from '../data/instrumentsData';
import {
  buildInstrumentDiorama,
  buildSingleInstrumentModel,
  createInstrumentMaterialLibrary,
  InstrumentRuntime,
} from '../three/instrumentBuilders';

export type InstrumentLightingMode = 'stage' | 'studio' | 'midnight';

interface InstrumentsCanvasProps {
  selectedInstrumentId: InstrumentId | null;
  lightingMode: InstrumentLightingMode;
  isPaused: boolean;
  isPlayingAudio: boolean;
  showLabels: boolean;
  resetTrigger: number;
  onSelectInstrument: (id: InstrumentId) => void;
}

export function InstrumentsCanvas({
  selectedInstrumentId,
  lightingMode,
  isPaused,
  isPlayingAudio,
  showLabels,
  resetTrigger,
  onSelectInstrument,
}: InstrumentsCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    selectedInstrumentId,
    lightingMode,
    isPaused,
    isPlayingAudio,
    showLabels,
    onSelectInstrument,
  });
  stateRef.current = {
    selectedInstrumentId,
    lightingMode,
    isPaused,
    isPlayingAudio,
    showLabels,
    onSelectInstrument,
  };

  const switchRef = useRef<{ id: InstrumentId | null; resetCount: number }>({
    id: selectedInstrumentId,
    resetCount: resetTrigger,
  });

  useEffect(() => {
    switchRef.current = {
      id: selectedInstrumentId,
      resetCount: resetTrigger,
    };
  }, [selectedInstrumentId, resetTrigger]);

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
    const bgColor = new THREE.Color(0x050811);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(0x050811, 0.016);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.2, 220);
    camera.position.set(0, 11.5, 25);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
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

    const hemiLight = new THREE.HemisphereLight(0xc7d2fe, 0x1e1b18, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.6);
    keyLight.position.set(16, 24, 18);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 85;
    const d = 22;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
    rimLight.position.set(-18, 12, -16);
    scene.add(rimLight);

    // Subtle floating ambient acoustic motes
    const moteCount = 320;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const a = (i * 137.5) % 360;
      const r = 4 + (i % 19) * 1.4;
      motePos[i * 3] = Math.cos((a * Math.PI) / 180) * r;
      motePos[i * 3 + 1] = 0.6 + ((i * 29) % 140) / 12;
      motePos[i * 3 + 2] = Math.sin((a * Math.PI) / 180) * r;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0x93c5fd,
      size: 0.14,
      transparent: true,
      opacity: 0.45,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    const instMats = createInstrumentMaterialLibrary();

    // OVERVIEW STAGE GROUP (all 10 animated 3D instruments in a grand circle)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const stageFloorMat = new THREE.MeshStandardMaterial({
      color: 0x0b101d,
      roughness: 0.35,
      metalness: 0.5,
    });
    const stageFloor = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 19.2, 0.5, 64), stageFloorMat);
    stageFloor.position.y = -0.25;
    stageFloor.receiveShadow = true;
    stageGroup.add(stageFloor);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.8,
    });
    const stageRing = new THREE.Mesh(new THREE.TorusGeometry(11.6, 0.04, 12, 96), ringMat);
    stageRing.rotation.x = Math.PI / 2;
    stageRing.position.y = 0.02;
    stageGroup.add(stageRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.03, 10, 72), ringMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.02;
    stageGroup.add(innerRing);

    interface StageItem {
      id: InstrumentId;
      labelAnchor: THREE.Vector3;
      update: (t: number, playing: boolean) => void;
    }
    const stageItems: StageItem[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const pedGeo = new THREE.CylinderGeometry(2.1, 2.3, 0.32, 32);
    const hitGeo = new THREE.SphereGeometry(2.2, 10, 10);
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x161d2e,
      roughness: 0.32,
      metalness: 0.55,
    });

    const stageRadius = 11.6;
    INSTRUMENTS_DATA.forEach((inst, idx) => {
      const angle = (idx / INSTRUMENTS_DATA.length) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(angle) * stageRadius;
      const pz = Math.sin(angle) * stageRadius;

      const slot = new THREE.Group();
      slot.position.set(px, 0, pz);
      slot.lookAt(0, 0, 0);
      stageGroup.add(slot);

      const ped = new THREE.Mesh(pedGeo, pedMat);
      ped.position.y = 0.16;
      ped.receiveShadow = true;
      slot.add(ped);

      const accentRingMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(inst.accentColor),
        transparent: true,
        opacity: 0.75,
      });
      const pedRing = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.035, 8, 36), accentRingMat);
      pedRing.rotation.x = Math.PI / 2;
      pedRing.position.y = 0.33;
      slot.add(pedRing);

      const built = buildSingleInstrumentModel(inst.id, instMats);
      built.model.position.y = 0.32;
      built.model.scale.setScalar(0.68);
      slot.add(built.model);

      const hitMesh = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
      hitMesh.position.set(0, 1.9, 0);
      hitMesh.userData = { instrumentId: inst.id };
      slot.add(hitMesh);
      hitMeshes.push(hitMesh);

      stageItems.push({
        id: inst.id,
        labelAnchor: new THREE.Vector3(px, 3.85, pz),
        update: built.update,
      });
    });

    // Projected DOM Labels for Stage Overview
    const labelButtons = new Map<InstrumentId, HTMLButtonElement>();
    if (labelsLayer) {
      labelsLayer.innerHTML = '';
      INSTRUMENTS_DATA.forEach((inst) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'absolute -translate-x-1/2 -translate-y-full pointer-events-auto px-2.5 py-1 rounded-full glass-pill text-dark-on-surface hover:border-cobalt font-label text-label-sm whitespace-nowrap transition-colors cursor-pointer';
        btn.innerHTML = `<span class="font-mono text-dark-primary mr-1">${inst.order}.</span>${inst.name}`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          stateRef.current.onSelectInstrument(inst.id);
        });
        labelsLayer.appendChild(btn);
        labelButtons.set(inst.id, btn);
      });
    }

    let activeDiorama: InstrumentRuntime | null = null;
    let appliedId: InstrumentId | null | '__init__' = '__init__';
    let appliedReset = -1;

    // Keyboard Orbit & Zoom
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

    // Raycast click & hover on Overview Stage
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (stateRef.current.selectedInstrumentId !== null) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.instrumentId as InstrumentId | undefined;
        if (id) stateRef.current.onSelectInstrument(id);
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.selectedInstrumentId !== null) {
        renderer.domElement.style.cursor = 'grab';
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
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

    const switchMode = (targetId: InstrumentId | null) => {
      if (activeDiorama) {
        scene.remove(activeDiorama.root);
        activeDiorama.dispose();
        activeDiorama = null;
      }

      if (!targetId) {
        stageGroup.visible = true;
        controls.minPolarAngle = 0.08;
        controls.maxPolarAngle = Math.PI * 0.47;
        controls.minDistance = 12;
        controls.maxDistance = 38;
        camGoalTarget = new THREE.Vector3(0, 1.4, 0);
        camGoalPos = new THREE.Vector3(0, 11.5, 25);
        controls.target.copy(camGoalTarget);
        camera.position.copy(camGoalPos);
      } else {
        stageGroup.visible = false;
        activeDiorama = buildInstrumentDiorama(targetId, instMats);
        scene.add(activeDiorama.root);

        controls.minPolarAngle = 0.05;
        controls.maxPolarAngle = Math.PI * 0.55;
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
    const _proj = new THREE.Vector3();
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
        selectedInstrumentId: curId,
        lightingMode: curLight,
        isPaused: paused,
        isPlayingAudio: playingAudio,
        showLabels: labelsVisible,
      } = stateRef.current;

      if (!paused) simElapsed += rawDt;

      const sw = switchRef.current;
      if (sw.id !== appliedId || sw.resetCount !== appliedReset) {
        appliedId = sw.id;
        appliedReset = sw.resetCount;
        switchMode(curId);
      }

      // Lighting Presets
      if (curLight === 'studio') {
        bgColor.setHex(0x111827);
        keyLight.color.setHex(0xffffff);
        keyLight.intensity = 2.95;
        rimLight.color.setHex(0x93c5fd);
        rimLight.intensity = 1.25;
        hemiLight.intensity = 1.1;
      } else if (curLight === 'midnight') {
        bgColor.setHex(0x03050c);
        keyLight.color.setHex(0xc4b5fd);
        keyLight.intensity = 2.0;
        rimLight.color.setHex(0x38bdf8);
        rimLight.intensity = 1.65;
        hemiLight.intensity = 0.55;
      } else {
        bgColor.setHex(0x070a14);
        keyLight.color.setHex(0xffe8c2);
        keyLight.intensity = 2.65;
        rimLight.color.setHex(0x60a5fa);
        rimLight.intensity = 1.2;
        hemiLight.intensity = 0.85;
      }
      scene.background = bgColor;
      fog.color.copy(bgColor);

      if (!curId) {
        stageItems.forEach((item) => item.update(simElapsed, false));
        motes.rotation.y = simElapsed * 0.04;
      } else if (activeDiorama) {
        activeDiorama.update(simElapsed, playingAudio);
        motes.rotation.y = simElapsed * 0.03;
      }

      if (keysDown.size > 0) {
        camGoalPos = null;
        camGoalTarget = null;
        _off.copy(camera.position).sub(controls.target);
        _sph.setFromVector3(_off);
        const step = 1.6 * rawDt;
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
        const a = 1 - Math.exp(-6 * rawDt);
        controls.target.lerp(camGoalTarget, a);
        if (controls.target.distanceTo(camGoalTarget) < 0.04) {
          controls.target.copy(camGoalTarget);
          camGoalTarget = null;
        }
      }
      if (camGoalPos) {
        const a = 1 - Math.exp(-5.4 * rawDt);
        camera.position.lerp(camGoalPos, a);
        if (camera.position.distanceTo(camGoalPos) < 0.08) {
          camera.position.copy(camGoalPos);
          camGoalPos = null;
        }
      }

      const cw = container?.clientWidth || window.innerWidth;
      const ch = container?.clientHeight || window.innerHeight;
      if (cw >= 768) {
        camera.setViewOffset(cw, ch, -cw * 0.14, 0, cw, ch);
      } else {
        camera.clearViewOffset();
      }

      controls.update();
      renderer.render(scene, camera);

      if (labelsLayer) {
        if (!curId && labelsVisible) {
          labelsLayer.style.display = 'block';
          stageItems.forEach((item) => {
            const btn = labelButtons.get(item.id);
            if (!btn) return;
            _proj.copy(item.labelAnchor).project(camera);
            if (_proj.z > 1) {
              btn.style.display = 'none';
              return;
            }
            const sx = (_proj.x * 0.5 + 0.5) * cw;
            const sy = (-_proj.y * 0.5 + 0.5) * ch;
            if (sx < 20 || sx > cw - 20 || sy < 65 || sy > ch - 75) {
              btn.style.display = 'none';
              return;
            }
            btn.style.display = 'block';
            btn.style.left = `${sx}px`;
            btn.style.top = `${sy}px`;
          });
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
      stageGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else if (obj.material !== pedMat && obj.material !== stageFloorMat && obj.material !== ringMat) {
            obj.material.dispose();
          }
        }
      });
      pedGeo.dispose();
      hitGeo.dispose();
      pedMat.dispose();
      stageFloorMat.dispose();
      ringMat.dispose();
      instMats.dispose();
      moteGeo.dispose();
      moteMat.dispose();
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
