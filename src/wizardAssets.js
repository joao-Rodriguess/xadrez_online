import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

// =============================================================================
// Conversão de escala entre wizard_chess (casa = 0.34m, superfície Y = 0.775m)
// e o Chess 3D Royale (casa = 1.0m, superfície Y = 0.0m)
// =============================================================================
export const WIZARD_SQ_SIZE = 0.34;
export const WIZARD_SURFACE_Y = 0.775;
export const WIZARD_SCALE = 1.0 / WIZARD_SQ_SIZE;

export const WIZARD_PIECE_TYPES = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'];
export const LETTER_TO_WIZARD_TYPE = {
  p: 'pawn',
  r: 'rook',
  n: 'knight',
  b: 'bishop',
  q: 'queen',
  k: 'king',
};
export const WIZARD_TYPE_LABELS_PT = {
  pawn: 'Peão',
  rook: 'Torre',
  knight: 'Cavalo',
  bishop: 'Bispo',
  queen: 'Dama',
  king: 'Rei',
};

export const WIZARD_PIECE_HEIGHTS = {
  pawn: 0.36,
  rook: 0.46,
  knight: 0.50,
  bishop: 0.51,
  queen: 0.55,
  king: 0.59,
};

export const ATTACK_SYNC_PROFILES = {
  pawn: { timeScale: 1.15, swingStartClip: 0.36, contactClip: 0.60, blowClip: 0.78, maxLunge: 0.095 },
  king: { timeScale: 1.10, swingStartClip: 0.34, contactClip: 0.56, blowClip: 0.75, maxLunge: 0.080 },
  queen: { timeScale: 1.08, swingStartClip: 0.35, contactClip: 0.58, blowClip: 0.77, maxLunge: 0.065 },
  rook: { timeScale: 1.06, swingStartClip: 0.35, contactClip: 0.58, blowClip: 0.77, maxLunge: 0.055 },
  knight: { timeScale: 1.08, swingStartClip: 0.35, contactClip: 0.58, blowClip: 0.77, maxLunge: 0.060 },
  bishop: { timeScale: 1.08, swingStartClip: 0.35, contactClip: 0.58, blowClip: 0.77, maxLunge: 0.065 },
};

export const WALL_STONE_LOOKS = [
  {
    name: 'Original Ashlar',
    fullName: 'Original Ashlar',
    useOriginalBaked: true,
    roughness: 0.78,
    normalScale: 1.18,
    colNormalScale: 1.06,
  },
];

export const FLOOR_STONE_LOOKS = [
  {
    name: 'Abbey Flagstone',
    fullName: 'Abbey Flagstone',
    useOriginalBaked: true,
    roughness: 0.80,
    metalness: 0.02,
    normalScale: 1.18,
  },
];

export const CATHEDRAL_BOUNDS = {
  minX: -6.65,
  maxX: 6.65,
  minY: 0.34,
  maxY: 8.85,
  minZ: -18.10,
  maxZ: 18.10,
};

const CATHEDRAL_COLUMN_ROWS = [
  { z: -16.65, xAbs: 4.25 },
  { z: -11.85, xAbs: 4.25 },
  { z: -6.85, xAbs: 4.65 },
  { z: 6.85, xAbs: 4.65 },
  { z: 11.85, xAbs: 4.25 },
  { z: 16.65, xAbs: 4.25 },
];

export const CATHEDRAL_SOLID_PILLARS = [
  ...CATHEDRAL_COLUMN_ROWS.flatMap(({ z, xAbs }) => [
    { x: -xAbs, z, r: 0.86, maxY: 9.65, isColumn: true },
    { x: xAbs, z, r: 0.86, maxY: 9.65, isColumn: true },
  ]),
  { x: -3.65, z: 0.00, r: 0.68, maxY: 1.95, isColumn: false },
  { x: 3.65, z: 0.00, r: 0.68, maxY: 1.95, isColumn: false },
];

export function wizardWorldToMain(vx, vy, vz, out = new THREE.Vector3()) {
  return out.set(
    vx * WIZARD_SCALE,
    (vy - WIZARD_SURFACE_Y) * WIZARD_SCALE,
    vz * WIZARD_SCALE
  );
}

export function mainWorldToWizard(mx, my, mz, out = new THREE.Vector3()) {
  return out.set(
    mx / WIZARD_SCALE,
    my / WIZARD_SCALE + WIZARD_SURFACE_Y,
    mz / WIZARD_SCALE
  );
}

// =============================================================================
// Materiais compartilhados das peças Wizard (Pedra Esculpida)
// =============================================================================
export const WIZARD_SHARED_MATS = {
  whitePieceMat: new THREE.MeshStandardMaterial({
    color: 0xe6dfd0,
    roughness: 0.34,
    metalness: 0.06,
  }),
  blackPieceMat: new THREE.MeshStandardMaterial({
    color: 0x222630,
    roughness: 0.28,
    metalness: 0.24,
  }),
  goldTrimMat: new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.26,
    metalness: 0.86,
  }),
  forgedSteelMat: new THREE.MeshStandardMaterial({
    color: 0xdce4ee,
    roughness: 0.20,
    metalness: 0.88,
    emissive: 0x222832,
    emissiveIntensity: 0.25,
  }),
};

