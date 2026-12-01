import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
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

    const pointerState = { x: 0, y: 0, curX: 0, curY: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerState.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerState.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const handlePointerLeave = () => {
      pointerState.x = 0;
      pointerState.y = 0;
    };
    canvasEl.addEventListener('pointermove', handlePointerMove);
    canvasEl.addEventListener('pointerleave', handlePointerLeave);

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

    const rimLight = new THREE.PointLight(0xcbd5e1, 1.8, 16, 1.6);
    rimLight.position.set(-4, 2.5, -3.5);
    scene.add(rimLight);

    const tealAccentLight = new THREE.PointLight(0x94a3b8, 1.5, 14, 1.6);
    tealAccentLight.position.set(3.5, -1.5, 2.5);
    scene.add(tealAccentLight);

    const glassHighlightLight = new THREE.PointLight(0xf8fafc, 2.0, 16, 1.4);
    glassHighlightLight.position.set(-2.6, 2.2, 3.2);
    scene.add(glassHighlightLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xf1f5f9, 3.8, 4.8, 2.0);
      softbox.position.set(-2.5, 4.0, 3.5);
      softbox.lookAt(0, 0.1, 0);
      scene.add(softbox);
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
        color: 0x7dd3fc,
        metalness: 0.04,
        roughness: 0.04,
        transmission: isSoftwareGl ? 0 : 0.92,
        transparent: true,
        opacity: isSoftwareGl ? 0.45 : 1,
        ior: 1.72,
        thickness: 1.3,
        attenuationColor: new THREE.Color(0x38bdf8),
        attenuationDistance: 2.2,
        iridescence: 0.75,
        iridescenceIOR: 1.33,
        clearcoat: 1.0,
        depthWrite: false,
      })
    );
    const frostedGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        metalness: 0.04,
        roughness: 0.14,
        transmission: isSoftwareGl ? 0 : 0.9,
        transparent: true,
        opacity: isSoftwareGl ? 0.34 : 1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        ior: 1.52,
        thickness: 1.35,
        attenuationColor: new THREE.Color(0x7dd3fc),
        attenuationDistance: 2.4,
        iridescence: 0.88,
        iridescenceIOR: 1.35,
        iridescenceThicknessRange: [140, 420],
        depthWrite: false,
      })
    );
    const cobaltRingMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x3b82f6,
        roughness: 0.18,
        metalness: 0.72,
        clearcoat: 0.9,
        clearcoatRoughness: 0.06,
      })
    );
    const tealRingMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x2dd4bf,
        roughness: 0.18,
        metalness: 0.72,
        clearcoat: 0.9,
        clearcoatRoughness: 0.06,
      })
    );
    const tallyEmissiveMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        roughness: 0.14,
        metalness: 0.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      })
    );

    const monitorTex = trackTex(createMonitorTexture(maxAnisotropy));
    const monitorScreenMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: monitorTex,
        emissiveMap: monitorTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.42,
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

    // 2. Orbital Glassy Broadcast Signal Rings
    const orbitalGroup = new THREE.Group();
    studioGroup.add(orbitalGroup);

    const orbitRing1 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.15, 0.026, 20, 100)),
      frostedGlassMat
    );
    orbitRing1.rotation.set(Math.PI * 0.36, 0.22, 0);
    orbitRing1.renderOrder = 3;
    orbitalGroup.add(orbitRing1);

    const orbitRing2 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.55, 0.022, 20, 100)),
      lensGlassMat
    );
    orbitRing2.rotation.set(-Math.PI * 0.28, -0.4, 0.35);
    orbitRing2.renderOrder = 3;
    orbitalGroup.add(orbitRing2);

    const orbitRing3 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.95, 0.016, 16, 100)),
      frostedGlassMat
    );
    orbitRing3.rotation.set(Math.PI * 0.48, 0.1, -0.35);
    orbitRing3.renderOrder = 3;
    orbitalGroup.add(orbitRing3);

    // 3. Instanced Glass Pearl Signal Nodes
    const particleCount = 52;
    const particleGeo = trackGeo(new THREE.IcosahedronGeometry(0.054, 1));
    const particleMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        metalness: 0.05,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        iridescence: 0.85,
        transparent: true,
        opacity: 0.88,
      })
    );
    const signalParticles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    signalParticles.frustumCulled = false;
    orbitalGroup.add(signalParticles);

    // 4. Grounded Floor Grid + Contact Shadow + Frosted Glass Turntable (separated by >= 0.02 on Y)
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

    const glassStageDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.85, 1.95, 0.04, 64)),
      frostedGlassMat
    );
    glassStageDisc.position.y = -1.66;
    glassStageDisc.renderOrder = 2;
    studioGroup.add(glassStageDisc);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let isDisposed = false;
    let explodePos = 0;
    let explodeVel = 0;
    const camTargetPos = new THREE.Vector3(3.2, 1.45, 5.2);

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || 720;
      const h = Math.max(container.clientHeight || 460, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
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
      const springForce = -78 * (explodePos - targetExplode);
      const dampingForce = -13 * explodeVel;
      explodeVel += (springForce + dampingForce) * delta;
      explodePos += explodeVel * delta;
      explodables.forEach((p, idx) => {
        const floatY = Math.abs(explodePos) > 0.05 ? Math.sin(elapsed * 1.1 + idx * 0.7) * 0.025 * explodePos : 0;
        p.obj.position.set(
          p.basePos.x + p.explodeOffset.x * explodePos,
          p.basePos.y + p.explodeOffset.y * explodePos + floatY,
          p.basePos.z + p.explodeOffset.z * explodePos
        );
      });

      glassHighlightLight.position.x = Math.cos(elapsed * 0.45) * 3.2;
      glassHighlightLight.position.z = Math.sin(elapsed * 0.45) * 3.2;
      glassHighlightLight.position.y = 2.0 + Math.sin(elapsed * 0.7) * 0.5;

      pointerState.curX = THREE.MathUtils.damp(pointerState.curX, pointerState.x, 3.8, delta);
      pointerState.curY = THREE.MathUtils.damp(pointerState.curY, pointerState.y, 3.8, delta);

      const speedMult = activeMode === 'stream' ? 1.45 : 1.0;
      cameraRig.position.y = Math.sin(elapsed * 0.95) * 0.1;
      cameraRig.rotation.y = THREE.MathUtils.damp(
        cameraRig.rotation.y,
        Math.sin(elapsed * 0.48) * 0.14 + pointerState.curX * 0.14,
        3.6,
        delta
      );
      cameraRig.rotation.x = THREE.MathUtils.damp(
        cameraRig.rotation.x,
        Math.cos(elapsed * 0.4) * 0.05 - pointerState.curY * 0.08,
        3.6,
        delta
      );

      orbitRing1.rotation.z += delta * 0.28 * speedMult;
      orbitRing1.rotation.x = Math.sin(elapsed * 0.6) * 0.18 + 0.5;
      orbitRing2.rotation.z -= delta * 0.22 * speedMult;
      orbitRing3.rotation.y += delta * 0.18 * speedMult;

      for (let i = 0; i < particleCount; i++) {
        const ringIdx = i % 3;
        const radius = ringIdx === 0 ? 2.15 : ringIdx === 1 ? 2.55 : 2.95;
        const angle = (i / particleCount) * Math.PI * 2 + elapsed * (0.45 + ringIdx * 0.18) * speedMult;
        const tilt = ringIdx === 0 ? 0.65 : ringIdx === 1 ? -0.55 : 0.95;
        const helicalY = Math.sin(elapsed * 2.1 + i * 0.4) * 0.1;

        _vec3.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * Math.sin(tilt) + helicalY,
          Math.sin(angle) * radius * Math.cos(tilt)
        );
        _dummy.position.copy(_vec3);
        const s = 0.7 + 0.4 * Math.sin(elapsed * 3.2 - i * 0.25);
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        signalParticles.setMatrixAt(i, _dummy.matrix);
      }
      signalParticles.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('pointermove', handlePointerMove);
      canvasEl.removeEventListener('pointerleave', handlePointerLeave);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  const modes: { id: BroadcastMode; label: string; icon: React.ReactNode }[] = [
    { id: 'camera', label: 'Régie Multicaméra', icon: <Camera size={14} /> },
    { id: 'stream', label: 'Diffusion Live', icon: <Cast size={14} /> },
    { id: 'studio', label: 'Studio Hybride', icon: <Radio size={14} /> },
  ];

  return (
    <div className="relative w-full h-[390px] sm:h-[450px] lg:h-[510px] rounded-[2rem] overflow-hidden border border-white/25 bg-[radial-gradient(ellipse_at_28%_22%,rgba(148,163,184,0.16)_0%,rgba(15,23,42,0.88)_48%,rgba(6,11,22,0.98)_100%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.36),inset_0_-1px_1px_rgba(255,255,255,0.12),0_25px_70px_-15px_rgba(2,8,23,0.75)]">
      {/* Subtle diagonal glass specular reflection (zero backdrop-blur over WebGL) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.11] via-transparent to-sky-400/[0.06] z-[1]"
      />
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
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing relative z-0" />
      )}

      {/* Glassy Corner spec tag (zero backdrop-blur over WebGL) */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-white/[0.16] to-white/[0.06] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_24px_rgba(2,8,23,0.45)] text-[11px] font-semibold text-sky-200 tabular-nums">
        4K UHD · 60 FPS · NDI / RTMP
      </div>

      {/* Glassy Orbit Drag Hint top-right */}
      <div className="hidden sm:block absolute top-4 right-4 z-10 pointer-events-none px-3 py-1 rounded-xl bg-gradient-to-b from-white/[0.14] to-white/[0.05] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-[10px] font-medium text-slate-200">
        Glisser · Zoomer 360°
      </div>

      {/* Collapsible Glassy Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[95%]">
        <button
          type="button"
          onClick={() => setControlsCollapsed(!controlsCollapsed)}
          className="px-3.5 py-1 rounded-t-xl bg-gradient-to-b from-white/[0.18] to-white/[0.08] border border-b-0 border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.38)] text-[11px] font-semibold text-slate-100 hover:text-white flex items-center gap-1 cursor-pointer"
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
          <div className="p-1.5 rounded-2xl bg-gradient-to-b from-[#132544]/92 to-[#091326]/94 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_16px_40px_rgba(2,8,23,0.65)] flex items-center gap-1 overflow-x-auto max-w-full">
            {modes.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onModeChange(m.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-sky-400/35 to-teal-400/30 border border-sky-300/50 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_14px_rgba(56,189,248,0.28)]'
                      : 'border border-transparent text-slate-200 hover:text-white hover:bg-white/[0.1]'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}

            <div className="w-px h-5 bg-white/20 mx-0.5 shrink-0" />

            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              title="Vue éclatée 3D"
              className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                exploded
                  ? 'bg-teal-400/25 text-teal-200 border border-teal-300/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                  : 'border border-transparent text-slate-200 hover:text-white hover:bg-white/[0.1]'
              }`}
            >
              <Expand size={13} />
              <span className="hidden sm:inline">Éclaté</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              title={autoRotate ? 'Pause rotation' : 'Reprendre rotation'}
              className="p-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/[0.1] transition-colors shrink-0 cursor-pointer"
            >
              {autoRotate ? <Pause size={13} /> : <Play size={13} />}
            </button>

            <button
              type="button"
              onClick={() => resetTriggerRef.current()}
              title="Réinitialiser la caméra"
              className="p-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/[0.1] transition-colors shrink-0 cursor-pointer"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
