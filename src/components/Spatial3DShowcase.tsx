import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Expand,
  Globe,
  Layers,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Satellite,
  Shield,
  Zap,
} from 'lucide-react';
import {
  createAtmosphereShaderMaterial,
  createContactShadowTexture,
  createFloorGridTexture,
  createGlobeTexture,
  createPhasedArrayTexture,
  createRackBladeTexture,
  createSignalBeamShaderMaterial,
  detectSoftwareWebGL,
} from './threeStudioUtils';

export type SpatialSceneVariant = 'home' | 'services' | 'about';
export type SpatialSceneMode = 'primary' | 'secondary' | 'tertiary';

interface Spatial3DShowcaseProps {
  variant: SpatialSceneVariant;
  mode?: SpatialSceneMode;
  onModeChange?: (mode: SpatialSceneMode) => void;
  embeddedFrame?: boolean;
}

const _dummy = new THREE.Object3D();
const _vec3 = new THREE.Vector3();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _skyHex = new THREE.Color(0x93c5fd);
const _tealHex = new THREE.Color(0x99f6e4);
const _emeraldHex = new THREE.Color(0xa7f3d0);
const _indigoHex = new THREE.Color(0xcbd5e1);

const VARIANT_META: Record<
  SpatialSceneVariant,
  {
    specTag: string;
    fallbackTitle: string;
    fallbackDesc: string;
    modes: { id: SpatialSceneMode; label: string; icon: React.ReactNode }[];
  }
> = {
  home: {
    specTag: 'STARLINK · CCTV · INFRASTRUCTURE 3D',
    fallbackTitle: 'Architecture Technologique 3D',
    fallbackDesc: 'Connectivité satellite, sécurité intelligente et systèmes cloud sur mesure.',
    modes: [
      { id: 'primary', label: 'Starlink & Réseau', icon: <Satellite size={14} /> },
      { id: 'secondary', label: 'Sécurité 360°', icon: <Shield size={14} /> },
      { id: 'tertiary', label: 'Cloud & ERP', icon: <Cpu size={14} /> },
    ],
  },
  services: {
    specTag: 'INFRASTRUCTURE · IPBX · SÉCURITÉ 3D',
    fallbackTitle: 'Cœur de Services & Réseaux',
    fallbackDesc: 'Serveurs haute disponibilité, téléphonie IP et intégration logicielle.',
    modes: [
      { id: 'primary', label: 'Vue Globale', icon: <Layers size={14} /> },
      { id: 'secondary', label: 'Cœur Réseau', icon: <Radio size={14} /> },
      { id: 'tertiary', label: 'Performance', icon: <Cpu size={14} /> },
    ],
  },
  about: {
    specTag: 'SALY · MBOUR · CONNEXION MONDIALE',
    fallbackTitle: 'Rayonnement Technologique',
    fallbackDesc: 'Ancrage local sur la Petite Côte et partenariats internationaux.',
    modes: [
      { id: 'primary', label: 'Réseau Global', icon: <Globe size={14} /> },
      { id: 'secondary', label: 'Hub Saly', icon: <Satellite size={14} /> },
      { id: 'tertiary', label: 'Partenaires', icon: <Shield size={14} /> },
    ],
  },
};

