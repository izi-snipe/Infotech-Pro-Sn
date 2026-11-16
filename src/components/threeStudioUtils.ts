import * as THREE from 'three';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 16, 256, 256, 244);
    grad.addColorStop(0, 'rgba(2, 6, 18, 0.92)');
    grad.addColorStop(0.45, 'rgba(14, 116, 216, 0.22)');
    grad.addColorStop(0.75, 'rgba(3, 8, 20, 0.35)');
    grad.addColorStop(1, 'rgba(3, 8, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloorGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 1024, 1024);

    // Subtle radial calibration rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.lineWidth = 1.5;
    [120, 220, 320, 420].forEach((r) => {
      ctx.beginPath();
      ctx.arc(512, 512, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Precision grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let i = 0; i <= 1024; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 1024);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(1024, i);
      ctx.stroke();
    }

    // Radial mask fade at perimeter
    ctx.globalCompositeOperation = 'destination-in';
    const mask = ctx.createRadialGradient(512, 512, 80, 512, 512, 490);
    mask.addColorStop(0, 'rgba(255, 255, 255, 1)');
    mask.addColorStop(0.65, 'rgba(255, 255, 255, 0.55)');
    mask.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, 1024, 1024);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPhasedArrayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Ceramic matte base
    const base = ctx.createLinearGradient(0, 0, 1024, 1024);
    base.addColorStop(0, '#eef4fb');
    base.addColorStop(0.5, '#dde6f2');
    base.addColorStop(1, '#cad6e6');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle micro phased-array cell matrix
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 1.5;
    const cell = 32;
    for (let x = 48; x <= 976; x += cell) {
      for (let y = 48; y <= 976; y += cell) {
        ctx.strokeRect(x, y, cell - 4, cell - 4);
      }
    }

    // Fine concentric RF tuning guides
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.22)';
    ctx.lineWidth = 2;
    [160, 300, 430].forEach((r) => {
      ctx.beginPath();
      ctx.arc(512, 512, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Center alignment reticle
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(472, 512);
    ctx.lineTo(552, 512);
    ctx.moveTo(512, 472);
    ctx.lineTo(512, 552);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createRackBladeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 1024, 256);

    // Brushed aluminum horizontal strips
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(16, 16, 992, 224);

    // Perforated NVMe airflow louvers
    ctx.fillStyle = '#070b14';
    for (let x = 280; x < 920; x += 26) {
      for (let y = 40; y < 216; y += 22) {
        ctx.fillRect(x, y, 16, 12);
      }
    }

    // Left telemetry status block
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(36, 36, 210, 184);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 210, 184);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('NODE // HA-01', 54, 78);
    ctx.fillStyle = '#2dd4bf';
    ctx.font = '16px monospace';
    ctx.fillText('99.98% UPTIME', 54, 114);
    ctx.fillText('10G SFP+ LINK', 54, 146);

    // Mini sparkline bars
    for (let i = 0; i < 10; i++) {
      const barH = 12 + ((i * 11) % 28);
      ctx.fillStyle = i > 7 ? '#2dd4bf' : '#38bdf8';
      ctx.fillRect(54 + i * 16, 200 - barH, 10, barH);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createGlobeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep ocean gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, '#040b18');
    grad.addColorStop(0.5, '#081830');
    grad.addColorStop(1, '#040a15');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 2048, 1024);

    // Fine meridian & parallel lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 2048; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1024);
      ctx.stroke();
    }
    for (let y = 0; y <= 1024; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(2048, y);
      ctx.stroke();
    }

    // Stylized polygonal landmasses for clean cartographic silhouette
    const continents: [number, number][][] = [
      // North America
      [
        [240, 210], [420, 160], [600, 210], [640, 320], [530, 420],
        [470, 470], [410, 440], [360, 360], [260, 300],
      ],
      // South America
      [
        [540, 500], [660, 520], [740, 620], [680, 790], [600, 880],
        [560, 760], [520, 610],
      ],
      // Europe
      [
        [940, 210], [1110, 175], [1180, 240], [1150, 330], [1030, 355],
        [940, 325],
      ],
      // Africa (West bulge prominent for Senegal!)
      [
        [925, 385], [1070, 375], [1205, 430], [1255, 530], [1195, 700],
        [1110, 815], [1035, 750], [1010, 600], [905, 515], [890, 445],
      ],
      // Middle East & Asia
      [
        [1185, 350], [1340, 220], [1640, 200], [1760, 320], [1690, 480],
        [1520, 535], [1380, 505], [1235, 450],
      ],
      // Australia
      [
        [1580, 650], [1750, 645], [1790, 760], [1650, 800], [1565, 740],
      ],
    ];

    continents.forEach((poly) => {
      ctx.beginPath();
      poly.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(30, 64, 118, 0.58)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.52)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });

    // Bright Saly / Petite Côte hub halo on West Africa
    const sX = 916;
    const sY = 468;
    const rg = ctx.createRadialGradient(sX, sY, 4, sX, sY, 72);
    rg.addColorStop(0, 'rgba(45, 212, 191, 0.95)');
    rg.addColorStop(0.35, 'rgba(45, 212, 191, 0.35)');
    rg.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sX, sY, 72, 0, Math.PI * 2);
    ctx.fill();

    // Subtle global node dots
    const nodes = [
      [1015, 290], // Paris
      [1245, 435], // Dubai / GISEC
      [965, 355],  // Marrakech / GITEX
      [560, 320],  // US East
      [1105, 515], // Central Africa
    ];
    ctx.fillStyle = '#7dd3fc';
    nodes.forEach(([nx, ny]) => {
      ctx.beginPath();
      ctx.arc(nx, ny, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSignalBeamShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(0x38bdf8) },
      uColorB: { value: new THREE.Color(0x14b8a6) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 1.6);
        float verticalFade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
        float rings = 0.5 + 0.5 * sin(vUv.y * 26.0 - uTime * 4.5);
        float scan = pow(rings, 3.0) * 0.65 + 0.22;
        vec3 col = mix(uColorA, uColorB, vUv.y);
        float alpha = verticalFade * (fresnel * 0.48 + scan * 0.32);
        gl_FragColor = vec4(col, alpha * 0.55);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

export function createAtmosphereShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0x38bdf8) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float rim = 1.0 - max(0.0, dot(viewDir, vNormal));
        float intensity = pow(rim, 3.2) * 0.9;
        gl_FragColor = vec4(uColor, intensity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