export const CATHEDRAL_VARIANTS = {
  gothic_cathedral: {
    id: 'gothic_cathedral',
    name: 'Catedral Gótica',
    stoneTint: [1.0, 1.0, 1.0],
    pmrem: {
      bg: 0x161412,
      north: 0xdce6f7,
      south: 0xffe0b5,
      side: 0xd4deee,
      brazier: 0xff9438,
      floor: 0x6e5c49,
    },
    lights: {
      hemiSky: 0xd8ccb8,
      hemiGround: 0x261d14,
      key: 0xfff0d6,
      rim: 0xd8cbb8,
      southFill: 0xffe4c0,
      brazier: 0xff8e32,
      sideWindow: 0x90beff,
      northWin: 0x9bc4ff,
      southWin: 0xffb85c,
    },
    glass: {
      color: 0xdbeeff,
      emissive: 0x68a8ff,
      amberColor: 0xffe6b8,
      amberEmissive: 0xffa033,
    },
    gi: {
      fireBounce: [1.0, 0.54, 0.20],
      windowGraze: [0.84, 0.89, 0.96],
    },
    flame: {
      core: [[1.0, 0.96, 0.72], [1.0, 0.64, 0.12], [1.0, 0.36, 0.03]],
      mid: [[1.0, 0.78, 0.25], [1.0, 0.40, 0.04], [0.92, 0.16, 0.01]],
      outer: [[1.0, 0.45, 0.06], [0.88, 0.18, 0.015], [0.45, 0.03, 0.002]],
      emberMid: [1.0, 0.36, 0.04],
      emberHot: [1.0, 0.58, 0.12],
      glowCore: 0xffb866,
      glowHalo: 0xff8524,
    },
  },
  cathedral_crimson: {
    id: 'cathedral_crimson',
    name: 'Catedral de Sangue (Eclipse)',
    stoneTint: [0.84, 0.64, 0.66],
    pmrem: {
      bg: 0x1a080c,
      north: 0xff4d6d,
      south: 0xff758f,
      side: 0xb5173e,
      brazier: 0xff2a3c,
      floor: 0x3b1219,
    },
    lights: {
      hemiSky: 0xd88894,
      hemiGround: 0x24090e,
      key: 0xffcbd2,
      rim: 0xff5470,
      southFill: 0xff6b7a,
      brazier: 0xff2e3d,
      sideWindow: 0xff4769,
      northWin: 0xff3b5c,
      southWin: 0xff6b57,
    },
    glass: {
      color: 0xffc2cb,
      emissive: 0xff1e42,
      amberColor: 0xffb8a8,
      amberEmissive: 0xff3824,
    },
    gi: {
      fireBounce: [1.0, 0.18, 0.22],
      windowGraze: [0.95, 0.28, 0.38],
    },
    flame: {
      core: [[1.0, 0.88, 0.86], [1.0, 0.24, 0.26], [0.85, 0.05, 0.10]],
      mid: [[1.0, 0.42, 0.34], [0.94, 0.10, 0.14], [0.58, 0.02, 0.08]],
      outer: [[0.90, 0.16, 0.18], [0.58, 0.03, 0.08], [0.22, 0.01, 0.03]],
      emberMid: [1.0, 0.14, 0.16],
      emberHot: [1.0, 0.42, 0.28],
      glowCore: 0xff5c6c,
      glowHalo: 0xe61c34,
    },
  },
  cathedral_frost: {
    id: 'cathedral_frost',
    name: 'Catedral Gélida (Inverno)',
    stoneTint: [0.76, 0.88, 1.04],
    pmrem: {
      bg: 0x0b1624,
      north: 0xc2f0ff,
      south: 0x8be2ff,
      side: 0x7dd3fc,
      brazier: 0x38bdf8,
      floor: 0x2c4761,
    },
    lights: {
      hemiSky: 0xc8e7ff,
      hemiGround: 0x102033,
      key: 0xe6f6ff,
      rim: 0x74d4ff,
      southFill: 0x99e2ff,
      brazier: 0x38d0ff,
      sideWindow: 0x7be0ff,
      northWin: 0xb8f3ff,
      southWin: 0x74c6ff,
    },
    glass: {
      color: 0xdcf7ff,
      emissive: 0x22c8ff,
      amberColor: 0xc2eeff,
      amberEmissive: 0x38b6ff,
    },
    gi: {
      fireBounce: [0.25, 0.82, 1.0],
      windowGraze: [0.68, 0.90, 1.0],
    },
    flame: {
      core: [[0.92, 0.99, 1.0], [0.36, 0.86, 1.0], [0.12, 0.56, 1.0]],
      mid: [[0.56, 0.92, 1.0], [0.16, 0.64, 0.98], [0.06, 0.30, 0.88]],
      outer: [[0.22, 0.72, 1.0], [0.08, 0.34, 0.85], [0.02, 0.10, 0.42]],
      emberMid: [0.18, 0.72, 1.0],
      emberHot: [0.62, 0.94, 1.0],
      glowCore: 0x99ecff,
      glowHalo: 0x22b8ff,
    },
  },
  cathedral_emerald: {
    id: 'cathedral_emerald',
    name: 'Catedral Esmeralda (Arcana)',
    stoneTint: [0.74, 0.92, 0.80],
    pmrem: {
      bg: 0x091912,
      north: 0x86efac,
      south: 0x6ee7b7,
      side: 0x34d399,
      brazier: 0x10b981,
      floor: 0x1e4030,
    },
    lights: {
      hemiSky: 0xb6ebc8,
      hemiGround: 0x0d2116,
      key: 0xdffce9,
      rim: 0x4ade80,
      southFill: 0x6ee7b7,
      brazier: 0x20e070,
      sideWindow: 0x34d399,
      northWin: 0x6ee7b7,
      southWin: 0x10b981,
    },
    glass: {
      color: 0xccffe2,
      emissive: 0x10d876,
      amberColor: 0xbeffcf,
      amberEmissive: 0x22e088,
    },
    gi: {
      fireBounce: [0.18, 0.96, 0.48],
      windowGraze: [0.55, 0.95, 0.72],
    },
    flame: {
      core: [[0.92, 1.0, 0.84], [0.34, 0.96, 0.46], [0.06, 0.72, 0.28]],
      mid: [[0.48, 0.96, 0.56], [0.12, 0.76, 0.34], [0.03, 0.42, 0.16]],
      outer: [[0.18, 0.82, 0.40], [0.05, 0.48, 0.20], [0.01, 0.18, 0.08]],
      emberMid: [0.10, 0.84, 0.36],
      emberHot: [0.54, 1.0, 0.56],
      glowCore: 0x86ffaa,
      glowHalo: 0x10c864,
    },
  },
  cathedral_solar: {
    id: 'cathedral_solar',
    name: 'Catedral Solar (Dourada)',
    stoneTint: [1.08, 0.96, 0.78],
    pmrem: {
      bg: 0x1f170b,
      north: 0xfff3c4,
      south: 0xffd166,
      side: 0xfde68a,
      brazier: 0xffc83d,
      floor: 0x735629,
    },
    lights: {
      hemiSky: 0xffe9b8,
      hemiGround: 0x2e210d,
      key: 0xfff6d1,
      rim: 0xffd278,
      southFill: 0xffdf96,
      brazier: 0xffbe2e,
      sideWindow: 0xffdc7a,
      northWin: 0xfff0b3,
      southWin: 0xffc44d,
    },
    glass: {
      color: 0xfff6d6,
      emissive: 0xffbf24,
      amberColor: 0xffefbd,
      amberEmissive: 0xffae19,
    },
    gi: {
      fireBounce: [1.0, 0.78, 0.26],
      windowGraze: [1.0, 0.90, 0.62],
    },
    flame: {
      core: [[1.0, 1.0, 0.90], [1.0, 0.84, 0.32], [1.0, 0.62, 0.08]],
      mid: [[1.0, 0.92, 0.52], [1.0, 0.68, 0.14], [0.95, 0.42, 0.02]],
      outer: [[1.0, 0.72, 0.20], [0.92, 0.44, 0.04], [0.55, 0.18, 0.005]],
      emberMid: [1.0, 0.58, 0.10],
      emberHot: [1.0, 0.86, 0.36],
      glowCore: 0xffe588,
      glowHalo: 0xffaa1d,
    },
  },
};

const _wizardMatCache = new Map();

export function getCachedWizardMat(spec = {}) {
  const color = spec.color || '#e6dfd0';
  const metalness = Number(spec.metalness ?? 0.12).toFixed(3);
  const roughness = Number(spec.roughness ?? 0.32).toFixed(3);
  const emissive = spec.emissive || '#000000';
  const emissiveIntensity = Number(spec.emissiveIntensity ?? 0).toFixed(3);
  const transmission = Number(spec.transmission ?? 0).toFixed(3);
  const clearcoat = Number(spec.clearcoat ?? 0.15).toFixed(3);
  const ior = Number(spec.ior ?? 1.5).toFixed(2);

  const key = `${color}|${metalness}|${roughness}|${emissive}|${emissiveIntensity}|${transmission}|${clearcoat}|${ior}`;
  if (_wizardMatCache.has(key)) return _wizardMatCache.get(key);

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    metalness: parseFloat(metalness),
    roughness: parseFloat(roughness),
    emissive: new THREE.Color(emissive),
    emissiveIntensity: parseFloat(emissiveIntensity),
    transmission: parseFloat(transmission),
    clearcoat: parseFloat(clearcoat),
    ior: parseFloat(ior),
    thickness: parseFloat(transmission) > 0.05 ? 0.5 : 0.0,
  });
  _wizardMatCache.set(key, mat);
  return mat;
}

// =============================================================================
// PMREM IBL Procedural da Catedral
// =============================================================================
export function createCathedralPMREMEnvironment(glRenderer, variantId = 'gothic_cathedral') {
  const v = CATHEDRAL_VARIANTS[variantId] || CATHEDRAL_VARIANTS.gothic_cathedral;
  const p = v.pmrem;
  const pmremGen = new THREE.PMREMGenerator(glRenderer);
  pmremGen.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(p.bg);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const tempMats = [];
  const addPanel = (colorHex, intensity, pos, scl) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(intensity),
    });
    tempMats.push(mat);
    const m = new THREE.Mesh(boxGeo, mat);
    m.position.fromArray(pos);
    m.scale.fromArray(scl);
    envScene.add(m);
  };
  addPanel(p.north, 2.4, [0, 9.5, -12.0], [10.0, 2.0, 1.5]);
  addPanel(p.south, 2.2, [0, 9.5, 12.0], [10.0, 2.0, 1.5]);
  addPanel(p.side, 1.8, [-9.0, 6.5, 0.0], [1.2, 4.5, 16.0]);
  addPanel(p.side, 1.8, [9.0, 6.5, 0.0], [1.2, 4.5, 16.0]);
  addPanel(p.brazier, 3.2, [-4.5, 1.6, 0.0], [2.2, 2.2, 4.0]);
  addPanel(p.brazier, 3.2, [4.5, 1.6, 0.0], [2.2, 2.2, 4.0]);
  addPanel(p.floor, 0.9, [0, -4.0, 0.0], [16.0, 1.0, 24.0]);

  const envTex = pmremGen.fromScene(envScene, 0.04).texture;
  for (const m of tempMats) m.dispose();
  boxGeo.dispose();
  pmremGen.dispose();
  return envTex;
}

