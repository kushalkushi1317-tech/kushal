import * as THREE from 'three';

export interface GoshalaMaterialLibrary {
  concreteFloor: THREE.MeshStandardMaterial;
  pastureGround: THREE.MeshStandardMaterial;
  chassisGreen: THREE.MeshStandardMaterial;
  chassisDarkSteel: THREE.MeshStandardMaterial;
  brushedStainless: THREE.MeshStandardMaterial;
  galvanizedRoof: THREE.MeshStandardMaterial;
  rubberTire: THREE.MeshStandardMaterial;
  troughConcrete: THREE.MeshStandardMaterial;
  fodderFeed: THREE.MeshStandardMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  copperAccent: THREE.MeshStandardMaterial;
  sensorConeMat: THREE.MeshBasicMaterial;
  irBeamMat: THREE.MeshBasicMaterial;
  contactShadowMat: THREE.MeshBasicMaterial;
  ledGlowDay: THREE.MeshStandardMaterial;
  ledGlowNight: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createConcreteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#aeb5b0';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle mineral speckles
  for (let i = 0; i < 4500; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    const v = 152 + (i % 34);
    ctx.fillStyle = `rgb(${v},${v + 2},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Expansion joint grid lines
  ctx.strokeStyle = 'rgba(75, 82, 78, 0.32)';
  ctx.lineWidth = 3;
  for (let g = 0; g <= 512; g += 128) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(512, g);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 5);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPastureTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5c7a52';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 5500; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    const g = 98 + (i % 35);
    ctx.fillStyle = `rgb(${Math.round(g * 0.72)}, ${g}, ${Math.round(g * 0.65)})`;
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCorrugatedBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 16) * 0.5 + 0.5;
    const shade = Math.round(90 + wave * 155);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, 0, 1, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createFodderTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#8b7a38';
  ctx.fillRect(0, 0, 256, 256);

  const colors = ['#748c3a', '#a38d44', '#635927', '#bfa754'];
  for (let i = 0; i < 1800; i++) {
    const x = (i * 59) % 256;
    const y = (i * 113) % 256;
    ctx.fillStyle = colors[i % colors.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i % 7) * 0.45);
    ctx.fillRect(-4, -1, 8, 2);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(10, 15, 12, 0.58)');
  grad.addColorStop(0.65, 'rgba(10, 15, 12, 0.24)');
  grad.addColorStop(1, 'rgba(10, 15, 12, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMaterialLibrary(maxAnisotropy: number): GoshalaMaterialLibrary {
  const concreteTex = createConcreteTexture(maxAnisotropy);
  const pastureTex = createPastureTexture(maxAnisotropy);
  const roofBumpTex = createCorrugatedBumpTexture(maxAnisotropy);
  const fodderTex = createFodderTexture(maxAnisotropy);
  const shadowTex = createRadialShadowTexture();

  const concreteFloor = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: concreteTex,
    roughness: 0.86,
    metalness: 0.04,
  });

  const pastureGround = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pastureTex,
    roughness: 0.94,
    metalness: 0.0,
  });

  const chassisGreen = new THREE.MeshStandardMaterial({
    color: 0x165c3a,
    roughness: 0.34,
    metalness: 0.45,
  });

  const chassisDarkSteel = new THREE.MeshStandardMaterial({
    color: 0x222a27,
    roughness: 0.46,
    metalness: 0.72,
  });

  const brushedStainless = new THREE.MeshStandardMaterial({
    color: 0xcbd5d1,
    roughness: 0.26,
    metalness: 0.88,
  });

  const galvanizedRoof = new THREE.MeshStandardMaterial({
    color: 0x9aa6a1,
    bumpMap: roofBumpTex,
    bumpScale: 0.08,
    roughness: 0.42,
    metalness: 0.65,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });

  const rubberTire = new THREE.MeshStandardMaterial({
    color: 0x1c1f1e,
    roughness: 0.88,
    metalness: 0.05,
  });

  const troughConcrete = new THREE.MeshStandardMaterial({
    color: 0x9aa09c,
    roughness: 0.88,
    metalness: 0.02,
  });

  const fodderFeed = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: fodderTex,
    roughness: 0.92,
    metalness: 0.0,
  });

  const safetyYellow = new THREE.MeshStandardMaterial({
    color: 0xd99b1e,
    roughness: 0.42,
    metalness: 0.2,
  });

  const copperAccent = new THREE.MeshStandardMaterial({
    color: 0xb87333,
    roughness: 0.28,
    metalness: 0.85,
  });

  const sensorConeMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const irBeamMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });

  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });

  const ledGlowDay = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0x94a3b8,
    emissiveIntensity: 0.15,
    roughness: 0.2,
  });

  const ledGlowNight = new THREE.MeshStandardMaterial({
    color: 0xfff7ed,
    emissive: 0xfde68a,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  const allTextures = [concreteTex, pastureTex, roofBumpTex, fodderTex, shadowTex];
  const allMaterials = [
    concreteFloor,
    pastureGround,
    chassisGreen,
    chassisDarkSteel,
    brushedStainless,
    galvanizedRoof,
    rubberTire,
    troughConcrete,
    fodderFeed,
    safetyYellow,
    copperAccent,
    sensorConeMat,
    irBeamMat,
    contactShadowMat,
    ledGlowDay,
    ledGlowNight,
  ];

  return {
    concreteFloor,
    pastureGround,
    chassisGreen,
    chassisDarkSteel,
    brushedStainless,
    galvanizedRoof,
    rubberTire,
    troughConcrete,
    fodderFeed,
    safetyYellow,
    copperAccent,
    sensorConeMat,
    irBeamMat,
    contactShadowMat,
    ledGlowDay,
    ledGlowNight,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
