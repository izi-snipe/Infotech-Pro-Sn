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
}

const _dummy = new THREE.Object3D();
const _vec3 = new THREE.Vector3();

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
}: Spatial3DShowcaseProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [internalMode, setInternalMode] = useState<SpatialSceneMode>('primary');
  const activeMode = controlledMode ?? internalMode;

  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  const modeRef = useRef<SpatialSceneMode>(activeMode);
  const explodedRef = useRef<boolean>(exploded);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const transitionActiveRef = useRef<boolean>(true);
  const resetTriggerRef = useRef<() => void>(() => {});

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

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.1);
    rimLight.position.set(-5.0, 2.8, -3.6);
    scene.add(rimLight);

    const tealAccent = new THREE.PointLight(0x14b8a6, 2.6, 15, 1.6);
    tealAccent.position.set(2.6, -0.6, 3.0);
    scene.add(tealAccent);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xe0f2fe, 3.6, 4.5, 1.8);
      softbox.position.set(-2.5, 4.0, 3.5);
      softbox.lookAt(0, 0.2, 0);
      scene.add(softbox);
    }

    // Post-processing pipeline (GPU only; Software WebGL renders directly)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.36, 0.55, 0.82);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }

    // Shared High-Contrast PBR Materials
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
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.75,
        roughness: 0.25,
        metalness: 0.1,
      })
    );
    const tealGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2dd4bf,
        emissive: 0x14b8a6,
        emissiveIntensity: 1.85,
        roughness: 0.2,
        metalness: 0.1,
      })
    );
    const emeraldGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.65,
        roughness: 0.25,
        metalness: 0.1,
      })
    );
    const glassLensMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        metalness: 0.05,
        roughness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.88,
        transparent: true,
        opacity: isSoftwareGl ? 0.42 : 1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        ior: 1.62,
        thickness: 1.2,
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

      // Tilted Phased-Array Panel Group
      const panelGroup = new THREE.Group();
      panelGroup.position.set(0, 0.28, 0);
      panelGroup.rotation.x = -0.5;
      panelGroup.rotation.z = 0.1;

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

      dishAssembly.add(panelGroup);
      heroGroup.add(dishAssembly);

      // Satellite 1: AI Security Optical Dome Pod
      const sat1 = new THREE.Group();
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
      sat1.add(sat1Body, sat1Lens, sat1Core, sat1Ring);
      sat1.position.set(-2.15, 0.85, 0.6);
      heroGroup.add(sat1);
      subParts.push({ group: sat1, spin: 0.65 });
      registerExplode(sat1, -0.65, 0.35, 0.25);

      // Satellite 2: Cloud & ERP Compute Core
      const sat2 = new THREE.Group();
      const sat2Core = new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(0.26, 0)),
        tealGlowMat
      );
      const sat2Shell = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(0.4, 0)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            wireframe: true,
            roughness: 0.25,
            metalness: 0.75,
          })
        )
      );
      sat2.add(sat2Core, sat2Shell);
      sat2.position.set(2.1, 0.92, -0.45);
      heroGroup.add(sat2);
      subParts.push({ group: sat2, spin: -0.85 });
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
        registerExplode(bladeGroup, 0, (i - 2) * 0.08, 0.45 + i * 0.14);
      }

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
        trackGeo(new THREE.IcosahedronGeometry(1.44, 2)),
        trackMat(
          new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            wireframe: true,
            transparent: true,
            opacity: 0.18,
          })
        )
      );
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
      { radius: 2.38, tube: 0.016, rx: 0.72, rz: 0.28, mat: skyGlowMat },
      { radius: 2.78, tube: 0.014, rx: -0.58, rz: -0.42, mat: tealGlowMat },
      { radius: 3.18, tube: 0.011, rx: 1.05, rz: 0.55, mat: titaniumMat },
    ];

    const ringMeshes = ringConfigs.map((cfg) => {
      const m = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(cfg.radius, cfg.tube, 14, 96)),
        cfg.mat
      );
      m.rotation.set(cfg.rx, 0, cfg.rz);
      ringsGroup.add(m);
      return m;
    });

    // Instanced Signal Particles (60 orbiting nodes)
    const particleCount = 60;
    const particlesMesh = new THREE.InstancedMesh(
      trackGeo(new THREE.OctahedronGeometry(0.042, 0)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x7dd3fc })),
      particleCount
    );
    particlesMesh.frustumCulled = false;
    scene.add(particlesMesh);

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

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
      if (bloomPass) bloomPass.resolution.set(w, h);
    };
    window.addEventListener('resize', onResize);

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
    let curExplode = 0;

    function tick() {
      if (isDisposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const currentMode = modeRef.current;

      controls.autoRotate = autoRotateRef.current && !isSoftwareGl;

      // Mode-driven smooth camera transition (cancels automatically if user drags OrbitControls)
      if (transitionActiveRef.current) {
        const targetCamX =
          currentMode === 'primary' ? 0.55 : currentMode === 'secondary' ? -2.25 : 2.35;
        const targetCamY =
          currentMode === 'primary' ? 1.35 : currentMode === 'secondary' ? 1.65 : 1.05;
        const targetCamZ =
          currentMode === 'primary' ? 6.2 : currentMode === 'secondary' ? 5.55 : 5.75;

        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.8, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.8, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.8, dt);

        if (
          Math.abs(camera.position.x - targetCamX) < 0.03 &&
          Math.abs(camera.position.y - targetCamY) < 0.03 &&
          Math.abs(camera.position.z - targetCamZ) < 0.03
        ) {
          transitionActiveRef.current = false;
        }
      }

      controls.update();

      // Update custom GLSL beam uniforms
      shaderMaterialsToTick.forEach((mat) => {
        if (mat.uniforms.uTime) {
          mat.uniforms.uTime.value = elapsed;
        }
      });

      // Smooth exponential exploded view interpolation
      const targetExplode = explodedRef.current ? 1 : 0;
      curExplode = THREE.MathUtils.damp(curExplode, targetExplode, 5.2, dt);
      explodables.forEach((p) => {
        p.obj.position.set(
          p.basePos.x + p.explodeOffset.x * curExplode,
          p.basePos.y + p.explodeOffset.y * curExplode,
          p.basePos.z + p.explodeOffset.z * curExplode
        );
      });

      // Gentle levitation
      heroGroup.position.y = Math.sin(elapsed * 1.35) * 0.075;

      subParts.forEach((p, idx) => {
        if (p.spin) {
          p.group.rotation.y += p.spin * dt;
        }
        if (variant === 'home') {
          p.group.position.y += Math.sin(elapsed * 2 + idx) * 0.002;
        }
      });

      const speedMult = currentMode === 'secondary' ? 1.4 : currentMode === 'tertiary' ? 1.75 : 1.0;
      ringMeshes.forEach((ring, idx) => {
        ring.rotation.z += dt * (0.2 + idx * 0.1) * speedMult * (idx % 2 === 0 ? 1 : -1);
        ring.rotation.y += dt * 0.14 * speedMult;
      });

      // Update orbital particles
      for (let i = 0; i < particleCount; i++) {
        const ringIdx = i % 3;
        const radius = ringIdx === 0 ? 2.38 : ringIdx === 1 ? 2.78 : 3.18;
        const angle = (i / particleCount) * Math.PI * 2 + elapsed * (0.38 + ringIdx * 0.14) * speedMult;
        const tilt = ringIdx === 0 ? 0.72 : ringIdx === 1 ? -0.58 : 1.05;

        _vec3.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * Math.sin(tilt),
          Math.sin(angle) * radius * Math.cos(tilt)
        );
        _dummy.position.copy(_vec3);
        _dummy.scale.setScalar(0.65 + 0.35 * Math.sin(elapsed * 3 + i));
        _dummy.updateMatrix();
        particlesMesh.setMatrixAt(i, _dummy.matrix);
      }
      particlesMesh.instanceMatrix.needsUpdate = true;

      // Update arc travel packets
      if (packetMesh && travelCurves.length > 0) {
        for (let i = 0; i < packetCount; i++) {
          const curve = travelCurves[i % travelCurves.length];
          const t = ((elapsed * 0.42 + (i / packetCount) * 1.7) % 1 + 1) % 1;
          curve.getPointAt(t, _vec3);
          _dummy.position.copy(_vec3);
          const edgeScale = Math.sin(t * Math.PI);
          _dummy.scale.setScalar(0.45 + edgeScale * 0.75);
          _dummy.updateMatrix();
          packetMesh.setMatrixAt(i, _dummy.matrix);
        }
        packetMesh.instanceMatrix.needsUpdate = true;
      }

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
      window.removeEventListener('resize', onResize);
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
  }, [variant]);

  const meta = VARIANT_META[variant];

  return (
    <div className="relative w-full h-[390px] sm:h-[450px] lg:h-[510px] rounded-[2rem] overflow-hidden border border-white/10 bg-[#060b16]">
      {webglFailed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0b1326] via-[#091529] to-[#0a1d2e]">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 mb-4">
            <Globe size={30} />
          </div>
          <p className="text-white font-bold text-lg">{meta.fallbackTitle}</p>
          <p className="text-slate-400 text-sm max-w-sm mt-1">{meta.fallbackDesc}</p>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Corner spec label (zero backdrop-blur over WebGL) */}
      <div className="absolute top-4 left-4 pointer-events-none px-3 py-1.5 rounded-lg bg-[#0d1526]/90 border border-white/10 text-[11px] font-semibold text-sky-300 tabular-nums">
        {meta.specTag}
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
            {meta.modes.map((m) => {
              const isSelected = activeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeSelect(m.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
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