// =============================================================================
// Luzes da Catedral em World Space (compensando distância e decay pela escala)
// =============================================================================
export function createCathedralLights() {
  const group = new THREE.Group();
  const S = WIZARD_SCALE;
  const decayFactor = (decay) => Math.pow(S, decay);

  const hemiLight = new THREE.HemisphereLight(0xd8ccb8, 0x261d14, 0.62);
  hemiLight.userData.baseIntensity = 0.62;
  group.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff0d6, 2.55);
  keyLight.userData.baseIntensity = 2.55;
  wizardWorldToMain(3.8, 8.5, 4.2, keyLight.position);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 1.0 * S;
  keyLight.shadow.camera.far = 22.0 * S;
  const d = 3.2 * S;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  group.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd8cbb8, 0.72);
  rimLight.userData.baseIntensity = 0.72;
  wizardWorldToMain(-4.5, 6.0, -6.5, rimLight.position);
  group.add(rimLight);

  const southFillLight = new THREE.DirectionalLight(0xffe4c0, 0.52);
  southFillLight.userData.baseIntensity = 0.52;
  wizardWorldToMain(4.2, 5.8, 7.5, southFillLight.position);
  group.add(southFillLight);

  const brazierLights = [];
  const brazierDecay = 1.40;
  const brazierMult = decayFactor(brazierDecay);
  for (const cfg of [
    { pos: [-3.65, 1.08, 0.00], baseIntensity: 4.35, dist: 18.0 },
    { pos: [3.65, 1.08, 0.00], baseIntensity: 4.35, dist: 18.0 },
  ]) {
    const scaledIntensity = cfg.baseIntensity * brazierMult;
    const pLight = new THREE.PointLight(0xff8e32, scaledIntensity, cfg.dist * S, brazierDecay);
    wizardWorldToMain(cfg.pos[0], cfg.pos[1], cfg.pos[2], pLight.position);
    pLight.userData.baseIntensity = scaledIntensity;
    pLight.userData.wizardBaseIntensity = cfg.baseIntensity;
    pLight.userData.intensityScale = brazierMult;
    group.add(pLight);
    brazierLights.push(pLight);
  }

  const windowLights = [];
  const sideWindowLights = [];
  const sideWinDecay = 1.35;
  const sideWinMult = decayFactor(sideWinDecay);
  for (const zPos of [-8.8, 8.2]) {
    for (const xPos of [-5.3, 5.3]) {
      const scaledInt = 4.2 * sideWinMult;
      const winLight = new THREE.PointLight(0x90beff, scaledInt, 16.5 * S, sideWinDecay);
      wizardWorldToMain(xPos, 4.1, zPos, winLight.position);
      winLight.userData.baseIntensity = scaledInt;
      group.add(winLight);
      windowLights.push(winLight);
      sideWindowLights.push(winLight);
    }
  }

  const endWinDecay = 1.30;
  const endWinMult = decayFactor(endWinDecay);
  const northWinLight = new THREE.PointLight(0x9bc4ff, 6.4 * endWinMult, 20.0 * S, endWinDecay);
  wizardWorldToMain(0, 5.2, -18.2, northWinLight.position);
  northWinLight.userData.baseIntensity = 6.4 * endWinMult;
  group.add(northWinLight);
  windowLights.push(northWinLight);

  const southWinLight = new THREE.PointLight(0xffb85c, 6.4 * endWinMult, 20.0 * S, endWinDecay);
  wizardWorldToMain(0, 5.2, 18.2, southWinLight.position);
  southWinLight.userData.baseIntensity = 6.4 * endWinMult;
  group.add(southWinLight);
  windowLights.push(southWinLight);

  return {
    group,
    hemiLight,
    keyLight,
    rimLight,
    southFillLight,
    brazierLights,
    windowLights,
    sideWindowLights,
    northWinLight,
    southWinLight,
  };
}

// =============================================================================
// Texturas & Shaders GLSL da Catedral (fogo, brasas, micro-grão e GI)
// =============================================================================
function createSoftGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 2, 128, 128, 128);
  grad.addColorStop(0.0, 'rgba(255, 226, 155, 0.88)');
  grad.addColorStop(0.18, 'rgba(255, 154, 52, 0.50)');
  grad.addColorStop(0.45, 'rgba(255, 92, 16, 0.18)');
  grad.addColorStop(0.75, 'rgba(210, 48, 4, 0.04)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function stripIcosphereSparksFromFlameGeometry(geometry) {
  if (!geometry || !geometry.attributes || !geometry.attributes.position) return;
  const pos = geometry.attributes.position;
  if (geometry.index) {
    const idx = geometry.index.array;
    for (let i = 0; i < idx.length; i += 3) {
      const y0 = pos.getY(idx[i]);
      const y1 = pos.getY(idx[i + 1]);
      const y2 = pos.getY(idx[i + 2]);
      if (Math.min(y0, y1, y2) > 1.25) {
        idx[i] = 0;
        idx[i + 1] = 0;
        idx[i + 2] = 0;
      }
    }
    geometry.index.needsUpdate = true;
  } else {
    for (let i = 0; i < pos.count; i += 3) {
      const y0 = pos.getY(i);
      const y1 = pos.getY(i + 1);
      const y2 = pos.getY(i + 2);
      if (Math.min(y0, y1, y2) > 1.25) {
        pos.setXYZ(i, 0, 0, 0);
        pos.setXYZ(i + 1, 0, 0, 0);
        pos.setXYZ(i + 2, 0, 0, 0);
      }
    }
    pos.needsUpdate = true;
  }
}

function createSculptedFlameTongueShader(cfg, brazierFireUniforms) {
  const uniforms = {
    uTime: { value: 0 },
    uZMin: { value: cfg.zMin },
    uZMax: { value: cfg.zMax },
    uLayerSeed: { value: cfg.layerSeed },
    uStrength: { value: cfg.strength },
    uOpacity: { value: cfg.opacity },
    uBaseColor: { value: new THREE.Color(...cfg.baseColor) },
    uMidColor: { value: new THREE.Color(...cfg.midColor) },
    uTipColor: { value: new THREE.Color(...cfg.tipColor) },
  };
  brazierFireUniforms.push(uniforms);

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uZMin;
      uniform float uZMax;
      uniform float uLayerSeed;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vHeightNorm;

      void main() {
        vec3 pos = position;
        float h = clamp((pos.y - uZMin) / max(0.01, uZMax - uZMin), 0.0, 1.0);
        vHeightNorm = h;

        vec2 bCenter = vec2(sign(pos.x) * 3.65, 0.65);
        vec2 relXZ = vec2(pos.x, pos.z) - bCenter;

        float tonguePhase = relXZ.x * 14.0 + relXZ.y * 12.0 + uLayerSeed * 1.9;
        float sway = pow(h, 1.05);

        float waveX = sin(pos.y * 4.6 - uTime * 6.4 + tonguePhase) * 0.088
                    + cos(pos.y * 8.2 - uTime * 9.8 + tonguePhase * 1.35) * 0.048;
        float waveZ = cos(pos.y * 4.3 - uTime * 5.9 + tonguePhase * 1.15) * 0.088
                    + sin(pos.y * 7.8 - uTime * 9.1 + tonguePhase * 0.85) * 0.048;

        float twistAngle = sin(uTime * 4.2 + pos.y * 4.5 + uLayerSeed) * 0.30 * sway;
        float cA = cos(twistAngle);
        float sA = sin(twistAngle);
        vec2 twistedXZ = vec2(relXZ.x * cA - relXZ.y * sA, relXZ.x * sA + relXZ.y * cA);
        float radialPulse = 1.0 + sin(uTime * 5.2 - h * 4.0 + tonguePhase) * 0.14 * sway;

        pos.x = bCenter.x + twistedXZ.x * radialPulse + waveX * sway;
        pos.z = bCenter.y + twistedXZ.y * radialPulse + waveZ * sway;

        float lickStretch = 1.0 + (
          sin(uTime * 5.8 + tonguePhase * 1.3) * 0.22 +
          cos(uTime * 9.2 - tonguePhase * 0.9) * 0.12
        ) * smoothstep(0.05, 0.85, h);
        pos.y = uZMin + (pos.y - uZMin) * lickStretch;

        vLocalPos = pos;
        vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
        vWorldPos = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uZMin;
      uniform float uZMax;
      uniform float uLayerSeed;
      uniform float uStrength;
      uniform float uOpacity;
      uniform vec3 uBaseColor;
      uniform vec3 uMidColor;
      uniform vec3 uTipColor;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vHeightNorm;

      float hash3(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(
            mix(hash3(i + vec3(0.0, 0.0, 0.0)), hash3(i + vec3(1.0, 0.0, 0.0)), f.x),
            mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), f.x),
            f.y
          ),
          mix(
            mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), f.x),
            mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), f.x),
            f.y
          ),
          f.z
        );
      }

      void main() {
        float h = clamp(vHeightNorm, 0.0, 1.0);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 N = normalize(vWorldNormal);

        float facing = clamp(abs(dot(N, V)), 0.0, 1.0);
        float powFacing = pow(facing, 2.25);

        float n1 = noise3(vec3(vLocalPos.x * 5.4, vLocalPos.y * 4.8 - uTime * 6.8, vLocalPos.z * 5.4 + uLayerSeed));
        float n2 = noise3(vec3(vLocalPos.x * 10.2 + 1.9, vLocalPos.y * 8.5 - uTime * 10.5, vLocalPos.z * 10.2 - uLayerSeed));
        float shimmer = mix(n1, n2, 0.45);

        float erodedH = clamp(h + (shimmer - 0.48) * 0.42 * smoothstep(0.08, 0.85, h), 0.0, 1.0);

        float heatCoord = clamp(erodedH + (1.0 - facing) * 0.36 + (shimmer - 0.5) * 0.22, 0.0, 1.0);
        vec3 col = mix(uBaseColor, uMidColor, smoothstep(0.0, 0.45, heatCoord));
        col = mix(col, uTipColor, smoothstep(0.45, 0.90, heatCoord));

        float zAlpha = mix(0.96, 0.72, smoothstep(0.0, 0.68, erodedH)) * (1.0 - smoothstep(0.64, 0.98, erodedH));
        float baseSoft = smoothstep(0.0, 0.06, h);
        float flickerPulse = 0.76 + 0.48 * shimmer;
        float alpha = clamp(zAlpha * baseSoft * powFacing * uOpacity * flickerPulse, 0.0, 1.0);
        if (alpha < 0.004) discard;

        gl_FragColor = vec4(col * uStrength, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

function createCharredEmberLogsShader(brazierFireUniforms) {
  const uniforms = {
    uTime: { value: 0 },
    uEmberMidColor: { value: new THREE.Color(1.0, 0.36, 0.04) },
    uEmberHotColor: { value: new THREE.Color(1.0, 0.58, 0.12) },
  };
  brazierFireUniforms.push(uniforms);

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;
      void main() {
        vLocalPos = position;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uEmberMidColor;
      uniform vec3 uEmberHotColor;
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;

      float hash3(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(
            mix(hash3(i + vec3(0.0, 0.0, 0.0)), hash3(i + vec3(1.0, 0.0, 0.0)), f.x),
            mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), f.x),
            f.y
          ),
          mix(
            mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), f.x),
            mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), f.x),
            f.y
          ),
          f.z
        );
      }

      void main() {
        float nCrack = noise3(vLocalPos * 18.0);
        float nFine = noise3(vLocalPos * 38.0 + vec3(0.0, uTime * 0.25, 0.0));
        float pulse = 0.88 + 0.12 * sin(uTime * 2.3 + vLocalPos.x * 4.0 + vLocalPos.z * 4.0);

        float isCoalBed = 1.0 - smoothstep(0.56, 0.61, vLocalPos.y);
        float crackMask = smoothstep(0.68, 0.88, nCrack * 0.7 + nFine * 0.3);
        float underGlow = clamp(-vWorldNormal.y * 0.45 + 0.35, 0.0, 1.0) * smoothstep(0.72, 0.56, vLocalPos.y);

        vec3 charBark = vec3(0.035, 0.025, 0.020);
        vec3 emberOrange = uEmberMidColor * 1.45 * pulse;
        vec3 hotCoal = uEmberHotColor * 1.65 * pulse;

        float emberWeight = clamp(isCoalBed * (0.45 + 0.55 * nFine) + crackMask * 0.85 + underGlow * 0.45, 0.0, 1.0);
        vec3 col = mix(charBark, emberOrange, emberWeight);
        col = mix(col, hotCoal, smoothstep(0.72, 0.96, emberWeight));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

function createStoneMicroGrainTexture() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const fract = (v) => v - Math.floor(v);
  const hash2 = (x, y, s) => fract(Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453);
  const smoothNoise = (u, v, period, seed) => {
    const gx = u * period;
    const gy = v * period;
    const x0 = Math.floor(gx) % period;
    const y0 = Math.floor(gy) % period;
    const x1 = (x0 + 1) % period;
    const y1 = (y0 + 1) % period;
    const fx = gx - Math.floor(gx);
    const fy = gy - Math.floor(gy);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const n00 = hash2(x0, y0, seed);
    const n10 = hash2(x1, y0, seed);
    const n01 = hash2(x0, y1, seed);
    const n11 = hash2(x1, y1, seed);
    return (n00 + (n10 - n00) * sx) * (1 - sy) + (n01 + (n11 - n01) * sx) * sy;
  };
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const mG1 = smoothNoise(u, v, 24, 1.7);
      const mG2 = smoothNoise(u, v, 64, 7.3);
      const idx = (y * size + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(mG1 * 255)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(mG2 * 255)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round((0.5 + (mG1 - mG2) * 0.7) * 255)));
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