export default function Spatial3DShowcase({
  variant,
  mode: controlledMode,
  onModeChange,
  embeddedFrame = false,
}: Spatial3DShowcaseProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [internalMode, setInternalMode] = useState<SpatialSceneMode>('primary');
  const activeMode = controlledMode ?? internalMode;

  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [animSpeed, setAnimSpeed] = useState<0.5 | 1 | 2>(1);
  const [webglFailed, setWebglFailed] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  const modeRef = useRef<SpatialSceneMode>(activeMode);
  const explodedRef = useRef<boolean>(exploded);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const speedRef = useRef<number>(animSpeed);
  const transitionActiveRef = useRef<boolean>(true);
  const resetTriggerRef = useRef<() => void>(() => {});
  const impulseTriggerRef = useRef<() => void>(() => {});

  const handleModeSelect = (next: SpatialSceneMode) => {
    setInternalMode(next);
    onModeChange?.(next);
    transitionActiveRef.current = true;
  };

  useEffect(() => {
    modeRef.current = activeMode;
    transitionActiveRef.current = true;
  }, [activeMode]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    speedRef.current = animSpeed;
  }, [animSpeed]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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
    const height = Math.max(container.clientHeight, 1);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.outline = 'none';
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
    camera.position.set(0.4, 1.35, 6.2);

    const controls = new OrbitControls(camera, canvasEl);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.5;
    controls.maxDistance = 8.8;
    controls.minPolarAngle = 0.32;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 0.15, 0);
    controls.autoRotateSpeed = 0.85;

    const onControlStart = () => {
      transitionActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    resetTriggerRef.current = () => {
      transitionActiveRef.current = true;
    };

    let impulseEnergy = 0;
    impulseTriggerRef.current = () => {
      impulseEnergy = 1.0;
    };

    // Quick-tap on canvas without dragging triggers kinetic shockwave impulse
    let downX = 0;
    let downY = 0;
    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const handlePointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved < 6) {
        impulseEnergy = 1.0;
      }
    };
    canvasEl.addEventListener('pointerdown', handlePointerDown);
    canvasEl.addEventListener('pointerup', handlePointerUp);

    // 3-Point Warm/Cool Studio Rig + Softbox
    const hemiLight = new THREE.HemisphereLight(0xbbe6ff, 0x081122, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1de, 2.4);
    keyLight.position.set(4.8, 6.2, 4.6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcbd5e1, 1.55);
    rimLight.position.set(-5.0, 2.8, -3.6);
    scene.add(rimLight);

    const tealAccent = new THREE.PointLight(0x94a3b8, 1.45, 15, 1.6);
    tealAccent.position.set(2.6, -0.6, 3.0);
    scene.add(tealAccent);

    const glassHighlightLight = new THREE.PointLight(0xf8fafc, 2.0, 16, 1.4);
    glassHighlightLight.position.set(-2.8, 2.4, 3.4);
    scene.add(glassHighlightLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xf1f5f9, 3.8, 5.0, 2.2);
      softbox.position.set(-2.5, 4.2, 3.8);
      softbox.lookAt(0, 0.2, 0);
      scene.add(softbox);
    }

    // Shared High-Contrast PBR Materials (zero neon emissive)
    const obsidianMetalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.72,
        roughness: 0.38,
      })
    );
    const titaniumMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xaab8c8,
        metalness: 0.92,
        roughness: 0.2,
        anisotropy: 0.8,
        clearcoat: 0.35,
      })
    );
    const ceramicWhiteMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.14,
        roughness: 0.44,
      })
    );
    const skyGlowMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.16,
        metalness: 0.52,
        clearcoat: 0.95,
        clearcoatRoughness: 0.06,
      })
    );
    const tealGlowMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x2dd4bf,
        roughness: 0.15,
        metalness: 0.56,
        clearcoat: 0.95,
        clearcoatRoughness: 0.06,
      })
    );
    const emeraldGlowMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x34d399,
        roughness: 0.18,
        metalness: 0.5,
        clearcoat: 0.9,
        clearcoatRoughness: 0.06,
      })
    );
    const glassLensMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        metalness: 0.04,
        roughness: 0.04,
        transmission: isSoftwareGl ? 0 : 0.92,
        transparent: true,
        opacity: isSoftwareGl ? 0.42 : 1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        ior: 1.58,
        thickness: 1.3,
        attenuationColor: new THREE.Color(0x38bdf8),
        attenuationDistance: 2.2,
        iridescence: 0.75,
        iridescenceIOR: 1.33,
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
        thickness: 1.4,
        attenuationColor: new THREE.Color(0x7dd3fc),
        attenuationDistance: 2.5,
        iridescence: 0.9,
        iridescenceIOR: 1.35,
        iridescenceThicknessRange: [140, 420],
        depthWrite: false,
      })
    );
    const tealCrystalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x99f6e4,
        metalness: 0.05,
        roughness: 0.08,
        transmission: isSoftwareGl ? 0 : 0.88,
        transparent: true,
        opacity: isSoftwareGl ? 0.38 : 1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        ior: 1.62,
        thickness: 1.25,
        attenuationColor: new THREE.Color(0x14b8a6),
        attenuationDistance: 2.0,
        iridescence: 0.72,
        iridescenceIOR: 1.32,
        depthWrite: false,
      })
    );

    // Stage Floor Grounding (separated by 0.02 on Y to prevent Z-fighting)
    const shadowTex = trackTex(createContactShadowTexture());
    const shadowPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(6.4, 6.4)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      )
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.98;
    scene.add(shadowPlane);

    const gridTex = trackTex(createFloorGridTexture(maxAnisotropy));
    const gridPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(8.5, 8.5)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: gridTex,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
        })
      )
    );
    gridPlane.rotation.x = -Math.PI / 2;
    gridPlane.position.y = -1.96;
    scene.add(gridPlane);

    // Sweeping perimeter telemetry arc (separated by 0.02 on Y above gridPlane)
    const floorSweepMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
      })
    );
    const floorSweepArc = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(2.1, 2.15, 64, 1, 0, Math.PI * 0.65)),
      floorSweepMat
    );
    floorSweepArc.rotation.x = -Math.PI / 2;
    floorSweepArc.position.y = -1.94;
    scene.add(floorSweepArc);

    // Frosted Glass Stage Turntable Disc (separated by >= 0.02 on Y)
    const glassStageDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.96, 2.06, 0.04, 64)),
      frostedGlassMat
    );
    glassStageDisc.position.y = -1.9;
    glassStageDisc.renderOrder = 2;
    scene.add(glassStageDisc);

    // Hero Root Group
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // Explodable / Animated part handles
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

    const shaderMaterialsToTick: THREE.ShaderMaterial[] = [];
    const travelCurves: THREE.CatmullRomCurve3[] = [];
    const subParts: { group: THREE.Group; spin?: number }[] = [];
    const wavefrontRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = [];
    const serviceBlades: THREE.Group[] = [];
    let homePanelGroup: THREE.Group | null = null;
    let sat1Pod: THREE.Group | null = null;
    let sat1ScanMat: THREE.MeshBasicMaterial | null = null;
    let sat2CoreGroup: THREE.Group | null = null;
    let aboutBeaconRing: THREE.Mesh | null = null;
    let aboutWireShell: THREE.Mesh | null = null;

    if (variant === 'home') {
      const dishAssembly = new THREE.Group();

      // Base ring + precision tripod
      const baseRing = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.88, 1.08, 0.14, 36)),
        obsidianMetalMat
      );
      baseRing.position.y = -1.42;
      baseRing.receiveShadow = true;
      dishAssembly.add(baseRing);

      const collarRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.92, 0.025, 14, 48)),
        tealGlowMat
      );
      collarRing.rotation.x = Math.PI / 2;
      collarRing.position.y = -1.35;
      dishAssembly.add(collarRing);

      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const leg = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.055, 0.072, 1.0, 14)),
          titaniumMat
        );
        leg.position.set(Math.cos(angle) * 0.44, -0.96, Math.sin(angle) * 0.44);
        leg.rotation.z = Math.cos(angle) * 0.42;
        leg.rotation.x = -Math.sin(angle) * 0.42;
        leg.castShadow = true;
        dishAssembly.add(leg);
      }

      const mast = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.115, 0.14, 0.96, 24)),
        obsidianMetalMat
      );
      mast.position.y = -0.36;
      mast.castShadow = true;
      dishAssembly.add(mast);

      // Coaxial cable conduit tube
      const cableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.08, -1.32, 0.14),
        new THREE.Vector3(0.16, -0.65, 0.18),
        new THREE.Vector3(0.1, -0.05, 0.1),
      ]);
      const cableMesh = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(cableCurve, 20, 0.026, 8, false)),
        tealGlowMat
      );
      dishAssembly.add(cableMesh);

      const knuckle = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.22, 24, 24)),
        titaniumMat
      );
      knuckle.position.y = 0.14;
      dishAssembly.add(knuckle);

      // Precision gimbal yoke arms & collar
      const gimbalRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.29, 0.024, 12, 32)),
        obsidianMetalMat
      );
      gimbalRing.position.y = 0.14;
      gimbalRing.rotation.y = Math.PI / 4;
      dishAssembly.add(gimbalRing);

      // Tilted Phased-Array Panel Group
      const panelGroup = new THREE.Group();
      panelGroup.position.set(0, 0.28, 0);
      panelGroup.rotation.x = -0.5;
      panelGroup.rotation.z = 0.1;
      homePanelGroup = panelGroup;

      const dishShape = new THREE.Shape();
      const hw = 1.24;
      const hh = 0.88;
      const r = 0.16;
      dishShape.moveTo(-hw + r, -hh);
      dishShape.lineTo(hw - r, -hh);
      dishShape.quadraticCurveTo(hw, -hh, hw, -hh + r);
      dishShape.lineTo(hw, hh - r);
      dishShape.quadraticCurveTo(hw, hh, hw - r, hh);
      dishShape.lineTo(-hw + r, hh);
      dishShape.quadraticCurveTo(-hw, hh, -hw, hh - r);
      dishShape.lineTo(-hw, -hh + r);
      dishShape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

      const dishPlateGeo = trackGeo(
        new THREE.ExtrudeGeometry(dishShape, {
          depth: 0.075,
          bevelEnabled: true,
          bevelThickness: 0.03,
          bevelSize: 0.03,
          bevelSegments: 3,
        })
      );
      dishPlateGeo.center();

      const arrayTex = trackTex(createPhasedArrayTexture(maxAnisotropy));
      const arrayTopMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: arrayTex,
          metalness: 0.22,
          roughness: 0.36,
        })
      );
      const dishPlate = new THREE.Mesh(dishPlateGeo, ceramicWhiteMat);
      dishPlate.rotation.x = Math.PI / 2;
      dishPlate.castShadow = true;
      panelGroup.add(dishPlate);
      registerExplode(dishPlate, 0, 0.42, 0);

      // High-detail phased-array face overlay (separated cleanly on Y)
      const arrayFace = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(2.26, 1.56)),
        arrayTopMat
      );
      arrayFace.rotation.x = -Math.PI / 2;
      arrayFace.position.y = 0.075;
      panelGroup.add(arrayFace);
      registerExplode(arrayFace, 0, 0.72, 0);

      // Frosted optical glass radome shield hovering above the phased-array face
      const glassShield = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.38, 0.045, 1.66)),
        frostedGlassMat
      );
      glassShield.position.y = 0.145;
      glassShield.renderOrder = 3;
      panelGroup.add(glassShield);
      registerExplode(glassShield, 0, 1.02, 0);

      // Brushed titanium trim rail around the dish bezel
      const trimLeft = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.055, 0.11, 1.52)),
        titaniumMat
      );
      trimLeft.position.set(-1.26, 0, 0);
      const trimRight = trimLeft.clone();
      trimRight.position.set(1.26, 0, 0);
      panelGroup.add(trimLeft, trimRight);
      registerExplode(trimLeft, -0.35, 0.25, 0);
      registerExplode(trimRight, 0.35, 0.25, 0);

      // Rear anodized heatsink + motorized transceiver
      const dishBacking = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.75, 0.1, 1.18)),
        obsidianMetalMat
      );
      dishBacking.position.y = -0.11;
      panelGroup.add(dishBacking);
      registerExplode(dishBacking, 0, -0.35, 0);

      const signalStrip = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.05, 0.04, 0.06)),
        tealGlowMat
      );
      signalStrip.position.set(0, 0.06, 0.82);
      panelGroup.add(signalStrip);

      // Custom GLSL Volumetric RF Signal Cone
      const beamShaderMat = trackMat(createSignalBeamShaderMaterial());
      shaderMaterialsToTick.push(beamShaderMat);
      const signalCone = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(1.25, 2.35, 40, 1, true)),
        beamShaderMat
      );
      signalCone.rotation.x = Math.PI;
      signalCone.position.y = 1.25;
      panelGroup.add(signalCone);
      registerExplode(signalCone, 0, 0.95, 0);

      // Rising RF Wavefront Telemetry Rings (clean glass mist without additive neon)
      for (let w = 0; w < 3; w++) {
        const wfMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: w % 2 === 0 ? 0xbae6fd : 0xcbd5e1,
            transparent: true,
            opacity: 0.24,
            depthWrite: false,
            blending: THREE.NormalBlending,
          })
        );
        const wfMesh = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(0.45, 0.014, 10, 48)),
          wfMat
        );
        wfMesh.rotation.x = Math.PI / 2;
        wfMesh.position.y = 0.25;
        panelGroup.add(wfMesh);
        wavefrontRings.push({ mesh: wfMesh, mat: wfMat, phase: w / 3 });
      }

      dishAssembly.add(panelGroup);
      heroGroup.add(dishAssembly);

      // Satellite 1: AI Security Optical Dome Pod + Active Radar Scan Cone
      const sat1 = new THREE.Group();
      const sat1SpinGroup = new THREE.Group();
      const sat1Body = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.2, 0.24, 0.34, 28)),
        obsidianMetalMat
      );
      sat1Body.rotation.z = Math.PI / 2;
      const sat1Lens = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.18, 24, 24)),
        glassLensMat
      );
      sat1Lens.position.x = 0.16;
      const sat1Core = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.08, 16, 16)),
        skyGlowMat
      );
      sat1Core.position.x = 0.14;
      const sat1Ring = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.21, 0.022, 12, 32)),
        skyGlowMat
      );
      sat1Ring.rotation.y = Math.PI / 2;
      sat1Ring.position.x = 0.14;

      const scanMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xbae6fd,
          transparent: true,
          opacity: 0.08,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.NormalBlending,
        })
      );
      sat1ScanMat = scanMat;
      const scanCone = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.36, 0.95, 24, 1, true)),
        scanMat
      );
      scanCone.rotation.z = Math.PI / 2;
      scanCone.position.x = 0.65;

      sat1SpinGroup.add(sat1Body, sat1Lens, sat1Core, sat1Ring, scanCone);
      sat1.add(sat1SpinGroup);
      sat1.position.set(-2.15, 0.85, 0.6);
      heroGroup.add(sat1);
      sat1Pod = sat1;
      subParts.push({ group: sat1SpinGroup, spin: 0.65 });
      registerExplode(sat1, -0.65, 0.35, 0.25);

      // Satellite 2: Cloud & ERP Compute Core + Refractive Crystal Shell + Gyro Halo
      const sat2 = new THREE.Group();
      const sat2SpinGroup = new THREE.Group();
      const sat2Core = new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(0.24, 0)),
        tealGlowMat
      );
      const sat2Crystal = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(0.39, 0)),
        tealCrystalMat
      );
      sat2Crystal.renderOrder = 3;
      const sat2Shell = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(0.45, 0)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x7dd3fc,
            wireframe: true,
            roughness: 0.2,
            metalness: 0.8,
          })
        )
      );
      const sat2Halo = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.56, 0.022, 12, 48)),
        frostedGlassMat
      );
      sat2Halo.rotation.x = Math.PI / 3;
      sat2Halo.renderOrder = 3;
      sat2SpinGroup.add(sat2Core, sat2Crystal, sat2Shell, sat2Halo);
      sat2.add(sat2SpinGroup);
      sat2.position.set(2.1, 0.92, -0.45);
      heroGroup.add(sat2);
      sat2CoreGroup = sat2;
      subParts.push({ group: sat2SpinGroup, spin: -0.85 });
      registerExplode(sat2, 0.65, 0.4, -0.25);

      // Curved data bridge arcs connecting Dish <-> Satellites
      const bridge1 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.45, 0),
        new THREE.Vector3(-1.1, 1.4, 0.35),
        new THREE.Vector3(-2.15, 0.85, 0.6),
      ]);
      const bridge2 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.45, 0),
        new THREE.Vector3(1.1, 1.45, -0.25),
        new THREE.Vector3(2.1, 0.92, -0.45),
      ]);
      travelCurves.push(bridge1, bridge2);
      [bridge1, bridge2].forEach((c, idx) => {
        const arc = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(c, 32, 0.014, 8, false)),
          idx === 0 ? skyGlowMat : tealGlowMat
        );
        heroGroup.add(arc);
      });
    } else if (variant === 'services') {
      // Precision Enterprise Rack & IPBX Compute Core (12+ parts)
      const rackGroup = new THREE.Group();

      const chassis = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.78, 2.32, 1.32)),
        obsidianMetalMat
      );
      chassis.castShadow = true;
      rackGroup.add(chassis);

      // Pedestal plinth
      const plinth = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.1, 0.16, 1.65)),
        titaniumMat
      );
      plinth.position.y = -1.24;
      plinth.receiveShadow = true;
      rackGroup.add(plinth);

      // 4 Brushed titanium rails (spread outward on Explode)
      for (const sx of [-0.9, 0.9]) {
        for (const sz of [-0.66, 0.66]) {
          const rail = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 2.42, 16)),
            titaniumMat
          );
          rail.position.set(sx, 0, sz);
          rackGroup.add(rail);
          registerExplode(rail, sx * 0.32, 0, sz * 0.25);
        }
      }

      // 5 Textured Server Blades with LED strips (slide forward staggered on Explode)
      const bladeTex = trackTex(createRackBladeTexture(maxAnisotropy));
      const bladeFaceMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: bladeTex,
          roughness: 0.35,
          metalness: 0.4,
        })
      );

      for (let i = 0; i < 5; i++) {
        const y = -0.82 + i * 0.41;
        const bladeGroup = new THREE.Group();
        bladeGroup.position.y = y;

        const bladeBody = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.56, 0.25, 1.38)),
          ceramicWhiteMat
        );
        bladeGroup.add(bladeBody);

        const frontDisplay = new THREE.Mesh(
          trackGeo(new THREE.PlaneGeometry(1.48, 0.21)),
          bladeFaceMat
        );
        frontDisplay.position.set(0, 0, 0.695);
        bladeGroup.add(frontDisplay);

        const led = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.42, 0.032, 0.03)),
          i % 3 === 0 ? tealGlowMat : i % 2 === 0 ? skyGlowMat : emeraldGlowMat
        );
        led.position.set(0.45, 0.06, 0.7);
        bladeGroup.add(led);

        rackGroup.add(bladeGroup);
        serviceBlades.push(bladeGroup);
        registerExplode(bladeGroup, 0, (i - 2) * 0.08, 0.45 + i * 0.14);
      }

      // Frosted Glass Rack Enclosure Door (slides forward on Explode)
      const glassRackDoor = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.74, 2.18, 0.04)),
        frostedGlassMat
      );
      glassRackDoor.position.set(0, 0, 0.78);
      glassRackDoor.renderOrder = 3;
      rackGroup.add(glassRackDoor);
      registerExplode(glassRackDoor, 0, 0, 0.85);

      // Rear Fiber Optic Patch Cables (separate backward on Explode)
      const fiberGroup = new THREE.Group();
      for (let f = -1; f <= 1; f++) {
        const fCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(f * 0.35, -0.75, -0.68),
          new THREE.Vector3(f * 0.45, 0, -1.05),
          new THREE.Vector3(f * 0.3, 0.85, -0.68),
        ]);
        const fMesh = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(fCurve, 24, 0.022, 8, false)),
          f === 0 ? tealGlowMat : skyGlowMat
        );
        fiberGroup.add(fMesh);
      }
      rackGroup.add(fiberGroup);
      registerExplode(fiberGroup, 0, 0, -0.65);

      // Top AI Optical Security Dome + Internal Sensor Core
      const domeGroup = new THREE.Group();
      domeGroup.position.y = 1.24;

      const domeBase = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.58, 0.68, 0.18, 32)),
        titaniumMat
      );
      const sensorCore = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.22, 20, 20)),
        obsidianMetalMat
      );
      sensorCore.position.y = 0.14;
      const sensorEye = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 0.14, 16)),
        tealGlowMat
      );
      sensorEye.rotation.x = Math.PI / 2;
      sensorEye.position.set(0, 0.14, 0.16);

      const domeGlass = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.48, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.54)),
        glassLensMat
      );
      domeGlass.position.y = 0.06;
      domeGlass.renderOrder = 4;

      domeGroup.add(domeBase, sensorCore, sensorEye, domeGlass);
      rackGroup.add(domeGroup);
      registerExplode(domeGroup, 0, 0.65, 0);
      registerExplode(domeGlass, 0, 0.45, 0);

      heroGroup.add(rackGroup);
      subParts.push({ group: rackGroup, spin: 0.16 });
    } else {
      // 'about': Connected Obsidian Globe + Atmospheric Shader + Traveling Fiber Pulses + Relay Satellites
      const globeGroup = new THREE.Group();

      const globeTex = trackTex(createGlobeTexture(maxAnisotropy));
      const sphere = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(1.26, 64, 48)),
        trackMat(
          new THREE.MeshStandardMaterial({
            map: globeTex,
            metalness: 0.42,
            roughness: 0.34,
          })
        )
      );
      sphere.castShadow = true;
      globeGroup.add(sphere);

      // Fresnel atmospheric rim glow shell
      const atmoMat = trackMat(createAtmosphereShaderMaterial());
      const atmoShell = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(1.36, 48, 36)),
        atmoMat
      );
      globeGroup.add(atmoShell);
      registerExplode(atmoShell, 0, 0, 0);

      const wireShell = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(1.46, 2)),
        frostedGlassMat
      );
      wireShell.renderOrder = 3;
      aboutWireShell = wireShell;
      globeGroup.add(wireShell);

      // Senegal / Petite Côte beacon + concentric ping ring
      const beaconPos = new THREE.Vector3(-0.32, 0.42, 1.18);
      const beacon = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.085, 20, 20)),
        tealGlowMat
      );
      beacon.position.copy(beaconPos);
      globeGroup.add(beacon);

      const beaconRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.16, 0.015, 12, 32)),
        tealGlowMat
      );
      beaconRing.position.copy(beaconPos);
      beaconRing.lookAt(beaconPos.clone().multiplyScalar(2));
      aboutBeaconRing = beaconRing;
      globeGroup.add(beaconRing);

      // 3 Fiber / Satellite Network Arcs radiating from Saly
      const arcCurves = [
        new THREE.CatmullRomCurve3([
          beaconPos.clone(),
          new THREE.Vector3(0.45, 1.48, 0.92),
          new THREE.Vector3(1.15, 0.65, 0.42),
        ]),
        new THREE.CatmullRomCurve3([
          beaconPos.clone(),
          new THREE.Vector3(-1.35, 0.88, 0.65),
          new THREE.Vector3(-1.05, -0.35, 0.85),
        ]),
        new THREE.CatmullRomCurve3([
          beaconPos.clone(),
          new THREE.Vector3(0.15, -0.88, 1.58),
          new THREE.Vector3(0.95, -0.75, 0.55),
        ]),
      ];
      travelCurves.push(...arcCurves);

      arcCurves.forEach((curve, idx) => {
        const arc = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(curve, 36, 0.02, 8, false)),
          idx === 0 ? tealGlowMat : skyGlowMat
        );
        globeGroup.add(arc);
      });

      // Relay Satellite with Solar Wings
      const createRelaySat = (pos: [number, number, number], ex: number, ey: number, ez: number) => {
        const sat = new THREE.Group();
        const body = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.28)),
          titaniumMat
        );
        const wingL = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.48, 0.02, 0.18)),
          skyGlowMat
        );
        wingL.position.x = -0.38;
        const wingR = wingL.clone();
        wingR.position.x = 0.38;
        sat.add(body, wingL, wingR);
        sat.position.set(...pos);
        globeGroup.add(sat);
        registerExplode(sat, ex, ey, ez);
        return sat;
      };

      createRelaySat([1.85, 1.15, 0.45], 0.55, 0.4, 0.2);
      createRelaySat([-1.9, -0.85, 0.7], -0.55, -0.3, 0.25);

      heroGroup.add(globeGroup);
      subParts.push({ group: globeGroup, spin: 0.2 });
    }

    // Shared Multi-Tier Orbital Gyroscope Rings
    const ringsGroup = new THREE.Group();
    scene.add(ringsGroup);

    const ringConfigs = [
      { radius: 2.38, tube: 0.028, rx: 0.72, rz: 0.28, mat: frostedGlassMat },
      { radius: 2.78, tube: 0.024, rx: -0.58, rz: -0.42, mat: tealCrystalMat },
      { radius: 3.18, tube: 0.018, rx: 1.05, rz: 0.55, mat: glassLensMat },
    ];

    const ringMeshes = ringConfigs.map((cfg) => {
      const m = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(cfg.radius, cfg.tube, 20, 104)),
        cfg.mat
      );
      m.rotation.set(cfg.rx, 0, cfg.rz);
      m.renderOrder = 3;
      ringsGroup.add(m);
      return m;
    });

    // Instanced Translucent Glass Pearl Signal Nodes (60 orbiting nodes)
    const particleCount = 60;
    const particlesMesh = new THREE.InstancedMesh(
      trackGeo(new THREE.IcosahedronGeometry(0.056, 1)),
      trackMat(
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
      ),
      particleCount
    );
    particlesMesh.frustumCulled = false;
    scene.add(particlesMesh);

    // Instanced Deep-Space Constellation Starfield (120 nodes)
    const starCount = 120;
    const starFieldMesh = new THREE.InstancedMesh(
      trackGeo(new THREE.OctahedronGeometry(0.032, 0)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.72,
        })
      ),
      starCount
    );
    for (let s = 0; s < starCount; s++) {
      const phi = Math.acos(1 - (2 * (s + 0.5)) / starCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * s;
      const dist = 10.5 + (s % 7) * 0.95;
      _dummy.position.set(
        dist * Math.sin(phi) * Math.cos(theta),
        dist * Math.cos(phi) * 0.72,
        dist * Math.sin(phi) * Math.sin(theta)
      );
      _dummy.scale.setScalar(0.55 + ((s * 17) % 10) * 0.08);
      _dummy.updateMatrix();
      starFieldMesh.setMatrixAt(s, _dummy.matrix);
      _colorA.setHex(s % 3 === 0 ? 0x5eead4 : s % 2 === 0 ? 0x38bdf8 : 0xe0f2fe);
      starFieldMesh.setColorAt(s, _colorA);
    }
    starFieldMesh.instanceMatrix.needsUpdate = true;
    if (starFieldMesh.instanceColor) starFieldMesh.instanceColor.needsUpdate = true;
    starFieldMesh.computeBoundingSphere();
    starFieldMesh.frustumCulled = false;
    scene.add(starFieldMesh);

    // Instanced Arc Data Packets (traveling along CatmullRom curves when present)
    const packetCount = travelCurves.length * 4;
    let packetMesh: THREE.InstancedMesh | null = null;
    if (packetCount > 0) {
      packetMesh = new THREE.InstancedMesh(
        trackGeo(new THREE.SphereGeometry(0.052, 12, 12)),
        tealGlowMat,
        packetCount
      );
      packetMesh.frustumCulled = false;
      heroGroup.add(packetMesh);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastW = width;
    let lastH = height;
    let resizeRaf = 0;

    const applyResize = () => {
      resizeRaf = 0;
      if (!container || isDisposed) return;
      const w = container.clientWidth || 720;
      const h = Math.max(container.clientHeight, 1);
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const onResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(applyResize);
    };

    window.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);

    // Software WebGL pacing helper
    let frameId = 0;
    let isDisposed = false;
    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl && gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (gl) gl.flush();
      if (!sync) {
        frameId = window.setTimeout(() => {
          if (!isDisposed) cb();
        }, 80);
        return;
      }
      const poll = () => {
        if (isDisposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const clock = new THREE.Clock();
    let explodePos = 0;
    let explodeVel = 0;
    let simTime = 0;

    function tick() {
      if (isDisposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const activeSpeed = speedRef.current;
      const currentMode = modeRef.current;

      // Decay liquid-glass ripple impulse smoothly and advance accumulated clock
      impulseEnergy = THREE.MathUtils.damp(impulseEnergy, 0, 2.0, dt);
      const effectiveSpeed = activeSpeed * (1 + impulseEnergy * 1.15);
      simTime += dt * effectiveSpeed;

      // Orbit specular highlight light gently around curved glass bevels
      glassHighlightLight.position.x = Math.cos(simTime * 0.45) * 3.4;
      glassHighlightLight.position.z = Math.sin(simTime * 0.45) * 3.4;
      glassHighlightLight.position.y = 2.2 + Math.sin(simTime * 0.7) * 0.55;
      glassHighlightLight.intensity = 2.0 + impulseEnergy * 1.1;

      controls.autoRotate = autoRotateRef.current && !isSoftwareGl;
      controls.autoRotateSpeed = 0.72 * activeSpeed;

      // Mode-driven dual camera + focal target smooth transition
      if (transitionActiveRef.current) {
        const targetCamX =
          currentMode === 'primary' ? 0.55 : currentMode === 'secondary' ? -2.25 : 2.35;
        const targetCamY =
          currentMode === 'primary' ? 1.35 : currentMode === 'secondary' ? 1.65 : 1.05;
        const targetCamZ =
          currentMode === 'primary' ? 6.2 : currentMode === 'secondary' ? 5.55 : 5.75;

        const targetLookX =
          variant === 'home'
            ? currentMode === 'secondary'
              ? -0.75
              : currentMode === 'tertiary'
                ? 0.75
                : 0
            : 0;
        const targetLookY =
          variant === 'home' ? (currentMode === 'primary' ? 0.15 : 0.48) : 0.15;
        const targetLookZ =
          variant === 'home'
            ? currentMode === 'secondary'
              ? 0.2
              : currentMode === 'tertiary'
                ? -0.15
                : 0
            : 0;

        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.6, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, targetLookX, 4.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, targetLookY, 4.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, targetLookZ, 4.0, dt);

        if (
          Math.abs(camera.position.x - targetCamX) < 0.03 &&
          Math.abs(camera.position.y - targetCamY) < 0.03 &&
          Math.abs(camera.position.z - targetCamZ) < 0.03 &&
          Math.abs(controls.target.x - targetLookX) < 0.02
        ) {
          transitionActiveRef.current = false;
        }
      }

      controls.update();

      // Update custom GLSL beam uniforms
      shaderMaterialsToTick.forEach((mat) => {
        if (mat.uniforms.uTime) {
          mat.uniforms.uTime.value = simTime;
        }
      });

      // Serene fluid liquid-glass spring physics for Exploded View
      const targetExplode = explodedRef.current ? 1 : 0;
      const springForce = -78 * (explodePos - targetExplode);
      const dampingForce = -13 * explodeVel;
      explodeVel += (springForce + dampingForce) * dt;
      explodePos += explodeVel * dt;

      explodables.forEach((p, idx) => {
        const floatY = Math.abs(explodePos) > 0.05 ? Math.sin(simTime * 1.1 + idx * 0.7) * 0.025 * explodePos : 0;
        p.obj.position.set(
          p.basePos.x + p.explodeOffset.x * explodePos,
          p.basePos.y + p.explodeOffset.y * explodePos + floatY,
          p.basePos.z + p.explodeOffset.z * explodePos
        );
      });

      // Pointer parallax damping
      pointerState.curX = THREE.MathUtils.damp(pointerState.curX, pointerState.x, 3.8, dt);
      pointerState.curY = THREE.MathUtils.damp(pointerState.curY, pointerState.y, 3.8, dt);

      // Mode-reactive studio light tinting (zero GC)
      _colorA.copy(
        currentMode === 'primary'
          ? _tealHex
          : currentMode === 'secondary'
            ? _emeraldHex
            : _indigoHex
      );
      _colorB.copy(
        currentMode === 'primary'
          ? _skyHex
          : currentMode === 'secondary'
            ? _tealHex
            : _skyHex
      );
      tealAccent.color.lerp(_colorA, 1 - Math.exp(-3.5 * dt));
      tealAccent.intensity = THREE.MathUtils.damp(
        tealAccent.intensity,
        1.45 + impulseEnergy * 0.9,
        5.0,
        dt
      );
      rimLight.color.lerp(_colorB, 1 - Math.exp(-3.5 * dt));
      floorSweepMat.color.lerp(_colorB, 1 - Math.exp(-3.5 * dt));

      // Serene weightless liquid-glass buoyancy + pointer tilt
      heroGroup.position.y = Math.sin(simTime * 0.9) * 0.105 + impulseEnergy * 0.06;
      heroGroup.rotation.y = THREE.MathUtils.damp(
        heroGroup.rotation.y,
        pointerState.curX * 0.16,
        3.5,
        dt
      );
      heroGroup.rotation.x = THREE.MathUtils.damp(
        heroGroup.rotation.x,
        -pointerState.curY * 0.09,
        3.5,
        dt
      );
      heroGroup.rotation.z = Math.sin(simTime * 0.48) * 0.04;

      // Dish satellite-tracking sweep (flattens smoothly during exploded inspection)
      if (homePanelGroup) {
        const sweepWeight = Math.max(0, 1 - Math.abs(explodePos));
        const targetRx = -0.46 + Math.sin(simTime * 0.58) * 0.13 * sweepWeight;
        const targetRy = Math.sin(simTime * 0.34) * 0.22 * sweepWeight;
        const targetRz = 0.08 + Math.cos(simTime * 0.45) * 0.11 * sweepWeight;
        homePanelGroup.rotation.x = THREE.MathUtils.damp(homePanelGroup.rotation.x, targetRx, 5.0, dt);
        homePanelGroup.rotation.y = THREE.MathUtils.damp(homePanelGroup.rotation.y, targetRy, 5.0, dt);
        homePanelGroup.rotation.z = THREE.MathUtils.damp(homePanelGroup.rotation.z, targetRz, 5.0, dt);
      }

      // Rising RF wavefront telemetry rings
      wavefrontRings.forEach((wf) => {
        const progress = ((simTime * 0.45 + wf.phase) % 1 + 1) % 1;
        wf.mesh.position.y = 0.2 + progress * 2.15;
        const s = (0.65 + progress * 1.95) * (1 + impulseEnergy * 0.18);
        wf.mesh.scale.setScalar(s);
        wf.mat.opacity =
          Math.sin(progress * Math.PI) *
          (currentMode === 'primary' ? 0.28 : 0.16) *
          (1 + impulseEnergy * 0.3);
      });

      // Security Pod pan/tilt patrol + Cloud Core choreographed oscillation
      if (sat1Pod) {
        const targetS1 = (currentMode === 'secondary' ? 1.2 : 1.0) + impulseEnergy * 0.1;
        const curS1 = THREE.MathUtils.damp(sat1Pod.scale.x, targetS1, 5.5, dt);
        sat1Pod.scale.setScalar(curS1);
        sat1Pod.position.y += Math.sin(simTime * 2.1) * 0.075;
        sat1Pod.rotation.y = Math.sin(simTime * 0.85) * 0.52;
        sat1Pod.rotation.z = Math.cos(simTime * 0.62) * 0.14;
      }
      if (sat1ScanMat) {
        const targetOp = currentMode === 'secondary' ? 0.16 : 0.05 + impulseEnergy * 0.1;
        sat1ScanMat.opacity = THREE.MathUtils.damp(sat1ScanMat.opacity, targetOp, 5.0, dt);
      }
      if (sat2CoreGroup) {
        const targetS2 = (currentMode === 'tertiary' ? 1.2 : 1.0) + impulseEnergy * 0.1;
        const curS2 = THREE.MathUtils.damp(sat2CoreGroup.scale.x, targetS2, 5.5, dt);
        sat2CoreGroup.scale.setScalar(curS2);
        sat2CoreGroup.position.y += Math.sin(simTime * 2.1 + 1.4) * 0.075;
        sat2CoreGroup.rotation.x = Math.sin(simTime * 0.72) * 0.26;
        sat2CoreGroup.rotation.z = Math.cos(simTime * 0.55) * 0.22;
      }

      // Services Rack cascading blade wave (when assembled)
      if (serviceBlades.length > 0 && Math.abs(explodePos) < 0.08) {
        serviceBlades.forEach((blade, idx) => {
          blade.position.z = Math.sin(simTime * 2.2 - idx * 0.7) * 0.045;
        });
      }

      // About Globe beacon ripple & wireframe counter-rotation
      if (aboutBeaconRing) {
        const pulse = (simTime * 0.75) % 1;
        aboutBeaconRing.scale.setScalar(0.7 + pulse * 1.45);
      }
      if (aboutWireShell) {
        aboutWireShell.rotation.y -= dt * 0.32 * effectiveSpeed;
        aboutWireShell.rotation.x = Math.sin(simTime * 0.35) * 0.12;
      }

      subParts.forEach((p) => {
        if (p.spin) {
          const boost =
            (currentMode === 'secondary' && p.spin > 0) ||
            (currentMode === 'tertiary' && p.spin < 0)
              ? 1.9
              : 1.0;
          p.group.rotation.y += p.spin * boost * dt * effectiveSpeed;
        }
      });

      const speedMult = currentMode === 'secondary' ? 1.4 : currentMode === 'tertiary' ? 1.75 : 1.0;
      floorSweepArc.rotation.z -= dt * 0.65 * speedMult * effectiveSpeed;
      starFieldMesh.rotation.y += dt * 0.022 * effectiveSpeed;
      ringMeshes.forEach((ring, idx) => {
        const cfg = ringConfigs[idx];
        ring.rotation.x = cfg.rx + Math.sin(simTime * 0.65 + idx * 1.15) * 0.18;
        ring.rotation.z +=
          dt * (0.24 + idx * 0.11) * speedMult * effectiveSpeed * (idx % 2 === 0 ? 1 : -1);
        ring.rotation.y += dt * 0.16 * speedMult * effectiveSpeed;
        ring.scale.setScalar(1 + impulseEnergy * (0.07 + idx * 0.02));
      });

      // Update orbital particles with helical wave modulation
      for (let i = 0; i < particleCount; i++) {
        const ringIdx = i % 3;
        const radius = (ringIdx === 0 ? 2.38 : ringIdx === 1 ? 2.78 : 3.18) * (1 + impulseEnergy * 0.09);
        const angle =
          (i / particleCount) * Math.PI * 2 + simTime * (0.42 + ringIdx * 0.16) * speedMult;
        const tilt = ringIdx === 0 ? 0.72 : ringIdx === 1 ? -0.58 : 1.05;
        const helicalY = Math.sin(simTime * 2.2 + i * 0.45) * 0.12;

        _vec3.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * Math.sin(tilt) + helicalY,
          Math.sin(angle) * radius * Math.cos(tilt)
        );
        _dummy.position.copy(_vec3);
        _dummy.scale.setScalar(
          (0.65 + 0.35 * Math.sin(simTime * 3.2 - i * 0.28)) * (1 + impulseEnergy * 0.35)
        );
        _dummy.updateMatrix();
        particlesMesh.setMatrixAt(i, _dummy.matrix);
      }
      particlesMesh.instanceMatrix.needsUpdate = true;

      // Update arc travel packets
      if (packetMesh && travelCurves.length > 0) {
        const packetRate = currentMode === 'tertiary' ? 0.72 : 0.45;
        for (let i = 0; i < packetCount; i++) {
          const curve = travelCurves[i % travelCurves.length];
          const t = ((simTime * packetRate + (i / packetCount) * 1.7) % 1 + 1) % 1;
          curve.getPointAt(t, _vec3);
          _dummy.position.copy(_vec3);
          const edgeScale = Math.sin(t * Math.PI);
          _dummy.scale.setScalar((0.45 + edgeScale * 0.75) * (1 + impulseEnergy * 0.4));
          _dummy.updateMatrix();
          packetMesh.setMatrixAt(i, _dummy.matrix);
        }
        packetMesh.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRaf);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      canvasEl.removeEventListener('pointerdown', handlePointerDown);
      canvasEl.removeEventListener('pointerup', handlePointerUp);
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
  }, [variant]);

  const meta = VARIANT_META[variant];

  return (
    <div
      className={
        embeddedFrame
          ? 'relative w-full h-full min-h-[430px] sm:min-h-[490px] overflow-hidden'
          : 'relative w-full h-[390px] sm:h-[450px] lg:h-[510px] rounded-[2rem] overflow-hidden border border-white/25 bg-[radial-gradient(ellipse_at_28%_22%,rgba(148,163,184,0.16)_0%,rgba(15,23,42,0.88)_48%,rgba(6,11,22,0.98)_100%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.36),inset_0_-1px_1px_rgba(255,255,255,0.12),0_25px_70px_-15px_rgba(2,8,23,0.75)]'
      }
    >
      {/* Subtle diagonal glass specular reflection (zero backdrop-blur over WebGL) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.11] via-transparent to-sky-400/[0.06] z-[1]"
      />
      {webglFailed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0b1326] via-[#091529] to-[#0a1d2e]">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 mb-4">
            <Globe size={30} />
          </div>
          <p className="text-white font-bold text-lg">{meta.fallbackTitle}</p>
          <p className="text-slate-400 text-sm max-w-sm mt-1">{meta.fallbackDesc}</p>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing relative z-0" />
      )}

      {/* Glassy Corner spec label (zero backdrop-blur over WebGL) */}
      <div
        className={`absolute top-4 left-4 z-10 pointer-events-none px-3.5 py-1.5 bg-gradient-to-b from-white/[0.16] to-white/[0.06] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_24px_rgba(2,8,23,0.45)] text-[11px] font-semibold text-sky-100 tabular-nums ${
          embeddedFrame ? 'rounded-full' : 'rounded-xl'
        }`}
      >
        {meta.specTag}
      </div>

      {/* Glassy Orbit Drag Hint top-right */}
      <div
        className={`hidden sm:block absolute top-4 right-4 z-10 pointer-events-none px-3.5 py-1.5 bg-gradient-to-b from-white/[0.14] to-white/[0.05] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-[11px] font-medium text-slate-100 ${
          embeddedFrame ? 'rounded-full' : 'rounded-xl'
        }`}
      >
        Glisser · Zoomer 360°
      </div>

      {/* Collapsible Glassy Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[95%]">
        <button
          type="button"
          onClick={() => setControlsCollapsed(!controlsCollapsed)}
          className={`px-3.5 py-1 bg-gradient-to-b from-white/[0.18] to-white/[0.08] border border-b-0 border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.38)] text-[11px] font-semibold text-slate-100 hover:text-white flex items-center gap-1 cursor-pointer ${
            embeddedFrame ? 'rounded-t-full' : 'rounded-t-xl'
          }`}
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
          <div
            className={`p-1.5 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_16px_40px_rgba(2,8,23,0.65)] flex items-center gap-1 overflow-x-auto max-w-full ${
              embeddedFrame
                ? 'rounded-full bg-gradient-to-b from-[#1a2234]/90 to-[#0b111e]/94'
                : 'rounded-2xl bg-gradient-to-b from-[#132544]/92 to-[#091326]/94'
            }`}
          >
            {meta.modes.map((m) => {
              const isSelected = activeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeSelect(m.id)}
                  className={`px-3 py-2 text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    embeddedFrame ? 'rounded-full' : 'rounded-xl'
                  } ${
                    isSelected
                      ? embeddedFrame
                        ? 'bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd] border border-white text-slate-950 shadow-[0_6px_18px_rgba(255,248,238,0.28),inset_0_1px_0_rgba(255,255,255,1)]'
                        : 'bg-gradient-to-r from-sky-400/35 to-teal-400/30 border border-sky-300/50 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_14px_rgba(56,189,248,0.28)]'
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
              className={`px-2.5 py-2 text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                embeddedFrame ? 'rounded-full' : 'rounded-xl'
              } ${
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
              onClick={() => impulseTriggerRef.current()}
              title="Impulsion liquide 3D"
              className={`px-2.5 py-2 text-xs font-semibold text-sky-200 hover:text-white hover:bg-sky-400/20 border border-transparent hover:border-sky-300/30 flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                embeddedFrame ? 'rounded-full' : 'rounded-xl'
              }`}
            >
              <Zap size={13} />
              <span className="hidden md:inline">Pulse</span>
            </button>

            <button
              type="button"
              onClick={() => setAnimSpeed((s) => (s === 1 ? 2 : s === 2 ? 0.5 : 1))}
              title="Vitesse d'animation 3D"
              className={`px-2.5 py-2 text-xs font-semibold tabular-nums text-slate-200 hover:text-white hover:bg-white/[0.1] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                embeddedFrame ? 'rounded-full' : 'rounded-xl'
              }`}
            >
              {animSpeed}×
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              title={autoRotate ? 'Pause rotation' : 'Reprendre rotation'}
              className={`p-2 text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/[0.1] transition-colors shrink-0 cursor-pointer ${
                embeddedFrame ? 'rounded-full' : 'rounded-xl'
              }`}
            >
              {autoRotate ? <Pause size={13} /> : <Play size={13} />}
            </button>

            <button
              type="button"
              onClick={() => resetTriggerRef.current()}
              title="Réinitialiser la caméra"
              className={`p-2 text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/[0.1] transition-colors shrink-0 cursor-pointer ${
                embeddedFrame ? 'rounded-full' : 'rounded-xl'
              }`}
            >
              <RotateCcw size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
