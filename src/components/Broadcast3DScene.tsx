import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  Camera,
  Cast,
  ChevronDown,
  ChevronUp,
  Expand,
  Pause,
  Play,
  Radio,
  RotateCcw,
} from 'lucide-react';
import {
  createContactShadowTexture,
  createFloorGridTexture,
  detectSoftwareWebGL,
} from './threeStudioUtils';

export type BroadcastMode = 'camera' | 'stream' | 'studio';

interface Broadcast3DSceneProps {
  mode: BroadcastMode;
  onModeChange: (mode: BroadcastMode) => void;
}

const _dummy = new THREE.Object3D();
const _vec3 = new THREE.Vector3();

function createMonitorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#07101f';
    ctx.fillRect(0, 0, 512, 320);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 320);
      ctx.stroke();
    }
    for (let y = 0; y <= 320; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 42, 424, 200);

    ctx.beginPath();
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 3;
    for (let x = 44; x <= 468; x += 4) {
      const t = (x - 44) / 424;
      const y =
        148 + Math.sin(t * Math.PI * 6) * 36 * Math.sin(t * Math.PI) + Math.cos(t * 22) * 12;
      if (x === 44) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    for (let i = 0; i < 24; i++) {
      const h = 10 + ((i * 7) % 24);
      ctx.fillStyle = i > 19 ? '#f59e0b' : i > 14 ? '#38bdf8' : '#10b981';
      ctx.fillRect(48 + i * 17, 288 - h, 11, h);
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('CAM 01 · 4K60 · SDI/NDI', 44, 28);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export default function Broadcast3DScene({ mode, onModeChange }: Broadcast3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<BroadcastMode>(mode);
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  const explodedRef = useRef<boolean>(exploded);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const transitionActiveRef = useRef<boolean>(true);
  const resetTriggerRef = useRef<() => void>(() => {});

  useEffect(() => {
    modeRef.current = mode;
    transitionActiveRef.current = true;
  }, [mode]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 720;
    const height = Math.max(container.clientHeight || 460, 1);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    const canvasEl = renderer.domElement;
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvasEl);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    canvasEl.addEventListener('webglcontextlost', handleContextLost);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060b16, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(3.2, 1.45, 5.2);

    const controls = new OrbitControls(camera, canvasEl);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 0.05, 0);
    controls.autoRotateSpeed = 0.85;

    const onControlStart = () => {
      transitionActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    resetTriggerRef.current = () => {
      transitionActiveRef.current = true;
    };

    // 3-Point Warm/Cool Studio Rig + Softbox
    const hemiLight = new THREE.HemisphereLight(0x8bd8ff, 0x0b1220, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.25);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x0ea5e9, 4.6, 16, 1.6);
    rimLight.position.set(-4, 2.5, -3.5);
    scene.add(rimLight);

    const tealAccentLight = new THREE.PointLight(0x14b8a6, 3.4, 14, 1.6);
    tealAccentLight.position.set(3.5, -1.5, 2.5);
    scene.add(tealAccentLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xe0f2fe, 3.8, 4.2, 1.6);
      softbox.position.set(-2.5, 3.8, 3.2);
      softbox.lookAt(0, 0.1, 0);
      scene.add(softbox);
    }

    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.36, 0.55, 0.82);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }

    // Disposables tracking
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // PBR Materials
    const matteChassisMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x161f30,
        roughness: 0.45,
        metalness: 0.55,
      })
    );
    const brushedTitaniumMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x9fb0c4,
        roughness: 0.2,
        metalness: 0.92,
        anisotropy: 0.8,
        clearcoat: 0.3,
      })
    );
    const darkAnodizedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0b111c,
        roughness: 0.65,
        metalness: 0.35,
      })
    );
    const lensGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        metalness: 0.05,
        roughness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.88,
        transparent: true,
        opacity: isSoftwareGl ? 0.45 : 1,
        ior: 1.72,
        thickness: 1.2,
        clearcoat: 1.0,
      })
    );
    const cobaltRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.9,
        roughness: 0.25,
        metalness: 0.85,
      })
    );
    const tealRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0d9488,
        emissiveIntensity: 0.85,
        roughness: 0.28,
        metalness: 0.82,
      })
    );
    const tallyEmissiveMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 2.2,
        roughness: 0.2,
        metalness: 0.2,
      })
    );

    const monitorTex = trackTex(createMonitorTexture(maxAnisotropy));
    const monitorScreenMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: monitorTex,
        emissiveMap: monitorTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.88,
        roughness: 0.25,
        metalness: 0.1,
      })
    );

    const studioGroup = new THREE.Group();
    scene.add(studioGroup);

    // Explodable helper
    interface ExplodablePart {
      obj: THREE.Object3D;
      basePos: THREE.Vector3;
      explodeOffset: THREE.Vector3;
    }
    const explodables: ExplodablePart[] = [];
    const registerExplode = (obj: THREE.Object3D, ox: number, oy: number, oz: number) => {
      explodables.push({
        obj,
        basePos: obj.position.clone(),
        explodeOffset: new THREE.Vector3(ox, oy, oz),
      });
    };

    // 1. Composite Cinema Broadcast Camera Rig (12 parts)
    const cameraRig = new THREE.Group();
    studioGroup.add(cameraRig);

    const bodyShape = new THREE.Shape();
    const bw = 0.72;
    const bh = 0.54;
    const r = 0.08;
    bodyShape.moveTo(-bw + r, -bh);
    bodyShape.lineTo(bw - r, -bh);
    bodyShape.quadraticCurveTo(bw, -bh, bw, -bh + r);
    bodyShape.lineTo(bw, bh - r);
    bodyShape.quadraticCurveTo(bw, bh, bw - r, bh);
    bodyShape.lineTo(-bw + r, bh);
    bodyShape.quadraticCurveTo(-bw, bh, -bw, bh - r);
    bodyShape.lineTo(-bw, -bh + r);
    bodyShape.quadraticCurveTo(-bw, -bh, -bw + r, -bh);

    const bodyGeo = trackGeo(
      new THREE.ExtrudeGeometry(bodyShape, {
        depth: 1.5,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.05,
        bevelThickness: 0.05,
      })
    );
    bodyGeo.center();
    const bodyMesh = new THREE.Mesh(bodyGeo, matteChassisMat);
    bodyMesh.castShadow = true;
    cameraRig.add(bodyMesh);

    const railGeo = trackGeo(new THREE.BoxGeometry(1.56, 0.16, 1.32));
    const railMesh = new THREE.Mesh(railGeo, brushedTitaniumMat);
    railMesh.position.set(0, -0.05, 0);
    cameraRig.add(railMesh);

    // Top handle group (explodes upward)
    const topHandleGroup = new THREE.Group();
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.56, -0.45),
      new THREE.Vector3(0, 0.88, -0.35),
      new THREE.Vector3(0, 0.9, 0.45),
      new THREE.Vector3(0, 0.56, 0.55),
    ]);
    const handleMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(handleCurve, 24, 0.055, 12, false)),
      brushedTitaniumMat
    );
    const tallyMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.04, 0.36)),
      tallyEmissiveMat
    );
    tallyMesh.position.set(0, 0.95, 0.35);
    topHandleGroup.add(handleMesh, tallyMesh);
    cameraRig.add(topHandleGroup);
    registerExplode(topHandleGroup, 0, 0.52, 0);

    // Internal 4K Full-Frame Sensor Chip (visible when lens separates in Exploded View)
    const sensorMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.32, 0.08)),
      tealRingMat
    );
    sensorMesh.position.set(0, 0.02, 0.74);
    cameraRig.add(sensorMesh);

    // Telephoto Lens Barrel
    const outerBarrelGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.48, 0.65, 36));
    outerBarrelGeo.rotateX(Math.PI / 2);
    const outerBarrel = new THREE.Mesh(outerBarrelGeo, darkAnodizedMat);
    outerBarrel.position.set(0, 0.02, 1.05);
    cameraRig.add(outerBarrel);
    registerExplode(outerBarrel, 0, 0, 0.38);

    const focusRingGeo = trackGeo(new THREE.CylinderGeometry(0.495, 0.495, 0.16, 36));
    focusRingGeo.rotateX(Math.PI / 2);
    const focusRing = new THREE.Mesh(focusRingGeo, brushedTitaniumMat);
    focusRing.position.set(0, 0.02, 1.02);
    cameraRig.add(focusRing);
    registerExplode(focusRing, 0, 0, 0.65);

    const glowCollar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.47, 0.02, 16, 48)),
      cobaltRingMat
    );
    glowCollar.position.set(0, 0.02, 1.24);
    cameraRig.add(glowCollar);
    registerExplode(glowCollar, 0, 0, 0.86);

    const glassLensGeo = trackGeo(
      new THREE.SphereGeometry(0.42, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.38)
    );
    glassLensGeo.rotateX(Math.PI / 2);
    const glassLens = new THREE.Mesh(glassLensGeo, lensGlassMat);
    glassLens.position.set(0, 0.02, 1.12);
    glassLens.renderOrder = 4;
    cameraRig.add(glassLens);
    registerExplode(glassLens, 0, 0, 1.06);

    const hoodGeo = trackGeo(new THREE.CylinderGeometry(0.58, 0.48, 0.32, 4, 1, true));
    hoodGeo.rotateY(Math.PI / 4);
    hoodGeo.rotateX(Math.PI / 2);
    const hoodMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.7,
        metalness: 0.25,
        side: THREE.DoubleSide,
      })
    );
    const hoodMesh = new THREE.Mesh(hoodGeo, hoodMat);
    hoodMesh.position.set(0, 0.02, 1.48);
    cameraRig.add(hoodMesh);
    registerExplode(hoodMesh, 0, 0, 1.38);

    // Side OLED Monitor (explodes outward left)
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-0.98, 0.12, 0.1);
    monitorGroup.rotation.y = -0.45;
    const monitorBack = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.56, 0.88)),
      darkAnodizedMat
    );
    monitorGroup.add(monitorBack);

    const monitorFaceGeo = trackGeo(new THREE.PlaneGeometry(0.82, 0.5));
    monitorFaceGeo.rotateY(-Math.PI / 2);
    const monitorFace = new THREE.Mesh(monitorFaceGeo, monitorScreenMat);
    monitorFace.position.set(-0.032, 0, 0);
    monitorGroup.add(monitorFace);
    cameraRig.add(monitorGroup);
    registerExplode(monitorGroup, -0.58, 0.12, 0.15);

    // Fluid-Head Gimbal Base (explodes downward)
    const baseGroup = new THREE.Group();
    const basePlate = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.52, 0.62, 0.24, 32)),
      brushedTitaniumMat
    );
    basePlate.position.set(0, -0.7, 0);
    const gimbalRingGeo = trackGeo(new THREE.TorusGeometry(0.68, 0.035, 16, 48));
    gimbalRingGeo.rotateX(Math.PI / 2);
    const gimbalRing = new THREE.Mesh(gimbalRingGeo, darkAnodizedMat);
    gimbalRing.position.set(0, -0.78, 0);
    baseGroup.add(basePlate, gimbalRing);
    cameraRig.add(baseGroup);
    registerExplode(baseGroup, 0, -0.48, 0);

    // 2. Orbital Broadcast Signal Rings
    const orbitalGroup = new THREE.Group();
    studioGroup.add(orbitalGroup);

    const orbitRing1 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.15, 0.016, 12, 96)),
      cobaltRingMat
    );
    orbitRing1.rotation.set(Math.PI * 0.36, 0.22, 0);
    orbitalGroup.add(orbitRing1);

    const orbitRing2 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.55, 0.012, 12, 96)),
      tealRingMat
    );
    orbitRing2.rotation.set(-Math.PI * 0.28, -0.4, 0.35);
    orbitalGroup.add(orbitRing2);

    const orbitRing3 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.95, 0.01, 12, 96)),
      brushedTitaniumMat
    );
    orbitRing3.rotation.set(Math.PI * 0.48, 0.1, -0.35);
    orbitalGroup.add(orbitRing3);

    // 3. Instanced Data Signal Particles
    const particleCount = 52;
    const particleGeo = trackGeo(new THREE.SphereGeometry(0.042, 12, 12));
    const particleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.85,
        roughness: 0.2,
        metalness: 0.1,
      })
    );
    const signalParticles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    signalParticles.frustumCulled = false;
    orbitalGroup.add(signalParticles);

    // 4. Grounded Floor Grid + Contact Shadow (separated by 0.02 on Y)
    const shadowTex = trackTex(createContactShadowTexture());
    const shadowPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(6.0, 6.0)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.78,
        })
      )
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.72;
    studioGroup.add(shadowPlane);

    const gridTex = trackTex(createFloorGridTexture(maxAnisotropy));
    const gridPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(8.2, 8.2)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: gridTex,
          transparent: true,
          opacity: 0.62,
          depthWrite: false,
        })
      )
    );
    gridPlane.rotation.x = -Math.PI / 2;
    gridPlane.position.y = -1.7;
    studioGroup.add(gridPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let isDisposed = false;
    let curExplode = 0;
    const camTargetPos = new THREE.Vector3(3.2, 1.45, 5.2);

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || 720;
      const h = Math.max(container.clientHeight || 460, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
      if (bloomPass) bloomPass.resolution.set(w, h);
    };
    window.addEventListener('resize', handleResize);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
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
      if (isDisposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const activeMode = modeRef.current;

      controls.autoRotate = autoRotateRef.current && !isSoftwareGl;

      if (transitionActiveRef.current) {
        if (activeMode === 'camera') {
          camTargetPos.set(3.0, 1.3, 4.8);
        } else if (activeMode === 'stream') {
          camTargetPos.set(-2.9, 1.7, 5.1);
        } else {
          camTargetPos.set(0.45, 2.15, 5.55);
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetPos.x, 4.0, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetPos.y, 4.0, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetPos.z, 4.0, delta);

        if (
          Math.abs(camera.position.x - camTargetPos.x) < 0.03 &&
          Math.abs(camera.position.y - camTargetPos.y) < 0.03 &&
          Math.abs(camera.position.z - camTargetPos.z) < 0.03
        ) {
          transitionActiveRef.current = false;
        }
      }

      controls.update();

      const targetExplode = explodedRef.current ? 1 : 0;
      curExplode = THREE.MathUtils.damp(curExplode, targetExplode, 5.2, delta);
      explodables.forEach((p) => {
        p.obj.position.set(
          p.basePos.x + p.explodeOffset.x * curExplode,
          p.basePos.y + p.explodeOffset.y * curExplode,
          p.basePos.z + p.explodeOffset.z * curExplode
        );
      });

      const speedMult = activeMode === 'stream' ? 1.45 : 1.0;
      cameraRig.position.y = Math.sin(elapsed * 1.4) * 0.075;

      orbitRing1.rotation.z += delta * 0.34 * speedMult;
      orbitRing2.rotation.z -= delta * 0.26 * speedMult;
      orbitRing3.rotation.y += delta * 0.21 * speedMult;

      for (let i = 0; i < particleCount; i++) {
        const ringIdx = i % 3;
        const radius = ringIdx === 0 ? 2.15 : ringIdx === 1 ? 2.55 : 2.95;
        const angle = (i / particleCount) * Math.PI * 2 + elapsed * (0.45 + ringIdx * 0.18) * speedMult;
        const tilt = ringIdx === 0 ? 0.65 : ringIdx === 1 ? -0.55 : 0.95;

        _vec3.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * Math.sin(tilt),
          Math.sin(angle) * radius * Math.cos(tilt)
        );
        _dummy.position.copy(_vec3);
        const s = 0.7 + 0.4 * Math.sin(elapsed * 3 + i);
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        signalParticles.setMatrixAt(i, _dummy.matrix);
      }
      signalParticles.instanceMatrix.needsUpdate = true;

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      if (composer) composer.dispose();
      renderer.dispose();
    };
  }, []);

  const modes: { id: BroadcastMode; label: string; icon: React.ReactNode }[] = [
    { id: 'camera', label: 'Régie Multicaméra', icon: <Camera size={14} /> },
    { id: 'stream', label: 'Diffusion Live', icon: <Cast size={14} /> },
    { id: 'studio', label: 'Studio Hybride', icon: <Radio size={14} /> },
  ];

  return (
    <div className="relative w-full h-[390px] sm:h-[450px] lg:h-[510px] rounded-[2rem] overflow-hidden border border-white/10 bg-[#060b16]">
      {webglFailed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0b1326] via-[#091529] to-[#0a1d2e]">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center text-sky-400 mb-4">
            <Camera size={30} />
          </div>
          <p className="text-white font-bold text-lg">Studio Broadcast 4K</p>
          <p className="text-slate-400 text-sm max-w-sm mt-1">
            Régie multicaméra, encodage temps réel et transmission satellite sécurisée.
          </p>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Corner spec tag (zero backdrop-blur over WebGL) */}
      <div className="absolute top-4 left-4 pointer-events-none px-3 py-1.5 rounded-lg bg-[#0d1526]/90 border border-white/10 text-[11px] font-semibold text-sky-300 tabular-nums">
        4K UHD · 60 FPS · NDI / RTMP
      </div>

      {/* Subtle Orbit Drag Hint top-right */}
      <div className="hidden sm:block absolute top-4 right-4 pointer-events-none px-2.5 py-1 rounded-lg bg-[#0d1526]/85 border border-white/10 text-[10px] font-medium text-slate-400">
        Glisser · Zoomer 360°
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[95%]">
        <button
          type="button"
          onClick={() => setControlsCollapsed(!controlsCollapsed)}
          className="px-3 py-1 rounded-t-lg bg-[#0d1526]/95 border border-b-0 border-white/15 text-[11px] font-semibold text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
        >
          {controlsCollapsed ? (
            <>
              <ChevronUp size={13} /> Contrôles 3D
            </>
          ) : (
            <>
              <ChevronDown size={13} /> Masquer
            </>
          )}
        </button>

        {!controlsCollapsed && (
          <div className="p-1.5 rounded-2xl bg-[#0d1526]/95 border border-white/15 shadow-2xl flex items-center gap-1 overflow-x-auto max-w-full">
            {modes.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onModeChange(m.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}

            <div className="w-px h-5 bg-white/15 mx-0.5 shrink-0" />

            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              title="Vue éclatée 3D"
              className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                exploded
                  ? 'bg-teal-500/20 text-teal-300 border border-teal-400/40'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Expand size={13} />
              <span className="hidden sm:inline">Éclaté</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              title={autoRotate ? 'Pause rotation' : 'Reprendre rotation'}
              className="p-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              {autoRotate ? <Pause size={13} /> : <Play size={13} />}
            </button>

            <button
              type="button"
              onClick={() => resetTriggerRef.current()}
              title="Réinitialiser la caméra"
              className="p-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