const stoneMicroGrainTex = createStoneMicroGrainTexture();

function applyCathedralStoneRealismShader(mat, isFloor = false, sharedStoneGIUniforms = null) {
  if (!mat || mat.userData.hasRealismStoneShader) return;
  mat.userData.hasRealismStoneShader = true;
  mat.customProgramCacheKey = () =>
    isFloor ? 'cathedral-floor-realism-v5' : 'cathedral-stone-realism-v5';

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCavityStrength = { value: isFloor ? 0.58 : 0.72 };
    shader.uniforms.uMicroDetailStrength = { value: isFloor ? 0.14 : 0.18 };
    shader.uniforms.uFireBounceStrength = { value: isFloor ? 0.16 : 0.24 };
    shader.uniforms.uWizardScale = { value: WIZARD_SCALE };
    shader.uniforms.uMicroGrainMap = { value: stoneMicroGrainTex };
    shader.uniforms.uFireBounceColor = sharedStoneGIUniforms
      ? sharedStoneGIUniforms.uFireBounceColor
      : { value: new THREE.Color(1.0, 0.54, 0.20) };
    shader.uniforms.uWindowGrazeColor = sharedStoneGIUniforms
      ? sharedStoneGIUniforms.uWindowGrazeColor
      : { value: new THREE.Color(0.84, 0.89, 0.96) };

    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      `#include <common>
      uniform float uWizardScale;
      varying vec3 vStoneWorldPos;`
    );
    shader.vertexShader = shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
      vStoneWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz / uWizardScale + vec3(0.0, 0.775, 0.0);`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      varying vec3 vStoneWorldPos;
      uniform float uCavityStrength;
      uniform float uMicroDetailStrength;
      uniform float uFireBounceStrength;
      uniform sampler2D uMicroGrainMap;
      uniform vec3 uFireBounceColor;
      uniform vec3 uWindowGrazeColor;`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `float stoneCavityAO = 1.0;
      #include <normal_fragment_maps>
      #ifdef USE_NORMALMAP_TANGENTSPACE
        vec2 rawNrmXY = texture2D(normalMap, vNormalMapUv).xy * 2.0 - 1.0;
        float slopeSq = dot(rawNrmXY, rawNrmXY);
        stoneCavityAO = clamp(1.0 - slopeSq * uCavityStrength, 0.36, 1.0);
      #endif
      vec2 microUv = (vStoneWorldPos.xz + vStoneWorldPos.xy * 0.618) * 0.85;
      vec3 mgSample = texture2D(uMicroGrainMap, microUv).rgb - 0.5;
      float mG1 = mgSample.r;
      float mG2 = mgSample.g;
      vec3 microPerturb = vec3(mG1, mG2, mgSample.b) * uMicroDetailStrength;
      normal = normalize(normal + microPerturb * 0.22);
      diffuseColor.rgb *= mix(0.92, 1.07, clamp(0.5 + (mG1 * 0.65 + mG2 * 0.35), 0.0, 1.0));
      diffuseColor.rgb *= mix(1.0, stoneCavityAO, 0.68);
      roughnessFactor = clamp(roughnessFactor + (1.0 - stoneCavityAO) * 0.34 - mG1 * 0.06, 0.14, 0.99);`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `#include <lights_fragment_end>
      reflectedLight.directDiffuse *= mix(1.0, stoneCavityAO, 0.45);
      reflectedLight.indirectDiffuse *= stoneCavityAO;
      reflectedLight.directSpecular *= stoneCavityAO * stoneCavityAO;
      reflectedLight.indirectSpecular *= stoneCavityAO * stoneCavityAO;

      vec3 toBrazierL = vec3(-3.65, 1.35, 0.0) - vStoneWorldPos;
      vec3 toBrazierR = vec3(3.65, 1.35, 0.0) - vStoneWorldPos;
      float distSqL = dot(toBrazierL, toBrazierL) + 2.6;
      float distSqR = dot(toBrazierR, toBrazierR) + 2.6;
      vec3 wNormal = inverseTransformDirection(normal, viewMatrix);
      float bounceL = max(0.0, dot(wNormal, normalize(toBrazierL)) * 0.65 + 0.35) / distSqL;
      float bounceR = max(0.0, dot(wNormal, normalize(toBrazierR)) * 0.65 + 0.35) / distSqR;
      vec3 fireBounceGI = uFireBounceColor * (bounceL + bounceR) * 5.2 * uFireBounceStrength * stoneCavityAO;

      vec3 toSideWin = vec3(sign(vStoneWorldPos.x) * 6.8, 3.8, vStoneWorldPos.z) - vStoneWorldPos;
      float sideWinDistSq = dot(toSideWin, toSideWin) + 3.2;
      float sideWinGraze = max(0.0, dot(wNormal, normalize(toSideWin)) * 0.75 + 0.25) / sideWinDistSq;
      vec3 windowGrazeGI = uWindowGrazeColor * sideWinGraze * 0.95 * stoneCavityAO;
      reflectedLight.indirectDiffuse += (fireBounceGI + windowGrazeGI) * diffuseColor.rgb;`
    );
  };
  mat.needsUpdate = true;
}

// =============================================================================
// Store Global de Assets Wizard (GLBs + Catedral + Clones Rigged)
// =============================================================================
const gltfLoader = new GLTFLoader();

class WizardAssetStore {
  constructor() {
    this.loaded = false;
    this.loadingPromise = null;
    this.pieceTemplates = {};
    this.cathedralGroup = null;
    this.cathedralLightsBundle = null;
    this.brazierFireUniforms = [];
    this.brazierGlowSprites = [];
    this.cathedralWallMats = [];
    this.cathedralColumnMats = [];
    this.cathedralFloorMats = [];
    this.cathedralGlassMats = [];
    this.cathedralAmberGlassMats = [];
    this.flameShaders = null;
    this.currentCathedralVariant = 'gothic_cathedral';
    this.sharedStoneGIUniforms = {
      uFireBounceColor: { value: new THREE.Color(1.0, 0.54, 0.20) },
      uWindowGrazeColor: { value: new THREE.Color(0.84, 0.89, 0.96) },
    };
  }

  _getBasePath() {
    const base = typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
    return base.endsWith('/') ? base : `${base}/`;
  }

  async _loadGltfModel(baseName) {
    const base = this._getBasePath();
    let arrayBuffer = null;

    try {
      const resB64 = await fetch(`${base}assets/glb/${baseName}.glb.gz.b64`);
      if (resB64.ok) {
        const b64Text = (await resB64.text()).trim();
        if (b64Text.length > 64) {
          const binStr = atob(b64Text);
          const gzBytes = new Uint8Array(binStr.length);
          for (let i = 0; i < binStr.length; i++) {
            gzBytes[i] = binStr.charCodeAt(i);
          }
          const ds = new DecompressionStream('gzip');
          const stream = new Blob([gzBytes]).stream().pipeThrough(ds);
          arrayBuffer = await new Response(stream).arrayBuffer();
        }
      }
    } catch {
      // fallback para .glb não comprimido
    }

    if (!arrayBuffer) {
      const resGlb = await fetch(`${base}assets/glb/${baseName}.glb`);
      if (!resGlb.ok) throw new Error(`Falha ao carregar modelo 3D: ${baseName}`);
      arrayBuffer = await resGlb.arrayBuffer();
    }

    return new Promise((resolve, reject) => {
      gltfLoader.parse(arrayBuffer, `${base}assets/glb/`, resolve, reject);
    });
  }

  async loadAll(renderer, onProgress = null) {
    if (this.loaded) {
      onProgress?.(100, 'Catedral e peças prontas!');
      return this;
    }
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = (async () => {
      const totalItems = WIZARD_PIECE_TYPES.length + 1;
      let loadedCount = 0;
      const bump = (label) => {
        loadedCount++;
        const pct = Math.min(100, Math.round((loadedCount / totalItems) * 100));
        onProgress?.(pct, label);
      };

      const flameCoreShader = createSculptedFlameTongueShader(
        {
          baseColor: [1.0, 0.96, 0.72],
          midColor: [1.0, 0.64, 0.12],
          tipColor: [1.0, 0.36, 0.03],
          strength: 1.85,
          opacity: 0.92,
          zMin: 0.60,
          zMax: 1.64,
          layerSeed: 0.0,
        },
        this.brazierFireUniforms
      );
      const flameMidShader = createSculptedFlameTongueShader(
        {
          baseColor: [1.0, 0.78, 0.25],
          midColor: [1.0, 0.40, 0.04],
          tipColor: [0.92, 0.16, 0.01],
          strength: 1.35,
          opacity: 0.82,
          zMin: 0.60,
          zMax: 1.52,
          layerSeed: 2.1,
        },
        this.brazierFireUniforms
      );
      const flameOuterShader = createSculptedFlameTongueShader(
        {
          baseColor: [1.0, 0.45, 0.06],
          midColor: [0.88, 0.18, 0.015],
          tipColor: [0.45, 0.03, 0.002],
          strength: 0.95,
          opacity: 0.68,
          zMin: 0.60,
          zMax: 1.36,
          layerSeed: 4.4,
        },
        this.brazierFireUniforms
      );
      const charredEmberLogsShader = createCharredEmberLogsShader(this.brazierFireUniforms);
      this.flameShaders = {
        core: flameCoreShader,
        mid: flameMidShader,
        outer: flameOuterShader,
        ember: charredEmberLogsShader,
      };

      // 1. Catedral Gótica
      const maxAniso = renderer?.capabilities?.getMaxAnisotropy?.() || 8;
      try {
        const gltf = await this._loadGltfModel('option8_cathedral');
        const cathedralGroup = new THREE.Group();
        cathedralGroup.scale.setScalar(WIZARD_SCALE);
        cathedralGroup.position.set(0, -WIZARD_SURFACE_Y * WIZARD_SCALE, 0);

        const cathedralRoot = gltf.scene;
        cathedralRoot.position.set(0, 0, -0.65);

        cathedralRoot.traverse((child) => {
          if (!child.isMesh) return;
          child.receiveShadow = true;
          const meshName = child.name || '';
          const mNameFirst =
            (Array.isArray(child.material) ? child.material[0]?.name : child.material?.name) || '';

          if (meshName.includes('Brazier_Flame_Core') || mNameFirst.includes('Flame_Core')) {
            child.material = flameCoreShader;
            child.castShadow = false;
            child.receiveShadow = false;
            child.renderOrder = 12;
            return;
          }
          if (meshName.includes('Brazier_Flame_Mid') || mNameFirst.includes('Flame_Mid')) {
            stripIcosphereSparksFromFlameGeometry(child.geometry);
            child.material = flameMidShader;
            child.castShadow = false;
            child.receiveShadow = false;
            child.renderOrder = 11;
            return;
          }
          if (meshName.includes('Brazier_Flame_Outer') || mNameFirst.includes('Flame_Outer')) {
            child.material = flameOuterShader;
            child.castShadow = false;
            child.receiveShadow = false;
            child.renderOrder = 10;
            return;
          }
          if (meshName.includes('Embers_Logs') || mNameFirst.includes('Ember')) {
            child.material = charredEmberLogsShader;
            child.castShadow = false;
            child.receiveShadow = false;
            return;
          }

          const isShadowCasterProp =
            meshName.includes('Obsidian_Altar') || meshName.includes('Altar_Golden_Runes');

          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (const mat of mats) {
            if (!mat) continue;
            const mName = mat.name || '';
            const isAmberGlass =
              mName.includes('Amber') ||
              mName.includes('Narthex_Amber') ||
              meshName.includes('Narthex_Amber');
            const isGlass =
              isAmberGlass ||
              mName.includes('Glass') ||
              mName.includes('Lancet') ||
              mName.includes('Rose') ||
              meshName.includes('Glass') ||
              meshName.includes('Window');
            const isRay = mName.includes('GodRay') || meshName.includes('GodRay');

            for (const texKey of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) {
              if (mat[texKey]) {
                mat[texKey].anisotropy = maxAniso;
                mat[texKey].needsUpdate = true;
              }
            }

            if (!mat.userData.origCaptured) {
              mat.userData.origCaptured = true;
              mat.userData.origMap = mat.map || null;
              mat.userData.origNormalMap = mat.normalMap || null;
              mat.userData.origRoughnessMap = mat.roughnessMap || null;
              mat.userData.origEmissiveMap = mat.emissiveMap || null;
            }

            if (mat.normalMap && mat.normalScale) {
              const isDoorMat =
                mName.includes('Oak') || mName.includes('Door') || meshName.includes('Door');
              const nScale = isDoorMat ? 1.05 : 1.15;
              mat.normalScale.set(nScale, nScale);
            }

            if (isAmberGlass) {
              mat.vertexColors = false;
              mat.color = new THREE.Color(0xffe6b8);
              mat.emissive = new THREE.Color(0xffa033);
              mat.emissiveIntensity = 2.45;
              mat.roughness = 0.15;
              mat.metalness = 0.0;
              mat.side = THREE.DoubleSide;
              child.castShadow = false;
              if (!this.cathedralAmberGlassMats.includes(mat)) this.cathedralAmberGlassMats.push(mat);
            } else if (isGlass) {
              mat.vertexColors = false;
              mat.color = new THREE.Color(0xdbeeff);
              mat.emissive = new THREE.Color(0x68a8ff);
              mat.emissiveIntensity = 2.65;
              mat.roughness = 0.15;
              mat.metalness = 0.0;
              mat.side = THREE.DoubleSide;
              child.castShadow = false;
              if (!this.cathedralGlassMats.includes(mat)) this.cathedralGlassMats.push(mat);
            } else if (isRay) {
              child.visible = false;
              child.castShadow = false;
              child.receiveShadow = false;
            } else {
              if (mat.map) {
                mat.vertexColors = true;
              }
              child.castShadow = isShadowCasterProp;

              if (mName.includes('Floor') || mName.includes('Flagstone') || meshName.includes('Floor')) {
                applyCathedralStoneRealismShader(mat, true, this.sharedStoneGIUniforms);
                if (!this.cathedralFloorMats.includes(mat)) this.cathedralFloorMats.push(mat);
              } else if (
                mName.includes('Column_Stone') ||
                mName.includes('Tracery') ||
                meshName.includes('Plinth') ||
                meshName.includes('Tracery')
              ) {
                applyCathedralStoneRealismShader(mat, false, this.sharedStoneGIUniforms);
                if (!this.cathedralColumnMats.includes(mat)) this.cathedralColumnMats.push(mat);
              } else if (
                mName.includes('Gothic_Ashlar') ||
                mName.includes('Ashlar') ||
                mName.includes('Vault') ||
                meshName.includes('Cathedral_Stone')
              ) {
                applyCathedralStoneRealismShader(mat, false, this.sharedStoneGIUniforms);
                if (!this.cathedralWallMats.includes(mat)) this.cathedralWallMats.push(mat);
              }
            }
            mat.needsUpdate = true;
          }
        });

        cathedralGroup.add(cathedralRoot);

        // Halos quentes dos 2 braseiros dentro do espaço da catedral
        const glowTex = createSoftGlowTexture();
        for (const b of [
          { x: -3.65, y: 0.56, z: 0.00, seed: 1.3 },
          { x: 3.65, y: 0.56, z: 0.00, seed: 5.8 },
        ]) {
          const coreGlowMat = new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xffb866,
            transparent: true,
            opacity: 0.42,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          const coreSprite = new THREE.Sprite(coreGlowMat);
          coreSprite.position.set(b.x, b.y + 0.28, b.z);
          coreSprite.scale.set(1.15, 1.25, 1.0);
          coreSprite.userData = { baseOpacity: 0.42, seed: b.seed, kind: 'core' };
          cathedralGroup.add(coreSprite);
          this.brazierGlowSprites.push(coreSprite);

          const haloGlowMat = new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xff8524,
            transparent: true,
            opacity: 0.28,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          const haloSprite = new THREE.Sprite(haloGlowMat);
          haloSprite.position.set(b.x, b.y + 0.38, b.z);
          haloSprite.scale.set(2.45, 2.30, 1.0);
          haloSprite.userData = { baseOpacity: 0.28, seed: b.seed + 2.1, kind: 'halo' };
          cathedralGroup.add(haloSprite);
          this.brazierGlowSprites.push(haloSprite);
        }

        this.cathedralGroup = cathedralGroup;
        this.cathedralLightsBundle = createCathedralLights();
        this.applyCathedralVariant(this.currentCathedralVariant || 'gothic_cathedral');
        bump('Arquitetura da Catedral Gótica invocada...');
      } catch (err) {
        console.warn('Aviso ao carregar catedral Wizard:', err);
        bump('Catedral em modo alternativo...');
      }

      // 2. 6 Modelos Rigged das Peças
      const letterByType = { pawn: 'p', rook: 'r', knight: 'n', bishop: 'b', queen: 'q', king: 'k' };
      for (const type of WIZARD_PIECE_TYPES) {
        try {
          const gltf = await this._loadGltfModel(`${type}_white`);
          const toRemove = [];
          gltf.scene.traverse((child) => {
            const nm = child.name || '';
            if (nm.includes('Icosphere') || nm.includes('glTF_not_exported')) {
              child.visible = false;
              toRemove.push(child);
            }
          });
          for (const rem of toRemove) {
            if (rem.parent) rem.parent.remove(rem);
          }
          const tpl = {
            scene: gltf.scene,
            animations: gltf.animations || [],
          };
          const letter = letterByType[type];
          this.pieceTemplates[type] = tpl;
          this.pieceTemplates[letter] = tpl;
          bump(`Estátua de ${WIZARD_TYPE_LABELS_PT[type] || type} esculpida...`);
        } catch (err) {
          console.warn(`Aviso ao carregar peça Wizard (${type}):`, err);
          bump(`Peça ${WIZARD_TYPE_LABELS_PT[type] || type} carregada...`);
        }
      }

      this.loaded = true;
      return this;
    })();

    return this.loadingPromise;
  }

  setWallStoneLook(idx = 0) {
    const cfg = WALL_STONE_LOOKS[idx] || WALL_STONE_LOOKS[0];
    const v = CATHEDRAL_VARIANTS[this.currentCathedralVariant] || CATHEDRAL_VARIANTS.gothic_cathedral;
    const [tr, tg, tb] = v.stoneTint || [1, 1, 1];
    for (const mat of this.cathedralWallMats) {
      mat.map = mat.userData.origMap || mat.map;
      mat.normalMap = mat.userData.origNormalMap || mat.normalMap;
      mat.roughnessMap = mat.userData.origRoughnessMap || mat.roughnessMap;
      mat.emissiveMap = mat.userData.origEmissiveMap || null;
      mat.emissiveIntensity = 0.08;
      mat.roughness = cfg.roughness;
      mat.metalness = 0.02;
      if ('envMapIntensity' in mat) mat.envMapIntensity = 0.45;
      if (mat.color) mat.color.setRGB(tr, tg, tb);
      if (mat.normalScale) mat.normalScale.set(cfg.normalScale, cfg.normalScale);
      mat.needsUpdate = true;
    }
    for (const mat of this.cathedralColumnMats) {
      mat.map = mat.userData.origMap || mat.map;
      mat.normalMap = mat.userData.origNormalMap || mat.normalMap;
      mat.roughnessMap = mat.userData.origRoughnessMap || mat.roughnessMap;
      mat.emissiveMap = mat.userData.origEmissiveMap || null;
      mat.emissiveIntensity = 0.08;
      mat.roughness = cfg.roughness;
      mat.metalness = 0.02;
      if ('envMapIntensity' in mat) mat.envMapIntensity = 0.48;
      if (mat.color) mat.color.setRGB(tr, tg, tb);
      if (mat.normalScale) mat.normalScale.set(cfg.colNormalScale, cfg.colNormalScale);
      mat.needsUpdate = true;
    }
    return { index: 0, name: cfg.name, fullName: cfg.fullName };
  }

  setFloorStoneLook(idx = 0) {
    const cfg = FLOOR_STONE_LOOKS[idx] || FLOOR_STONE_LOOKS[0];
    const v = CATHEDRAL_VARIANTS[this.currentCathedralVariant] || CATHEDRAL_VARIANTS.gothic_cathedral;
    const [tr, tg, tb] = v.stoneTint || [1, 1, 1];
    for (const mat of this.cathedralFloorMats) {
      mat.map = mat.userData.origMap || mat.map;
      mat.normalMap = mat.userData.origNormalMap || mat.normalMap;
      mat.roughnessMap = mat.userData.origRoughnessMap || mat.roughnessMap;
      mat.emissiveMap = mat.userData.origEmissiveMap || null;
      mat.emissiveIntensity = 0.06;
      mat.roughness = cfg.roughness;
      mat.metalness = cfg.metalness;
      if (mat.color) mat.color.setRGB(tr, tg, tb);
      if ('envMapIntensity' in mat) mat.envMapIntensity = 0.36;
      if (mat.normalScale) mat.normalScale.set(cfg.normalScale, cfg.normalScale);
      mat.needsUpdate = true;
    }
    return { index: 0, name: cfg.name, fullName: cfg.fullName };
  }

  applyCathedralVariant(variantId = 'gothic_cathedral') {
    const key = CATHEDRAL_VARIANTS[variantId] ? variantId : 'gothic_cathedral';
    this.currentCathedralVariant = key;
    const v = CATHEDRAL_VARIANTS[key];

    this.setWallStoneLook(0);
    this.setFloorStoneLook(0);

    if (this.sharedStoneGIUniforms) {
      this.sharedStoneGIUniforms.uFireBounceColor.value.setRGB(...v.gi.fireBounce);
      this.sharedStoneGIUniforms.uWindowGrazeColor.value.setRGB(...v.gi.windowGraze);
    }

    for (const mat of this.cathedralGlassMats) {
      mat.color.setHex(v.glass.color);
      mat.emissive.setHex(v.glass.emissive);
      mat.needsUpdate = true;
    }
    for (const mat of this.cathedralAmberGlassMats) {
      mat.color.setHex(v.glass.amberColor);
      mat.emissive.setHex(v.glass.amberEmissive);
      mat.needsUpdate = true;
    }

    if (this.flameShaders) {
      const setFlameTriplet = (shaderMat, triplet) => {
        if (!shaderMat?.uniforms) return;
        shaderMat.uniforms.uBaseColor.value.setRGB(...triplet[0]);
        shaderMat.uniforms.uMidColor.value.setRGB(...triplet[1]);
        shaderMat.uniforms.uTipColor.value.setRGB(...triplet[2]);
      };
      setFlameTriplet(this.flameShaders.core, v.flame.core);
      setFlameTriplet(this.flameShaders.mid, v.flame.mid);
      setFlameTriplet(this.flameShaders.outer, v.flame.outer);
      if (this.flameShaders.ember?.uniforms) {
        this.flameShaders.ember.uniforms.uEmberMidColor.value.setRGB(...v.flame.emberMid);
        this.flameShaders.ember.uniforms.uEmberHotColor.value.setRGB(...v.flame.emberHot);
      }
    }

    for (const sp of this.brazierGlowSprites) {
      if (!sp?.material) continue;
      sp.material.color.setHex(
        sp.userData.kind === 'core' ? v.flame.glowCore : v.flame.glowHalo
      );
    }

    const lb = this.cathedralLightsBundle;
    if (lb) {
      lb.hemiLight?.color.setHex(v.lights.hemiSky);
      lb.hemiLight?.groundColor.setHex(v.lights.hemiGround);
      lb.keyLight?.color.setHex(v.lights.key);
      lb.rimLight?.color.setHex(v.lights.rim);
      lb.southFillLight?.color.setHex(v.lights.southFill);
      if (Array.isArray(lb.brazierLights)) {
        for (const bl of lb.brazierLights) bl.color.setHex(v.lights.brazier);
      }
      if (Array.isArray(lb.sideWindowLights)) {
        for (const sw of lb.sideWindowLights) sw.color.setHex(v.lights.sideWindow);
      }
      lb.northWinLight?.color.setHex(v.lights.northWin);
      lb.southWinLight?.color.setHex(v.lights.southWin);
    }
  }

  updateCathedralAtmosphere(elapsedTotal, brazierLights, lightMult = 1.0) {
    for (let i = 0; i < this.brazierFireUniforms.length; i++) {
      this.brazierFireUniforms[i].uTime.value = elapsedTotal;
    }
    for (let i = 0; i < this.brazierGlowSprites.length; i++) {
      const sp = this.brazierGlowSprites[i];
      if (!sp.material) continue;
      const baseOp = sp.userData.baseOpacity ?? 0.32;
      const seed = sp.userData.seed ?? i * 2.1;
      const wave =
        Math.sin(elapsedTotal * 5.2 + seed) * 0.045 +
        Math.cos(elapsedTotal * 8.4 + seed * 1.3) * 0.025;
      sp.material.opacity = Math.max(0.05, (baseOp + wave) * (0.65 + 0.35 * lightMult));
    }
    if (Array.isArray(brazierLights)) {
      for (let i = 0; i < brazierLights.length; i++) {
        const l = brazierLights[i];
        const wizBase = l.userData.wizardBaseIntensity || 4.35;
        const scaleMult = l.userData.intensityScale || 1.0;
        const flicker =
          Math.sin(elapsedTotal * 5.6 + i * 1.7) * 0.28 +
          Math.cos(elapsedTotal * 9.1 + i) * 0.16;
        l.intensity = Math.max(0.4, (wizBase + flicker) * scaleMult * lightMult);
      }
    }
  }
}

export const wizardAssetStore = new WizardAssetStore();

export async function loadAllWizardAssets(renderer, onProgress = null) {
  return wizardAssetStore.loadAll(renderer, onProgress);
}

export function hasWizardPieceTemplate(typeOrLetter) {
  return Boolean(wizardAssetStore.pieceTemplates[typeOrLetter]);
}

function isDefaultWizardConfig(colorSide, pieceConfig) {
  if (!pieceConfig) return true;
  if (pieceConfig.customOverride) return false;
  if (pieceConfig.preset && pieceConfig.preset !== 'wizard_stone') return false;
  const defColor = colorSide === 'w' ? '#e6dfd0' : '#222630';
  const curColor = (colorSide === 'w' ? pieceConfig.whiteColor : pieceConfig.blackColor) || defColor;
  return (
    curColor.toLowerCase() === defColor &&
    (pieceConfig.emissiveIntensity ?? 0) <= 0.01 &&
    (pieceConfig.transmission ?? 0) <= 0.01
  );
}

export function applyCathedralVariant(variantId = 'gothic_cathedral') {
  wizardAssetStore.applyCathedralVariant(variantId);
}

export function cloneWizardPiece(typeOrLetter, colorSide, pieceConfig = null, themePalette = null) {
  const tpl = wizardAssetStore.pieceTemplates[typeOrLetter];
  if (!tpl || !tpl.scene) return null;

  const wizardType = LETTER_TO_WIZARD_TYPE[typeOrLetter] || typeOrLetter;
  const letter =
    Object.keys(LETTER_TO_WIZARD_TYPE).find((k) => LETTER_TO_WIZARD_TYPE[k] === wizardType) ||
    typeOrLetter;

  const root = cloneSkeleton(tpl.scene);

  let primaryMat =
    colorSide === 'w' ? WIZARD_SHARED_MATS.whitePieceMat : WIZARD_SHARED_MATS.blackPieceMat;
  let trimMat = WIZARD_SHARED_MATS.goldTrimMat;
  let steelMat = WIZARD_SHARED_MATS.forgedSteelMat;
  let glowMat = trimMat;
  let shatterColor = colorSide === 'w' ? 0xd9d2c5 : 0x262932;

  if (themePalette && themePalette.primary) {
    primaryMat = getCachedWizardMat(themePalette.primary);
    trimMat = themePalette.trim ? getCachedWizardMat(themePalette.trim) : WIZARD_SHARED_MATS.goldTrimMat;
    steelMat = themePalette.steel ? getCachedWizardMat(themePalette.steel) : WIZARD_SHARED_MATS.forgedSteelMat;
    glowMat = themePalette.glow ? getCachedWizardMat(themePalette.glow) : trimMat;
    shatterColor = themePalette.shatterColor || themePalette.primary.color || shatterColor;
  } else if (!isDefaultWizardConfig(colorSide, pieceConfig)) {
    const colHex =
      colorSide === 'w'
        ? pieceConfig.whiteColor || '#e6dfd0'
        : pieceConfig.blackColor || '#222630';
    const accentHex = pieceConfig.accentColor || '#d4af37';
    const emissiveInt = pieceConfig.emissiveIntensity ?? 0;
    primaryMat = getCachedWizardMat({
      color: colHex,
      metalness: pieceConfig.metalness ?? 0.12,
      roughness: pieceConfig.roughness ?? 0.32,
      emissive: emissiveInt > 0.01 ? accentHex : '#000000',
      emissiveIntensity: emissiveInt,
      transmission: pieceConfig.transmission ?? 0,
      clearcoat: pieceConfig.clearcoat ?? 0.15,
    });
    if (pieceConfig.accentColor) {
      trimMat = getCachedWizardMat({
        color: accentHex,
        metalness: 0.78,
        roughness: 0.24,
        emissive: emissiveInt > 0.01 ? accentHex : '#000000',
        emissiveIntensity: emissiveInt * 0.85,
        clearcoat: 0.2,
      });
    }
    if (emissiveInt > 0.12 && pieceConfig.accentColor) {
      steelMat = getCachedWizardMat({
        color: '#dce4ee',
        metalness: 0.84,
        roughness: 0.18,
        emissive: accentHex,
        emissiveIntensity: Math.min(0.95, emissiveInt * 0.65),
        clearcoat: 0.25,
      });
      glowMat = getCachedWizardMat({
        color: accentHex,
        metalness: 0.4,
        roughness: 0.18,
        emissive: accentHex,
        emissiveIntensity: Math.min(1.6, Math.max(0.8, emissiveInt)),
      });
    } else {
      glowMat = trimMat;
    }
    shatterColor = colHex;
  }

  root.traverse((child) => {
    const nm = child.name || '';
    if (nm.includes('Icosphere') || nm.includes('glTF_not_exported')) {
      child.visible = false;
      return;
    }
    if (child.isMesh) {
      const mName = child.material?.name || '';
      if (mName.includes('Glow')) {
        child.material = glowMat;
      } else if (
        mName.includes('Gold') ||
        mName.includes('Trim') ||
        mName.includes('Bronze')
      ) {
        child.material = trimMat;
      } else if (mName.includes('Steel')) {
        child.material = steelMat;
      } else {
        child.material = primaryMat;
      }
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const clip of tpl.animations || []) {
    actions[clip.name] = mixer.clipAction(clip);
  }

  const heightScale = pieceConfig?.heightScale ?? 1.0;
  root.scale.set(1, heightScale, 1);
  root.rotation.y = colorSide === 'w' ? Math.PI : 0;

  const playClip = (
    clipKeyword,
    loop = true,
    fadeSeconds = 0.18,
    timeScaleOverride = null,
    initialOffset = 0
  ) => {
    const lowerKw = String(clipKeyword || '').toLowerCase();
    const key = Object.keys(actions).find((k) => k.toLowerCase().includes(lowerKw));
    if (!key) return null;
    const nextAction = actions[key];
    const isIdle = lowerKw.includes('idle');
    const isAttack = lowerKw.includes('attack');
    if (root.userData.currentAction && root.userData.currentAction !== nextAction) {
      root.userData.currentAction.fadeOut(fadeSeconds);
    }
    nextAction.reset();
    nextAction.paused = false;
    nextAction.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    nextAction.clampWhenFinished = !loop;
    if (timeScaleOverride !== null && Number.isFinite(timeScaleOverride)) {
      nextAction.timeScale = timeScaleOverride;
    } else if (isAttack) {
      const prof = ATTACK_SYNC_PROFILES[wizardType] || ATTACK_SYNC_PROFILES.queen;
      nextAction.timeScale = prof.timeScale;
    } else {
      nextAction.timeScale = 0.81;
    }
    if (isIdle && (!fadeSeconds || fadeSeconds <= 0.01) && initialOffset > 0) {
      nextAction.time = initialOffset;
    }
    nextAction.fadeIn(fadeSeconds).play();
    root.userData.currentAction = nextAction;
    return nextAction;
  };

  root.userData = {
    type: letter,
    wizardType,
    color: colorSide,
    effectiveStyle: pieceConfig?.style || 'wizard_stone',
    isRiggedWizard: true,
    shatterColor,
    mixer,
    actions,
    currentAction: null,
    playClip,
  };

  return root;
}

// =============================================================================
// Solver de Colisão da Câmera na Catedral (Bounds, Colunas, Altar e Peças)
// =============================================================================
const _wPrev = new THREE.Vector3();
const _wCur = new THREE.Vector3();
const _wTgt = new THREE.Vector3();

function clampPointToCathedralRoom(pt, isTarget = false) {
  const margin = isTarget ? 0.15 : 0.0;
  pt.x = Math.max(
    CATHEDRAL_BOUNDS.minX - margin,
    Math.min(CATHEDRAL_BOUNDS.maxX + margin, pt.x)
  );
  pt.z = Math.max(
    CATHEDRAL_BOUNDS.minZ - margin,
    Math.min(CATHEDRAL_BOUNDS.maxZ + margin, pt.z)
  );
  const aisleDrop = Math.max(0, Math.abs(pt.x) - 4.15) * 0.55;
  const localMaxY = Math.min(CATHEDRAL_BOUNDS.maxY, 9.05 - aisleDrop);
  const localMinY = isTarget ? 0.20 : CATHEDRAL_BOUNDS.minY;
  pt.y = Math.max(localMinY, Math.min(localMaxY, pt.y));
}

export function enforceCathedralBoundsAndSolidColumns(
  prevPosWorld,
  curPosWorld,
  targetPosWorld,
  opts = {}
) {
  const { isAnimatingMove = false, pieceMeshes = null, telemetry = null } = opts;

  if (prevPosWorld) {
    mainWorldToWizard(prevPosWorld.x, prevPosWorld.y, prevPosWorld.z, _wPrev);
  }
  mainWorldToWizard(curPosWorld.x, curPosWorld.y, curPosWorld.z, _wCur);
  mainWorldToWizard(targetPosWorld.x, targetPosWorld.y, targetPosWorld.z, _wTgt);

  clampPointToCathedralRoom(_wTgt, true);
  clampPointToCathedralRoom(_wCur, false);

  if (isAnimatingMove) {
    if (Math.abs(_wCur.x) < 2.48 && Math.abs(_wCur.z) < 2.38) {
      _wCur.y = Math.max(_wCur.y, WIZARD_SURFACE_Y + 0.30);
    }
    wizardWorldToMain(_wCur.x, _wCur.y, _wCur.z, curPosWorld);
    wizardWorldToMain(_wTgt.x, _wTgt.y, _wTgt.z, targetPosWorld);
    return;
  }

  const x0 = prevPosWorld ? _wPrev.x : _wCur.x;
  const z0 = prevPosWorld ? _wPrev.z : _wCur.z;
  let x1 = _wCur.x;
  let z1 = _wCur.z;
  const moveDx = x1 - x0;
  const moveDz = z1 - z0;
  const moveLenSq = moveDx * moveDx + moveDz * moveDz;
  const moveLen = Math.sqrt(moveLenSq);
  const isContinuousStep = Boolean(prevPosWorld) && moveLen > 1e-5 && moveLen < 8.0;

  for (const p of CATHEDRAL_SOLID_PILLARS) {
    if (_wCur.y > p.maxY) continue;

    let tClosest = 1.0;
    if (isContinuousStep) {
      tClosest = ((p.x - x0) * moveDx + (p.z - z0) * moveDz) / moveLenSq;
      tClosest = Math.max(0.0, Math.min(1.0, tClosest));
    }
    const cxSeg = x0 + moveDx * tClosest;
    const czSeg = z0 + moveDz * tClosest;
    const dSeg = isContinuousStep ? Math.hypot(cxSeg - p.x, czSeg - p.z) : Infinity;
    const dEnd = Math.hypot(x1 - p.x, z1 - p.z);

    if (dSeg < p.r || dEnd < p.r) {
      if (telemetry && p.isColumn) {
        telemetry.columnDeflections = (telemetry.columnDeflections || 0) + 1;
      }

      if (isContinuousStep) {
        const startAng = Math.atan2(z0 - p.z, x0 - p.x);
        const endAng = Math.atan2(z1 - p.z, x1 - p.x);
        let deltaAng = endAng - startAng;
        while (deltaAng > Math.PI) deltaAng -= Math.PI * 2;
        while (deltaAng < -Math.PI) deltaAng += Math.PI * 2;

        const tanX = -Math.sin(startAng);
        const tanZ = Math.cos(startAng);
        let tangMove = moveDx * tanX + moveDz * tanZ;
        if (Math.abs(tangMove) < moveLen * 0.18) {
          const aisleSign = (p.x >= 0 ? -1 : 1) * Math.sign(moveDz || 1);
          tangMove = (tangMove >= 0 ? 1 : aisleSign || 1) * moveLen * 0.65;
        }
        const arcStep =
          Math.sign(deltaAng || tangMove || 1) *
          Math.max(Math.abs(deltaAng), Math.min(Math.PI * 0.35, Math.abs(tangMove) / p.r));
        const newAng = startAng + arcStep;
        x1 = p.x + Math.cos(newAng) * p.r;
        z1 = p.z + Math.sin(newAng) * p.r;
      } else {
        const radX = x1 - p.x;
        const radZ = z1 - p.z;
        const radLen = Math.hypot(radX, radZ);
        if (radLen > 1e-4) {
          x1 = p.x + (radX / radLen) * p.r;
          z1 = p.z + (radZ / radLen) * p.r;
        } else {
          x1 = p.x + (p.x >= 0 ? -p.r : p.r);
          z1 = p.z;
        }
      }
    }
  }

  // Altar de mármore preto + Tabuleiro
  const ALTAR_TOP_Y = 0.722;
  const ALTAR_HALF_X = 2.48;
  const ALTAR_HALF_Z = 2.38;
  const BOARD_HALF_XZ = 1.66;

  if (Math.abs(_wTgt.x) < 2.36 && Math.abs(_wTgt.z) < 2.26) {
    const minTargetY =
      Math.abs(_wTgt.x) < 1.56 && Math.abs(_wTgt.z) < 1.56
        ? WIZARD_SURFACE_Y + 0.05
        : ALTAR_TOP_Y + 0.05;
    if (_wTgt.y < minTargetY) {
      _wTgt.y = minTargetY;
    }
  }

  if (Math.abs(x1) < ALTAR_HALF_X && Math.abs(z1) < ALTAR_HALF_Z) {
    const isOverChessboard = Math.abs(x1) < BOARD_HALF_XZ && Math.abs(z1) < BOARD_HALF_XZ;
    const solidAltarTopY = isOverChessboard ? WIZARD_SURFACE_Y + 0.25 : ALTAR_TOP_Y + 0.28;
    if (_wCur.y < solidAltarTopY) {
      const wasInsideAltarFootprint =
        Boolean(prevPosWorld) &&
        Math.abs(x0) < ALTAR_HALF_X - 0.005 &&
        Math.abs(z0) < ALTAR_HALF_Z - 0.005;
      const wasAboveAltarSlab =
        wasInsideAltarFootprint ||
        (Boolean(prevPosWorld) && _wPrev.y >= ALTAR_TOP_Y - 0.04) ||
        _wCur.y >= ALTAR_TOP_Y - 0.10;
      if (wasAboveAltarSlab) {
        _wCur.y = Math.max(_wCur.y, solidAltarTopY);
      } else {
        const penX = ALTAR_HALF_X - Math.abs(x1);
        const penZ = ALTAR_HALF_Z - Math.abs(z1);
        if (penX < penZ) {
          x1 = (x1 >= 0 ? 1 : -1) * ALTAR_HALF_X;
        } else {
          z1 = (z1 >= 0 ? 1 : -1) * ALTAR_HALF_Z;
        }
      }
    }
  }

  // Colisão com peças no tabuleiro
  if (!isAnimatingMove && _wCur.y < WIZARD_SURFACE_Y + 0.85 && pieceMeshes) {
    const pieceRad = 0.185;
    pieceMeshes.forEach((mesh) => {
      if (!mesh || !mesh.parent) return;
      const px = mesh.position.x / WIZARD_SCALE;
      const pz = mesh.position.z / WIZARD_SCALE;
      const py = mesh.position.y / WIZARD_SCALE + WIZARD_SURFACE_Y;
      const wType = LETTER_TO_WIZARD_TYPE[mesh.userData?.type] || mesh.userData?.wizardType;
      const pieceH = WIZARD_PIECE_HEIGHTS[wType] || 0.42;
      const pieceTopY = py + pieceH + 0.10;
      if (_wCur.y >= pieceTopY) return;

      let tPiece = 1.0;
      if (isContinuousStep) {
        tPiece = ((px - x0) * moveDx + (pz - z0) * moveDz) / moveLenSq;
        tPiece = Math.max(0.0, Math.min(1.0, tPiece));
      }
      const cxP = x0 + moveDx * tPiece;
      const czP = z0 + moveDz * tPiece;
      const dSegP = isContinuousStep ? Math.hypot(cxP - px, czP - pz) : Infinity;
      const dEndP = Math.hypot(x1 - px, z1 - pz);

      if (dSegP < pieceRad || dEndP < pieceRad) {
        if (
          prevPosWorld &&
          _wPrev.y >= pieceTopY - 0.08 &&
          Math.hypot(x0 - px, z0 - pz) < pieceRad * 0.85
        ) {
          _wCur.y = Math.max(_wCur.y, pieceTopY);
        } else {
          const radX = x1 - px;
          const radZ = z1 - pz;
          const radLen = Math.hypot(radX, radZ);
          if (radLen > 1e-4) {
            x1 = px + (radX / radLen) * pieceRad;
            z1 = pz + (radZ / radLen) * pieceRad;
          } else {
            x1 = px + pieceRad;
          }
        }
      }
    });
  }

  _wCur.x = x1;
  _wCur.z = z1;
  clampPointToCathedralRoom(_wCur, false);

  if (telemetry) {
    let minClear = Infinity;
    for (const p of CATHEDRAL_SOLID_PILLARS) {
      if (!p.isColumn) continue;
      const d = Math.hypot(_wCur.x - p.x, _wCur.z - p.z);
      if (d < minClear) minClear = d;
    }
    telemetry.lastColumnClearance = Number(minClear.toFixed(3));
    if (telemetry.minColumnClearance === undefined || minClear < telemetry.minColumnClearance) {
      telemetry.minColumnClearance = Number(minClear.toFixed(3));
    }
  }

  wizardWorldToMain(_wCur.x, _wCur.y, _wCur.z, curPosWorld);
  wizardWorldToMain(_wTgt.x, _wTgt.y, _wTgt.z, targetPosWorld);
}
