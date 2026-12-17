import * as THREE from 'three';

/**
 * Âncoras exatas medidas em espaço da raiz sobre os vértices e ossos dos 6 GLBs Wizard.
 * Todas as posições assumem rest pose com root na identidade (+Y cima, +Z frente).
 */
export const PIECE_ANCHORS = {
  pawn: {
    baseR: 0.365,
    head: { bone: 'Head', pos: [0, 0.87, 0], r: 0.145, frontZ: 0.14, topY: 0.13 },
    chest: { bone: 'Torso', pos: [0, 0.62, 0.17], scale: 0.78 },
    back: { bone: 'Torso', pos: [0, 0.72, -0.155], capeLen: 0.56, capeW: 0.34 },
    handR: { bone: 'Sword_Bone', pos: [0.24, 0.52, 0.22], scale: 0.78 },
    handL: { bone: 'Shield_Bone', pos: [-0.17, 0.50, 0.24], scale: 0.85 },
    waist: { bone: 'Torso', pos: [0, 0.44, 0], r: 0.21 },
  },
  rook: {
    baseR: 0.398,
    head: { bone: 'Battlement_Crown', pos: [0, 1.18, 0], r: 0.24, frontZ: 0.23, topY: 0.19 },
    chest: { bone: 'Tower_Upper', pos: [0, 0.84, 0.255], scale: 1.05 },
    back: { bone: 'Tower_Upper', pos: [0, 0.98, -0.245], capeLen: 0.78, capeW: 0.52 },
    handR: { bone: 'Fist.R', pos: [0.32, 0.64, 0.18], scale: 1.05 },
    handL: { bone: 'Fist.L', pos: [-0.32, 0.64, 0.18], scale: 1.05 },
    waist: { bone: 'Tower_Upper', pos: [0, 0.56, 0], r: 0.27 },
  },
  knight: {
    baseR: 0.398,
    head: { bone: 'Rider_Head', pos: [0, 1.24, -0.03], r: 0.125, frontZ: 0.115, topY: 0.13 },
    horseHead: { bone: 'Horse_Head', pos: [0, 1.08, 0.30], r: 0.14, frontZ: 0.14, topY: 0.11 },
    chest: { bone: 'Rider_Torso', pos: [0, 0.97, 0.11], scale: 0.74 },
    back: { bone: 'Rider_Torso', pos: [0, 1.08, -0.175], capeLen: 0.68, capeW: 0.36 },
    handR: { bone: 'Lance_Bone', pos: [0.23, 0.92, 0.12], scale: 0.80 },
    handL: { bone: 'Shield_Bone', pos: [-0.23, 0.94, 0.10], scale: 0.80 },
    waist: { bone: 'Rider_Torso', pos: [0, 0.82, -0.04], r: 0.16 },
  },
  bishop: {
    baseR: 0.376,
    head: { bone: 'Head_Mitre', pos: [0, 1.22, 0], r: 0.135, frontZ: 0.13, topY: 0.22 },
    chest: { bone: 'Torso', pos: [0, 0.88, 0.165], scale: 0.84 },
    back: { bone: 'Torso', pos: [0, 1.00, -0.155], capeLen: 0.78, capeW: 0.40 },
    handR: { bone: 'Crozier_Bone', pos: [0.27, 0.78, 0.20], scale: 0.92 },
    handL: { bone: 'Tome_Bone', pos: [-0.22, 0.80, 0.22], scale: 0.90 },
    waist: { bone: 'Torso', pos: [0, 0.62, 0], r: 0.20 },
  },
  queen: {
    baseR: 0.408,
    head: { bone: 'Head_Crown', pos: [0, 1.32, 0], r: 0.165, frontZ: 0.16, topY: 0.21 },
    chest: { bone: 'Torso', pos: [0, 0.98, 0.215], scale: 0.94 },
    back: { bone: 'Torso', pos: [0, 1.12, -0.21], capeLen: 0.86, capeW: 0.46 },
    handR: { bone: 'Mace_Scepter_Bone', pos: [0.28, 0.82, 0.27], scale: 0.95 },
    handL: { bone: 'Dagger_Shield_Bone', pos: [-0.23, 0.80, 0.26], scale: 0.95 },
    waist: { bone: 'Torso', pos: [0, 0.72, 0], r: 0.24 },
  },
  king: {
    baseR: 0.428,
    head: { bone: 'Head_Crown', pos: [0, 1.38, 0], r: 0.185, frontZ: 0.185, topY: 0.24 },
    chest: { bone: 'Torso', pos: [0, 1.10, 0.265], scale: 1.06 },
    back: { bone: 'Torso', pos: [0, 1.18, -0.245], capeLen: 0.96, capeW: 0.56 },
    handR: { bone: 'Arm.R', pos: [0.32, 0.96, 0.12], scale: 1.05 },
    handL: { bone: 'Arm.L', pos: [-0.32, 0.96, 0.12], scale: 1.05 },
    waist: { bone: 'Torso', pos: [0, 0.76, 0], r: 0.28 },
  },
};

const _geoCache = new Map();
const _matCache = new Map();
const _texCache = new Map();

function cachedGeo(key, factory) {
  let g = _geoCache.get(key);
  if (!g) {
    g = factory();
    _geoCache.set(key, g);
  }
  return g;
}

function cachedMat(spec = {}) {
  const color = spec.color || '#ffffff';
  const metalness = Number(spec.metalness ?? 0.2).toFixed(2);
  const roughness = Number(spec.roughness ?? 0.35).toFixed(2);
  const emissive = spec.emissive || '#000000';
  const emissiveIntensity = Number(spec.emissiveIntensity ?? 0).toFixed(2);
  const clearcoat = Number(spec.clearcoat ?? 0.15).toFixed(2);
  const side = spec.side ?? THREE.FrontSide;
  const transparent = Boolean(spec.transparent);
  const opacity = Number(spec.opacity ?? 1).toFixed(2);
  const depthWrite = spec.depthWrite ?? !transparent;
  const blending = spec.blending ?? THREE.NormalBlending;
  const mapKey = spec.mapKey || 'none';

  const key = `${color}|${metalness}|${roughness}|${emissive}|${emissiveIntensity}|${clearcoat}|${side}|${transparent}|${opacity}|${depthWrite}|${blending}|${mapKey}`;
  if (_matCache.has(key)) return _matCache.get(key);

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    metalness: parseFloat(metalness),
    roughness: parseFloat(roughness),
    emissive: new THREE.Color(emissive),
    emissiveIntensity: parseFloat(emissiveIntensity),
    clearcoat: parseFloat(clearcoat),
    side,
    transparent,
    opacity: parseFloat(opacity),
    depthWrite,
    blending,
    map: spec.map || null,
  });
  _matCache.set(key, mat);
  return mat;
}

function addPart(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], castShadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.scale.set(scale[0], scale[1], scale[2]);
  m.castShadow = castShadow;
  m.receiveShadow = castShadow;
  m.userData.isCostumeProp = true;
  parent.add(m);
  return m;
}

// =============================================================================
// Geometrias e Texturas Procedurais Reutilizáveis (com Cache)
// =============================================================================

function createFlowingCapeGeo(wTop, wBot, length, curveBack = 0.18, scalloped = false) {
  const key = `cape:${wTop.toFixed(3)}:${wBot.toFixed(3)}:${length.toFixed(3)}:${curveBack.toFixed(3)}:${scalloped ? 1 : 0}`;
  return cachedGeo(key, () => {
    const segX = 16;
    const segY = 14;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY; // 0 topo (ombros) -> 1 barra inferior
      const halfW = THREE.MathUtils.lerp(wTop * 0.5, wBot * 0.5, Math.pow(v, 0.85));
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX; // 0 esq -> 1 dir
        const sx = (u - 0.5) * 2; // -1 .. +1
        const x = sx * halfW;

        let localLen = length;
        if (scalloped) {
          // Pontas recortadas em arco de morcego na borda inferior
          const waveScallop = Math.abs(Math.sin(u * Math.PI * 3.0));
          localLen *= 1.0 - 0.14 * Math.pow(v, 2.2) * waveScallop;
        }

        const y = -v * localLen;
        // Curvatura côncava para abraçar as costas + inclinação em -Z + pregas suaves
        const wrapZ = (1 - sx * sx) * 0.045 * (1 - v * 0.45);
        const pleat = Math.sin(sx * Math.PI * 2.5) * 0.018 * v;
        const flareZ = -Math.pow(v, 1.1) * curveBack - Math.sin(v * Math.PI) * 0.035;
        const z = flareZ + wrapZ + pleat;

        positions.push(x, y, z);
        uvs.push(u, 1 - v);
      }
    }

    const row = segX + 1;
    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * row + ix;
        const b = a + 1;
        const c = (iy + 1) * row + ix;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  });
}

function createStarGeo(outerR = 0.06, innerR = 0.026, points = 5, depth = 0.016) {
  const key = `star:${outerR}:${innerR}:${points}:${depth}`;
  return cachedGeo(key, () => {
    const shape = new THREE.Shape();
    const step = Math.PI / points;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = i * step + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSize: depth * 0.18,
      bevelThickness: depth * 0.18,
      bevelSegments: 2,
    });
    geo.center();
    return geo;
  });
}

function createBatSymbolGeo(scale = 1) {
  const key = `batsym:${scale.toFixed(2)}`;
  return cachedGeo(key, () => {
    const s = scale * 0.095;
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.52 * s);
    shape.bezierCurveTo(0.28 * s, -0.25 * s, 0.55 * s, -0.45 * s, 0.85 * s, -0.15 * s);
    shape.bezierCurveTo(1.08 * s, 0.05 * s, 1.18 * s, 0.35 * s, 1.0 * s, 0.52 * s);
    shape.bezierCurveTo(0.70 * s, 0.34 * s, 0.44 * s, 0.38 * s, 0.25 * s, 0.22 * s);
    shape.lineTo(0.14 * s, 0.52 * s);
    shape.lineTo(0.06 * s, 0.32 * s);
    shape.lineTo(-0.06 * s, 0.32 * s);
    shape.lineTo(-0.14 * s, 0.52 * s);
    shape.lineTo(-0.25 * s, 0.22 * s);
    shape.bezierCurveTo(-0.44 * s, 0.38 * s, -0.70 * s, 0.34 * s, -1.0 * s, 0.52 * s);
    shape.bezierCurveTo(-1.18 * s, 0.35 * s, -1.08 * s, 0.05 * s, -0.85 * s, -0.15 * s);
    shape.bezierCurveTo(-0.55 * s, -0.45 * s, -0.28 * s, -0.25 * s, 0, -0.52 * s);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.015 * scale,
      bevelEnabled: true,
      bevelSize: 0.002 * scale,
      bevelThickness: 0.002 * scale,
      bevelSegments: 1,
    });
    geo.center();
    return geo;
  });
}

function createLightningBoltGeo(scale = 1, depth = 0.016) {
  const key = `bolt:${scale.toFixed(2)}:${depth.toFixed(3)}`;
  return cachedGeo(key, () => {
    const s = scale * 0.095;
    const shape = new THREE.Shape();
    shape.moveTo(0.18 * s, 0.95 * s);
    shape.lineTo(-0.34 * s, 0.08 * s);
    shape.lineTo(-0.02 * s, 0.06 * s);
    shape.lineTo(-0.26 * s, -0.95 * s);
    shape.lineTo(0.36 * s, -0.05 * s);
    shape.lineTo(0.04 * s, -0.02 * s);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSize: depth * 0.16,
      bevelThickness: depth * 0.16,
      bevelSegments: 1,
    });
    geo.center();
    return geo;
  });
}

function createSShieldGeo(scale = 1) {
  const key = `sshield:${scale.toFixed(2)}`;
  return cachedGeo(key, () => {
    const s = scale * 0.095;
    const shape = new THREE.Shape();
    shape.moveTo(-0.56 * s, 0.56 * s);
    shape.lineTo(0.56 * s, 0.56 * s);
    shape.lineTo(0.84 * s, 0.12 * s);
    shape.lineTo(0.0, -0.78 * s);
    shape.lineTo(-0.84 * s, 0.12 * s);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.018 * scale,
      bevelEnabled: true,
      bevelSize: 0.004 * scale,
      bevelThickness: 0.004 * scale,
      bevelSegments: 2,
    });
    geo.center();
    return geo;
  });
}

function createWingGeo(flip = 1, scale = 1) {
  const key = `wing:${flip}:${scale.toFixed(2)}`;
  return cachedGeo(key, () => {
    const s = scale * 0.12;
    const f = flip;
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.25 * s);
    shape.lineTo(f * 0.95 * s, 0.85 * s);
    shape.lineTo(f * 0.72 * s, 0.35 * s);
    shape.lineTo(f * 0.88 * s, 0.25 * s);
    shape.lineTo(f * 0.55 * s, -0.04 * s);
    shape.lineTo(f * 0.65 * s, -0.18 * s);
    shape.lineTo(0, -0.45 * s);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.014 * scale,
      bevelEnabled: true,
      bevelSize: 0.002 * scale,
      bevelThickness: 0.002 * scale,
      bevelSegments: 1,
    });
    geo.center();
    return geo;
  });
}

function createSpiderEmblem(group, mat, scale = 1) {
  const bodyGeo = cachedGeo('spBody', () => new THREE.SphereGeometry(0.022, 10, 10));
  const legGeo = cachedGeo('spLeg', () => new THREE.BoxGeometry(0.052, 0.007, 0.009));
  addPart(group, bodyGeo, mat, [0, 0.008 * scale, 0], [0, 0, 0], [scale * 0.85, scale * 1.3, scale * 0.55]);
  for (const side of [-1, 1]) {
    const angles = [0.65, 0.25, -0.30, -0.75];
    const yOffs = [0.028, 0.012, -0.008, -0.026];
    for (let i = 0; i < 4; i++) {
      addPart(
        group,
        legGeo,
        mat,
        [side * 0.032 * scale, yOffs[i] * scale, 0],
        [0, 0, side * angles[i]],
        [scale, scale, scale]
      );
    }
  }
}

function createMandalaTexture() {
  if (typeof document === 'undefined') return null;
  if (_texCache.has('mandala')) return _texCache.get('mandala');
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 122);
  grad.addColorStop(0, 'rgba(255, 220, 120, 0.35)');
  grad.addColorStop(0.75, 'rgba(255, 140, 24, 0.28)');
  grad.addColorStop(1, 'rgba(255, 110, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#ffae38';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 110, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 92, 0, Math.PI * 2);
  ctx.stroke();

  // Dois quadrados rotacionados em estrela octagrama
  for (const rot of [0, Math.PI / 4]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = '#ffd266';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-65, -65, 130, 130);
    ctx.restore();
  }

  // Runas radiais externas
  ctx.strokeStyle = '#ffe599';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92);
    ctx.lineTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  _texCache.set('mandala', tex);
  return tex;
}

function createSShieldTexture(primaryRed = '#dc2626', accentGold = '#facc15', bgDark = false) {
  if (typeof document === 'undefined') return null;
  const key = `sshield_tex:${primaryRed}:${accentGold}:${bgDark ? 1 : 0}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgDark ? '#0f172a' : accentGold;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = primaryRed;
  ctx.lineWidth = 18;
  ctx.strokeRect(12, 12, 232, 232);

  ctx.fillStyle = primaryRed;
  ctx.font = '900 176px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('S', 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _texCache.set(key, tex);
  return tex;
}

// =============================================================================
// Socket Normalizado em Espaço do Osso
// =============================================================================

/**
 * Cria um nó filho acoplado ao osso `boneName` cuja origem local na rest pose
 * coincide com `targetPos` (em espaço da raiz) e cujo eixo +Y aponta para cima
 * e +Z aponta para frente, compensando automaticamente Z-up e rotações de juntas.
 */
export function createNormalizedSocket(root, boneName, targetPos) {
  const bone = (boneName && root.getObjectByName(boneName)) || root;
  bone.updateMatrixWorld(true);

  const invBoneWorld = bone.matrixWorld.clone().invert();
  const targetWorld = new THREE.Matrix4().makeTranslation(targetPos[0], targetPos[1], targetPos[2]);
  const localMat = invBoneWorld.multiply(targetWorld);

  const socket = new THREE.Group();
  socket.name = `costume_socket_${boneName || 'root'}`;
  socket.userData.isCostumeSocket = true;
  localMat.decompose(socket.position, socket.quaternion, socket.scale);
  bone.add(socket);
  return socket;
}

// =============================================================================
// Montagem das Fantasias 3D dos 15 Personagens
// =============================================================================

export function attachHeroCostumeToWizardPiece(root, wizardType, heroId, colorSide, options = {}) {
  if (!root || !heroId || !heroId.startsWith('hero_')) return root;
  const anchors = PIECE_ANCHORS[wizardType] || PIECE_ANCHORS.pawn;

  // Preservar transformações externas da peça e normalizar temporariamente para rest pose
  const savedPos = root.position.clone();
  const savedQuat = root.quaternion.clone();
  const savedScale = root.scale.clone();
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  root.scale.set(1, 1, 1);
  root.updateMatrixWorld(true);

  const isDarkMirror = colorSide === 'b' && !options.isCrossUniverse;
  const spinners = [];

  const S = (slot) => {
    const a = anchors[slot];
    return a ? createNormalizedSocket(root, a.bone, a.pos) : null;
  };

  // Anel elegante na base para distinguir Brancas ('w') vs Pretas ('b') mesmo com fantasias coloridas
  const rootSocket = createNormalizedSocket(root, 'Root', [0, 0.028, 0]);
  const baseRingGeo = cachedGeo(`baseRing:${anchors.baseR.toFixed(3)}`, () =>
    new THREE.TorusGeometry(anchors.baseR, 0.015, 8, 32)
  );
  const baseRingMat = cachedMat(
    colorSide === 'w'
      ? { color: '#f1f5f9', metalness: 0.72, roughness: 0.22, emissive: '#e2e8f0', emissiveIntensity: 0.12 }
      : { color: '#3b3328', metalness: 0.78, roughness: 0.28, emissive: '#111318', emissiveIntensity: 0.05 }
  );
  addPart(rootSocket, baseRingGeo, baseRingMat, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);

  const hR = anchors.head.r;
  const hFZ = anchors.head.frontZ;
  const hTY = anchors.head.topY;
  const cS = anchors.chest.scale;
  const wR = anchors.waist.r;
  const rS = anchors.handR.scale;
  const lS = anchors.handL.scale;
  const capeLen = anchors.back.capeLen;
  const capeW = anchors.back.capeW;

  // Materiais comuns reutilizados
  const whiteGlow = cachedMat({ color: '#ffffff', emissive: '#f8fafc', emissiveIntensity: 1.5, roughness: 0.15 });
  const darkSlate = cachedMat({ color: '#111318', metalness: 0.55, roughness: 0.28 });
  const brightGold = cachedMat({ color: '#f5c451', metalness: 0.88, roughness: 0.18, clearcoat: 0.45 });
  const brightSilver = cachedMat({ color: '#e2e8f0', metalness: 0.90, roughness: 0.16, clearcoat: 0.4 });
  const crimsonMat = cachedMat({ color: '#b91c1c', metalness: 0.28, roughness: 0.45, side: THREE.DoubleSide });
  const darkCapeMat = cachedMat({ color: '#14171f', metalness: 0.18, roughness: 0.58, side: THREE.DoubleSide });

  if (heroId === 'hero_ironman') {
    const head = S('head');
    const chest = S('chest');
    const back = S('back');
    const handR = S('handR');
    const handL = S('handL');

    const armorAccent = isDarkMirror ? brightSilver : brightGold;
    const armorBody = cachedMat({
      color: isDarkMirror ? '#334155' : '#991b1b',
      metalness: 0.82,
      roughness: 0.22,
      clearcoat: 0.65,
    });
    const arcGlow = cachedMat({
      color: isDarkMirror ? '#fecdd3' : '#e0f2fe',
      emissive: isDarkMirror ? '#f43f5e' : '#38bdf8',
      emissiveIntensity: 1.85,
      roughness: 0.1,
    });

    // Faceplate curvado + olhos fenda + crista
    addPart(head, cachedGeo('cyl16', () => new THREE.CylinderGeometry(1, 0.92, 1, 14, 1, true, -0.78, 1.56)), armorAccent, [0, 0.01, hFZ * 0.08], [0, 0, 0], [hR * 1.02, hR * 1.35, hR * 1.02]);
    addPart(head, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), arcGlow, [-hR * 0.34, 0.03 * hR * 7, hFZ * 0.96], [0, 0, -0.14], [hR * 0.34, hR * 0.12, 0.03]);
    addPart(head, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), arcGlow, [hR * 0.34, 0.03 * hR * 7, hFZ * 0.96], [0, 0, 0.14], [hR * 0.34, hR * 0.12, 0.03]);
    addPart(head, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), armorBody, [0, hTY * 0.82, hFZ * 0.25], [-0.2, 0, 0], [hR * 0.24, hR * 0.35, hR * 0.72]);

    // Reator Arc no peito
    const arcRingGeo = cachedGeo('arcRing', () => new THREE.TorusGeometry(0.068, 0.015, 10, 20));
    const arcCoreGeo = cachedGeo('arcCore', () => new THREE.CylinderGeometry(0.048, 0.048, 0.022, 16));
    addPart(chest, arcRingGeo, armorAccent, [0, 0, 0.01], [0, 0, 0], [cS, cS, cS]);
    addPart(chest, arcCoreGeo, arcGlow, [0, 0, 0.015], [Math.PI / 2, 0, 0], [cS, cS, cS]);

    // Asas estabilizadoras / nano-wings nas costas
    const wingBlade = cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1));
    for (const s of [-1, 1]) {
      addPart(back, wingBlade, armorBody, [s * capeW * 0.42, 0.04, -0.07], [0.22, -s * 0.25, -s * 0.52], [0.06, capeLen * 0.55, 0.16]);
      addPart(back, wingBlade, armorAccent, [s * capeW * 0.56, 0.08, -0.10], [0.22, -s * 0.25, -s * 0.52], [0.03, capeLen * 0.42, 0.08]);
      addPart(back, cachedGeo('sph8', () => new THREE.SphereGeometry(1, 10, 10)), arcGlow, [s * capeW * 0.24, -0.04, -0.06], [0, 0, 0], [0.038, 0.038, 0.038], false);
    }

    // Repulsores nas palmas
    const repGeo = cachedGeo('sph8', () => new THREE.SphereGeometry(1, 10, 10));
    addPart(handR, repGeo, arcGlow, [0, -0.02, 0.05 * rS], [0, 0, 0], [0.048 * rS, 0.048 * rS, 0.03 * rS], false);
    addPart(handL, repGeo, arcGlow, [0, -0.02, 0.05 * lS], [0, 0, 0], [0.048 * lS, 0.048 * lS, 0.03 * lS], false);
  } else if (heroId === 'hero_scarlet') {
    const head = S('head');
    const chest = S('chest');
    const back = S('back');
    const handR = S('handR');
    const handL = S('handL');

    const chaosRed = cachedMat({
      color: isDarkMirror ? '#9f1239' : '#e11d48',
      metalness: 0.45,
      roughness: 0.24,
      emissive: '#be123c',
      emissiveIntensity: 0.55,
    });
    const chaosGlow = cachedMat({
      color: '#fda4af',
      emissive: '#ff1e56',
      emissiveIntensity: 1.9,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const scarletCape = cachedMat({
      color: isDarkMirror ? '#3b0722' : '#881337',
      roughness: 0.48,
      metalness: 0.12,
      side: THREE.DoubleSide,
    });

    // Tiara de Sokovia em pontas curvas frontais
    addPart(head, cachedGeo('tor16', () => new THREE.TorusGeometry(1, 0.08, 8, 20, Math.PI * 1.2)), chaosRed, [0, hTY * 0.45, 0], [Math.PI / 2, 0, -Math.PI * 0.1], [hR * 1.03, hR * 1.03, hR]);
    for (const side of [-1, 1]) {
      addPart(head, cachedGeo('cone4', () => new THREE.ConeGeometry(1, 1, 5)), chaosRed, [side * hR * 0.58, hTY * 1.15, hFZ * 0.72], [0.22, 0, -side * 0.28], [hR * 0.28, hTY * 1.35, hR * 0.16]);
    }
    addPart(head, cachedGeo('oct', () => new THREE.OctahedronGeometry(1, 0)), chaosGlow, [0, hTY * 0.58, hFZ * 0.98], [0, 0, 0], [hR * 0.16, hR * 0.24, 0.04], false);

    // Gema do Caos no peito + capa escarlate
    addPart(chest, cachedGeo('oct', () => new THREE.OctahedronGeometry(0.052, 0)), chaosGlow, [0, 0, 0.02], [0, 0, 0], [cS, cS * 1.35, cS * 0.6], false);
    addPart(back, createFlowingCapeGeo(capeW * 0.92, capeW * 1.38, capeLen, 0.18, false), scarletCape, [0, 0.03, -0.02]);

    // 2 Esferas de Magia do Caos giratórias nas mãos
    const orbGeo = cachedGeo('sph12', () => new THREE.SphereGeometry(0.055, 14, 14));
    const ringGeo = cachedGeo('chaosRing', () => new THREE.TorusGeometry(0.092, 0.011, 8, 22));
    for (const [hand, sc, spd] of [[handR, rS, 1.8], [handL, lS, -2.1]]) {
      const grp = new THREE.Group();
      grp.scale.setScalar(sc);
      addPart(grp, orbGeo, chaosGlow, [0, 0.04, 0.06], [0, 0, 0], [1, 1, 1], false);
      addPart(grp, ringGeo, chaosGlow, [0, 0.04, 0.06], [Math.PI / 3, 0.3, 0], [1, 1, 1], false);
      addPart(grp, ringGeo, chaosRed, [0, 0.04, 0.06], [-Math.PI / 3, -0.3, 0], [0.85, 0.85, 0.85], false);
      hand.add(grp);
      spinners.push({ obj: grp, axis: 'y', speed: spd });
    }
  } else if (heroId === 'hero_thor') {
    const head = S('head');
    const chest = S('chest');
    const back = S('back');
    const handR = S('handR');

    const armorTrim = isDarkMirror ? cachedMat({ color: '#b45309', metalness: 0.86, roughness: 0.24 }) : brightGold;
    const uruGlow = cachedMat({
      color: '#bae6fd',
      emissive: isDarkMirror ? '#0284c7' : '#38bdf8',
      emissiveIntensity: 1.5,
      roughness: 0.14,
    });
    const thorCape = isDarkMirror ? darkCapeMat : crimsonMat;

    // Elmo alado asgardiano
    addPart(head, cachedGeo('tor16', () => new THREE.TorusGeometry(1, 0.09, 8, 24)), armorTrim, [0, hTY * 0.42, 0], [Math.PI / 2, 0, 0], [hR * 1.04, hR * 1.04, hR * 0.9]);
    for (const s of [-1, 1]) {
      addPart(head, createWingGeo(s, hR * 7.8), brightSilver, [s * hR * 1.32, hTY * 0.88, -0.02], [0, -s * 0.25, -s * 0.12]);
    }

    // 4 Discos metálicos no peitoral + fechos e capa vermelha real
    const discGeo = cachedGeo('disc', () => new THREE.CylinderGeometry(0.038, 0.038, 0.016, 16));
    for (const [dx, dy] of [[-0.068, 0.048], [0.068, 0.048], [-0.056, -0.042], [0.056, -0.042]]) {
      addPart(chest, discGeo, brightSilver, [dx * cS, dy * cS, 0.01], [Math.PI / 2, 0, 0], [cS, cS, cS]);
    }
    addPart(back, createFlowingCapeGeo(capeW, capeW * 1.48, capeLen, 0.2, false), thorCape, [0, 0.04, -0.015]);
    for (const s of [-1, 1]) {
      addPart(chest, discGeo, armorTrim, [s * 0.125 * cS, 0.09 * cS, -0.02], [Math.PI / 2, 0, 0], [cS * 0.9, cS * 0.9, cS * 0.9]);
    }

    // Mjolnir na mão direita
    const mjGroup = new THREE.Group();
    mjGroup.scale.setScalar(rS);
    mjGroup.position.set(0.04 * rS, 0.08 * rS, 0.14 * rS);
    mjGroup.rotation.set(0.35, 0, -0.18);
    const leatherMat = cachedMat({ color: '#5c3a21', roughness: 0.72, metalness: 0.05 });
    addPart(mjGroup, cachedGeo('mjHead', () => new THREE.BoxGeometry(0.18, 0.115, 0.115)), brightSilver, [0, 0.14, 0]);
    addPart(mjGroup, cachedGeo('mjRune', () => new THREE.BoxGeometry(0.186, 0.035, 0.035)), uruGlow, [0, 0.14, 0], [0, 0, 0], [1, 1, 1], false);
    addPart(mjGroup, cachedGeo('mjHandle', () => new THREE.CylinderGeometry(0.02, 0.022, 0.25, 10)), leatherMat, [0, -0.02, 0]);
    addPart(mjGroup, cachedGeo('mjPommel', () => new THREE.CylinderGeometry(0.028, 0.028, 0.025, 10)), armorTrim, [0, -0.145, 0]);
    handR.add(mjGroup);
  } else if (heroId === 'hero_strange') {
    const chest = S('chest');
    const back = S('back');
    const waist = S('waist');
    const handR = S('handR');
    const handL = S('handL');

    const timeGreen = cachedMat({ color: '#4ade80', emissive: '#22c55e', emissiveIntensity: 1.85, roughness: 0.1 });
    const cloakRed = cachedMat({
      color: isDarkMirror ? '#4c1d95' : '#b91c1c',
      roughness: 0.48,
      metalness: 0.12,
      side: THREE.DoubleSide,
    });
    const cloakTrim = isDarkMirror ? cachedMat({ color: '#a855f7', metalness: 0.75, roughness: 0.24, side: THREE.DoubleSide }) : brightGold;

    // Olho de Agamotto no peito
    addPart(chest, cachedGeo('eyeFrame', () => new THREE.TorusGeometry(0.056, 0.015, 10, 20)), brightGold, [0, 0.01, 0.015], [0, 0, 0], [cS, cS * 0.78, cS]);
    addPart(chest, cachedGeo('eyeGem', () => new THREE.OctahedronGeometry(0.032, 0)), timeGreen, [0, 0.01, 0.022], [0, 0, 0], [cS, cS * 0.9, cS * 0.6], false);

    // Faixa na cintura
    addPart(waist, cachedGeo('tor24', () => new THREE.TorusGeometry(1, 0.08, 8, 24)), brightGold, [0, 0, 0], [Math.PI / 2, 0, 0], [wR * 1.03, wR * 1.03, wR]);

    // Manto da Levitação com gola alta icônica
    addPart(back, createFlowingCapeGeo(capeW * 1.05, capeW * 1.5, capeLen, 0.22, false), cloakRed, [0, 0.04, -0.01]);
    const collarGeo = cachedGeo('collar', () => new THREE.CylinderGeometry(1.18, 0.92, 1, 16, 1, true, Math.PI * 0.45, Math.PI * 1.1));
    addPart(back, collarGeo, cloakRed, [0, 0.13, 0.04], [0, 0, 0], [capeW * 0.56, 0.24, capeW * 0.46]);
    addPart(back, cachedGeo('collarTrim', () => new THREE.TorusGeometry(1, 0.045, 8, 20, Math.PI * 1.1)), cloakTrim, [0, 0.245, 0.04], [Math.PI / 2, 0, Math.PI * 0.95], [capeW * 0.65, capeW * 0.53, 1]);

    // 2 Mandalas Místicas Douradas giratórias nas mãos
    const mandalaTex = createMandalaTexture();
    const mandalaMat = cachedMat({
      color: isDarkMirror ? '#d8b4fe' : '#ffcf66',
      emissive: isDarkMirror ? '#a855f7' : '#ff9900',
      emissiveIntensity: 1.5,
      transparent: true,
      opacity: mandalaTex ? 0.92 : 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      map: mandalaTex,
      mapKey: mandalaTex ? (isDarkMirror ? 'mandala_p' : 'mandala') : 'none',
    });
    const mandalaDisk = cachedGeo('mandalaDisk', () => new THREE.CircleGeometry(0.16, 24));
    const mandalaRim = cachedGeo('mandalaRim', () => new THREE.TorusGeometry(0.155, 0.009, 8, 24));
    for (const [hand, sc, spd] of [[handR, rS, 1.45], [handL, lS, -1.65]]) {
      const grp = new THREE.Group();
      grp.scale.setScalar(sc);
      grp.position.set(0, 0.04 * sc, 0.11 * sc);
      addPart(grp, mandalaDisk, mandalaMat, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
      addPart(grp, mandalaRim, mandalaMat, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
      hand.add(grp);
      spinners.push({ obj: grp, axis: 'z', speed: spd });
    }
  } else if (heroId === 'hero_spiderman') {
    const head = S('head');
    const chest = S('chest');
    const back = S('back');
    const horseHead = S('horseHead');

    const spFrame = darkSlate;
    const spLens = whiteGlow;
    const spiderMat = isDarkMirror ? brightSilver : darkSlate;
    const legArmor = cachedMat({
      color: isDarkMirror ? '#94a3b8' : '#eab308',
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 0.5,
    });
    const legTip = cachedMat({
      color: isDarkMirror ? '#1e293b' : '#dc2626',
      metalness: 0.78,
      roughness: 0.22,
    });

    // Lentes angulares de aranha no rosto
    const buildLenses = (target, r, fz, baseY) => {
      for (const s of [-1, 1]) {
        addPart(target, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), spFrame, [s * r * 0.42, baseY, fz * 0.94], [0, s * 0.22, -s * 0.34], [r * 0.52, r * 0.34, 0.036]);
        addPart(target, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), spLens, [s * r * 0.42, baseY, fz * 0.96], [0, s * 0.22, -s * 0.34], [r * 0.38, r * 0.21, 0.04], false);
      }
    };
    buildLenses(head, hR, hFZ, 0.03 * hR * 7);
    if (horseHead) buildLenses(horseHead, anchors.horseHead.r * 0.88, anchors.horseHead.frontZ, 0.02);

    // Emblema aranha no peito
    const spChestGrp = new THREE.Group();
    spChestGrp.position.set(0, 0, 0.015);
    createSpiderEmblem(spChestGrp, spiderMat, cS * 1.15);
    chest.add(spChestGrp);

    // 4 Patas mecânicas Iron-Spider nas costas
    const segLen = capeLen * 0.46;
    const upperGeo = cachedGeo('spUpper', () => new THREE.CylinderGeometry(0.018, 0.024, 1, 8));
    const lowerGeo = cachedGeo('spLower', () => new THREE.ConeGeometry(0.022, 1, 8));
    for (const s of [-1, 1]) {
      for (const [yOff, tiltZ, tiltX] of [[0.05, 0.85, -0.35], [-0.04, 1.32, -0.22]]) {
        const arm = new THREE.Group();
        arm.position.set(s * capeW * 0.16, yOff, -0.02);
        arm.rotation.set(tiltX, -s * 0.25, -s * tiltZ);
        addPart(arm, upperGeo, legArmor, [0, segLen * 0.5, 0], [0, 0, 0], [1, segLen, 1]);
        addPart(arm, lowerGeo, legTip, [s * 0.04, segLen * 1.28, 0.06], [0.55, 0, s * 0.65], [1, segLen * 0.95, 1]);
        back.add(arm);
      }
    }
  } else if (heroId === 'hero_cap') {
    const head = S('head');
    const chest = S('chest');
    const handL = S('handL');

    const capBlue = cachedMat({ color: isDarkMirror ? '#162238' : '#1d4ed8', metalness: 0.55, roughness: 0.26 });
    const capRed = cachedMat({ color: isDarkMirror ? '#64748b' : '#dc2626', metalness: 0.62, roughness: 0.24 });
    const capWhite = cachedMat({ color: '#f8fafc', metalness: 0.45, roughness: 0.24 });

    // Elmo com asinhas brancas laterais + letra "A" na testa
    for (const s of [-1, 1]) {
      addPart(head, createWingGeo(s, hR * 5.2), capWhite, [s * hR * 1.15, hTY * 0.65, 0.02], [0, -s * 0.2, -s * 0.15]);
    }
    const bar = cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1));
    addPart(head, bar, capWhite, [-hR * 0.11, hTY * 0.72, hFZ * 0.96], [0, 0, -0.26], [hR * 0.11, hR * 0.52, 0.025]);
    addPart(head, bar, capWhite, [hR * 0.11, hTY * 0.72, hFZ * 0.96], [0, 0, 0.26], [hR * 0.11, hR * 0.52, 0.025]);
    addPart(head, bar, capWhite, [0, hTY * 0.62, hFZ * 0.96], [0, 0, 0], [hR * 0.22, hR * 0.09, 0.025]);

    // Estrela 5 pontas + listras no peito
    addPart(chest, createStarGeo(0.056 * cS, 0.024 * cS, 5, 0.014), capWhite, [0, 0.02 * cS, 0.018]);
    for (let i = -1; i <= 1; i++) {
      addPart(chest, bar, i === 0 ? capWhite : capRed, [i * 0.036 * cS, -0.055 * cS, 0.012], [0, 0, 0], [0.026 * cS, 0.075 * cS, 0.015]);
    }

    // Escudo redondo concêntrico de Vibranium em handL
    const shGroup = new THREE.Group();
    shGroup.scale.setScalar(lS * 1.05);
    shGroup.position.set(-0.04 * lS, 0.02 * lS, 0.08 * lS);
    shGroup.rotation.set(0, -0.35, 0);
    const shDisc = (r, d) => cachedGeo(`capD:${r}:${d}`, () => new THREE.CylinderGeometry(r, r, d, 24));
    addPart(shGroup, shDisc(0.21, 0.016), capRed, [0, 0, 0], [Math.PI / 2, 0, 0]);
    addPart(shGroup, shDisc(0.165, 0.02), capWhite, [0, 0, 0.004], [Math.PI / 2, 0, 0]);
    addPart(shGroup, shDisc(0.12, 0.024), capRed, [0, 0, 0.008], [Math.PI / 2, 0, 0]);
    addPart(shGroup, shDisc(0.078, 0.028), capBlue, [0, 0, 0.012], [Math.PI / 2, 0, 0]);
    addPart(shGroup, createStarGeo(0.062, 0.026, 5, 0.014), capWhite, [0, 0, 0.024]);
    handL.add(shGroup);
  } else if (heroId === 'hero_batman') {
    const head = S('head');
    const chest = S('chest');
    const back = S('back');
    const waist = S('waist');
    const horseHead = S('horseHead');

    const cowlMat = cachedMat({ color: '#0f1117', metalness: 0.42, roughness: 0.34, clearcoat: 0.35 });
    const batBeltGold = cachedMat({ color: '#eab308', metalness: 0.88, roughness: 0.20, clearcoat: 0.4 });
    const batOvalGold = cachedMat({ color: '#facc15', metalness: 0.72, roughness: 0.24, emissive: '#ca8a04', emissiveIntensity: 0.2 });

    // Orelhas pontiagudas altas + olhos fenda brancos no capuz
    const earGeo = cachedGeo('batEar', () => new THREE.ConeGeometry(1, 1, 4));
    for (const s of [-1, 1]) {
      addPart(head, earGeo, cowlMat, [s * hR * 0.76, hTY * 1.18, -0.02], [-0.18, s * 0.25, -s * 0.06], [hR * 0.26, hTY * 1.38, hR * 0.26]);
      addPart(head, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), whiteGlow, [s * hR * 0.34, 0.025 * hR * 7, hFZ * 0.96], [0, s * 0.16, -s * 0.2], [hR * 0.32, hR * 0.11, 0.032], false);
    }
    if (horseHead) {
      const h2R = anchors.horseHead.r;
      for (const s of [-1, 1]) {
        addPart(horseHead, earGeo, cowlMat, [s * h2R * 0.65, anchors.horseHead.topY * 1.05, -0.02], [-0.15, 0, -s * 0.08], [h2R * 0.22, 0.14, h2R * 0.22]);
      }
    }

    // Bat-Símbolo 3D sobre oval dourado no peito
    addPart(chest, cachedGeo('batOval', () => new THREE.CylinderGeometry(0.082, 0.082, 0.012, 20)), batOvalGold, [0, 0, 0.01], [Math.PI / 2, 0, 0], [cS * 1.15, cS, cS * 0.72]);
    addPart(chest, createBatSymbolGeo(cS), cowlMat, [0, 0, 0.02]);

    // Cinto de utilidades dourado + cápsulas
    addPart(waist, cachedGeo('tor24', () => new THREE.TorusGeometry(1, 0.085, 8, 24)), batBeltGold, [0, 0, 0], [Math.PI / 2, 0, 0], [wR * 1.04, wR * 1.04, wR]);
    const pouchGeo = cachedGeo('pouch', () => new THREE.BoxGeometry(0.042, 0.048, 0.035));
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7, 2.6, 3.68]) {
      addPart(waist, pouchGeo, a === 0 ? batOvalGold : batBeltGold, [Math.sin(a) * wR * 1.06, 0, Math.cos(a) * wR * 1.06], [0, a, 0]);
    }

    // Capa recortada em pontas de asa de morcego
    addPart(back, createFlowingCapeGeo(capeW * 1.05, capeW * 1.62, capeLen * 1.04, 0.22, true), darkCapeMat, [0, 0.04, -0.015]);
  } else if (heroId === 'hero_wonderwoman') {
    const head = S('head');
    const chest = S('chest');
    const back = S('back');
    const waist = S('waist');
    const handL = S('handL');

    const tiaraGold = brightGold;
    const starRuby = cachedMat({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.75, metalness: 0.4, roughness: 0.2 });
    const wwCape = cachedMat({ color: isDarkMirror ? '#1e293b' : '#1e3a8a', roughness: 0.46, metalness: 0.16, side: THREE.DoubleSide });
    const lassoMat = cachedMat({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 0.9, metalness: 0.85, roughness: 0.18 });

    // Tiara dourada em V + estrela vermelha central
    addPart(head, cachedGeo('tor16', () => new THREE.TorusGeometry(1, 0.085, 8, 24)), tiaraGold, [0, hTY * 0.45, 0], [Math.PI / 2, 0, 0], [hR * 1.04, hR * 1.04, hR * 0.95]);
    addPart(head, cachedGeo('cone4', () => new THREE.ConeGeometry(1, 1, 4)), tiaraGold, [0, hTY * 0.85, hFZ * 0.96], [0.1, Math.PI / 4, 0], [hR * 0.42, hTY * 0.68, hR * 0.18]);
    addPart(head, createStarGeo(hR * 0.28, hR * 0.12, 5, 0.016), starRuby, [0, hTY * 0.62, hFZ * 1.05]);

    // Águia / Peitoral em W dourado no peito
    const bar = cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1));
    for (const s of [-1, 1]) {
      addPart(chest, bar, tiaraGold, [s * 0.052 * cS, 0.015 * cS, 0.014], [0, 0, -s * 0.45], [0.11 * cS, 0.022 * cS, 0.018]);
    }

    // Laço da Verdade pendurado na cintura
    addPart(waist, cachedGeo('lasso', () => new THREE.TorusGeometry(0.068, 0.013, 8, 20)), lassoMat, [wR * 0.96, -0.02, 0.05], [0.2, Math.PI / 2.4, 0]);

    // Escudo Amazona dourado e carmesim na mão esquerda
    const shGroup = new THREE.Group();
    shGroup.scale.setScalar(lS);
    shGroup.position.set(-0.04 * lS, 0.02 * lS, 0.08 * lS);
    shGroup.rotation.set(0, -0.35, 0);
    addPart(shGroup, cachedGeo('wwSh1', () => new THREE.CylinderGeometry(0.20, 0.20, 0.018, 24)), tiaraGold, [0, 0, 0], [Math.PI / 2, 0, 0]);
    addPart(shGroup, cachedGeo('wwSh2', () => new THREE.CylinderGeometry(0.15, 0.15, 0.022, 24)), crimsonMat, [0, 0, 0.004], [Math.PI / 2, 0, 0]);
    addPart(shGroup, createStarGeo(0.072, 0.03, 5, 0.016), tiaraGold, [0, 0, 0.022]);
    handL.add(shGroup);

    // Capa curta real azul-marinho
    addPart(back, createFlowingCapeGeo(capeW * 0.92, capeW * 1.25, capeLen * 0.78, 0.17, false), wwCape, [0, 0.03, -0.015]);
  } else if (heroId === 'hero_superman') {
    const head = S('head');
    const chest = S('chest');
    const back = S('back');
    const waist = S('waist');

    const supRed = isDarkMirror
      ? cachedMat({ color: '#e2e8f0', metalness: 0.88, roughness: 0.16 })
      : cachedMat({ color: '#dc2626', metalness: 0.35, roughness: 0.28, clearcoat: 0.45 });
    const supGold = isDarkMirror ? brightSilver : brightGold;
    const supCape = isDarkMirror ? darkCapeMat : crimsonMat;

    // Crista frontal estilizada + brilho rubi sutil nos olhos no modo escuro
    addPart(head, cachedGeo('hairCurl', () => new THREE.TorusGeometry(hR * 0.28, hR * 0.08, 8, 12, Math.PI * 1.2)), darkSlate, [0, hTY * 0.62, hFZ * 0.92], [0.2, 0, Math.PI * 0.65]);
    if (isDarkMirror) {
      const heatGlow = cachedMat({ color: '#fecaca', emissive: '#ef4444', emissiveIntensity: 1.7 });
      for (const s of [-1, 1]) {
        addPart(head, cachedGeo('sph8', () => new THREE.SphereGeometry(1, 8, 8)), heatGlow, [s * hR * 0.32, 0.02 * hR * 7, hFZ * 0.96], [0, 0, 0], [hR * 0.12, hR * 0.09, 0.025], false);
      }
    }

    // Grande Escudo Pentagonal "S" no peito (com CanvasTexture nítida no navegador)
    const sTex = createSShieldTexture(isDarkMirror ? '#1e293b' : '#dc2626', isDarkMirror ? '#e2e8f0' : '#facc15', isDarkMirror);
    const sFaceMat = cachedMat({
      color: '#ffffff',
      metalness: 0.45,
      roughness: 0.22,
      map: sTex,
      mapKey: sTex ? (isDarkMirror ? 's_dark' : 's_classic') : 'none',
    });
    addPart(chest, createSShieldGeo(cS * 1.15), supRed, [0, 0, 0.014]);
    addPart(chest, cachedGeo('sPlate', () => new THREE.CylinderGeometry(0.068, 0.068, 0.012, 5)), sFaceMat, [0, 0.004 * cS, 0.024], [Math.PI / 2, Math.PI, 0], [cS * 1.05, cS, cS * 0.92]);

    // Cinto vermelho/dourado + capa longa vermelha (ou preta no Solar Black)
    addPart(waist, cachedGeo('tor24', () => new THREE.TorusGeometry(1, 0.075, 8, 24)), supRed, [0, 0, 0], [Math.PI / 2, 0, 0], [wR * 1.03, wR * 1.03, wR]);
    addPart(waist, cachedGeo('buckle', () => new THREE.BoxGeometry(0.09, 0.055, 0.04)), supGold, [0, 0, wR * 1.04]);
    addPart(back, createFlowingCapeGeo(capeW, capeW * 1.52, capeLen * 1.04, 0.21, false), supCape, [0, 0.04, -0.015]);
  } else if (heroId === 'hero_greenlantern') {
    const head = S('head');
    const chest = S('chest');
    const handR = S('handR');
    const handL = S('handL');

    const glGreen = cachedMat({ color: '#10b981', metalness: 0.55, roughness: 0.2 });
    const glNeon = cachedMat({ color: '#a7f3d0', emissive: '#22ff77', emissiveIntensity: 1.85, roughness: 0.1 });
    const glConstruct = cachedMat({
      color: '#4ade80',
      emissive: '#16a34a',
      emissiveIntensity: 1.45,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const whiteMat = cachedMat({ color: '#f8fafc', roughness: 0.25, metalness: 0.15 });

    // Máscara dominó esmeralda + olhos brancos emissivos
    addPart(head, cachedGeo('glMask', () => new THREE.BoxGeometry(1, 1, 1)), glGreen, [0, 0.02 * hR * 7, hFZ * 0.88], [0, 0, 0], [hR * 1.48, hR * 0.34, hR * 0.42]);
    for (const s of [-1, 1]) {
      addPart(head, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), whiteGlow, [s * hR * 0.33, 0.025 * hR * 7, hFZ * 0.99], [0, s * 0.15, -s * 0.1], [hR * 0.28, hR * 0.11, 0.028], false);
    }

    // Emblema da Tropa dos Lanternas Verdes no peito
    addPart(chest, cachedGeo('glDisc', () => new THREE.CylinderGeometry(0.072, 0.072, 0.014, 20)), whiteMat, [0, 0, 0.012], [Math.PI / 2, 0, 0], [cS, cS, cS]);
    addPart(chest, cachedGeo('glRing', () => new THREE.TorusGeometry(0.036, 0.011, 8, 20)), glNeon, [0, 0, 0.022], [0, 0, 0], [cS, cS, cS], false);
    for (const dy of [-0.042, 0.042]) {
      addPart(chest, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), glNeon, [0, dy * cS, 0.022], [0, 0, 0], [0.082 * cS, 0.015 * cS, 0.012], false);
    }

    // Lanterna de Oa em handR + Escudo de Construto giratório em handL
    const lanGrp = new THREE.Group();
    lanGrp.scale.setScalar(rS);
    lanGrp.position.set(0.02 * rS, 0.02 * rS, 0.10 * rS);
    addPart(lanGrp, cachedGeo('glLanB', () => new THREE.CylinderGeometry(0.065, 0.078, 0.13, 12)), glGreen, [0, 0, 0]);
    addPart(lanGrp, cachedGeo('glLanCore', () => new THREE.CylinderGeometry(0.048, 0.048, 0.075, 12)), glNeon, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
    handR.add(lanGrp);

    const conGrp = new THREE.Group();
    conGrp.scale.setScalar(lS);
    conGrp.position.set(-0.04 * lS, 0.02 * lS, 0.10 * lS);
    addPart(conGrp, cachedGeo('glConD', () => new THREE.CircleGeometry(0.175, 24)), glConstruct, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
    addPart(conGrp, cachedGeo('glConR', () => new THREE.TorusGeometry(0.17, 0.012, 8, 24)), glNeon, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
    handL.add(conGrp);
    spinners.push({ obj: conGrp, axis: 'z', speed: 1.5 });
  } else if (heroId === 'hero_flash') {
    const head = S('head');
    const chest = S('chest');
    const back = S('back');
    const waist = S('waist');
    const horseHead = S('horseHead');

    const boltGold = cachedMat({
      color: '#facc15',
      emissive: isDarkMirror ? '#ef4444' : '#eab308',
      emissiveIntensity: 1.15,
      metalness: 0.78,
      roughness: 0.18,
    });
    const whiteMat = cachedMat({ color: '#f8fafc', roughness: 0.22, metalness: 0.1 });

    // Asinhas de raio douradas laterais na cabeça
    const earBolt = createLightningBoltGeo(hR * 8.2, 0.014);
    for (const s of [-1, 1]) {
      addPart(head, earBolt, boltGold, [s * hR * 1.14, hTY * 0.55, -0.02], [-0.15, s * Math.PI * 0.42, -s * 0.18]);
    }
    if (horseHead) {
      const h2Bolt = createLightningBoltGeo(anchors.horseHead.r * 6.5, 0.012);
      for (const s of [-1, 1]) {
        addPart(horseHead, h2Bolt, boltGold, [s * anchors.horseHead.r * 1.08, 0.04, 0], [-0.2, s * Math.PI * 0.42, 0]);
      }
    }

    // Disco branco + raio dourado no peito
    addPart(chest, cachedGeo('flDisc', () => new THREE.CylinderGeometry(0.074, 0.074, 0.014, 20)), whiteMat, [0, 0, 0.012], [Math.PI / 2, 0, 0], [cS, cS, cS]);
    addPart(chest, createLightningBoltGeo(cS * 0.85, 0.016), boltGold, [0, 0, 0.024]);

    // Cinto de raio + 2 rastros da Speed Force nas costas
    addPart(waist, cachedGeo('tor24', () => new THREE.TorusGeometry(1, 0.07, 8, 24)), boltGold, [0, 0, 0], [Math.PI / 2, 0, 0], [wR * 1.03, wR * 1.03, wR]);
    const trailGeo = createLightningBoltGeo(capeLen * 2.4, 0.014);
    for (const s of [-1, 1]) {
      addPart(back, trailGeo, boltGold, [s * capeW * 0.28, -capeLen * 0.16, -0.11], [-0.42, s * 0.18, s * 0.22], [0.85, 1.05, 1], false);
    }
  } else if (heroId === 'hero_aquaman') {
    const head = S('head');
    const chest = S('chest');
    const back = S('back');
    const waist = S('waist');
    const handR = S('handR');

    const aqGold = brightGold;
    const aqTeal = cachedMat({
      color: isDarkMirror ? '#0d9488' : '#0f766e',
      emissive: '#14b8a6',
      emissiveIntensity: 0.35,
      metalness: 0.72,
      roughness: 0.22,
    });

    // Coroa Atlante dourada de 3 pontas
    addPart(head, cachedGeo('tor16', () => new THREE.TorusGeometry(1, 0.085, 8, 24)), aqGold, [0, hTY * 0.45, 0], [Math.PI / 2, 0, 0], [hR * 1.04, hR * 1.04, hR]);
    for (const [dx, sy] of [[0, 1.0], [-0.55, 0.75], [0.55, 0.75]]) {
      addPart(head, cachedGeo('cone4', () => new THREE.ConeGeometry(1, 1, 4)), aqGold, [dx * hR, hTY * (0.48 + sy * 0.55), hFZ * 0.85], [0.12, 0, -dx * 0.35], [hR * 0.22, hTY * sy, hR * 0.14]);
    }

    // Fivela atlante + ombreiras escamadas
    addPart(waist, cachedGeo('tor24', () => new THREE.TorusGeometry(1, 0.078, 8, 24)), aqGold, [0, 0, 0], [Math.PI / 2, 0, 0], [wR * 1.04, wR * 1.04, wR]);
    addPart(chest, cachedGeo('aqBuckle', () => new THREE.ConeGeometry(0.055, 0.11, 4)), aqGold, [0, 0, 0.016], [0, Math.PI / 4, 0], [cS, cS, cS * 0.5]);
    for (const s of [-1, 1]) {
      addPart(back, createWingGeo(s, capeW * 1.1), aqTeal, [s * capeW * 0.26, 0.05, -0.05], [-0.3, -s * 0.3, -s * 0.4]);
    }

    // Tridente Dourado de Poseidon na mão direita
    const triGrp = new THREE.Group();
    triGrp.scale.setScalar(rS);
    triGrp.position.set(0.05 * rS, 0.12 * rS, 0.12 * rS);
    triGrp.rotation.set(0.18, 0, -0.1);
    addPart(triGrp, cachedGeo('triShaft', () => new THREE.CylinderGeometry(0.016, 0.018, 0.92, 10)), aqGold, [0, 0.10, 0]);
    addPart(triGrp, cachedGeo('triCross', () => new THREE.BoxGeometry(0.18, 0.025, 0.025)), aqGold, [0, 0.54, 0]);
    addPart(triGrp, cachedGeo('triMid', () => new THREE.ConeGeometry(0.024, 0.17, 6)), aqGold, [0, 0.63, 0]);
    for (const s of [-1, 1]) {
      addPart(triGrp, cachedGeo('triSide', () => new THREE.ConeGeometry(0.018, 0.13, 6)), aqGold, [s * 0.075, 0.60, 0]);
    }
    handR.add(triGrp);
  } else if (heroId === 'hero_wolverine') {
    const head = S('head');
    const handR = S('handR');
    const handL = S('handL');

    const wolvMask = cachedMat({ color: '#0f172a', metalness: 0.42, roughness: 0.28 });
    const wolvYellow = cachedMat({ color: '#eab308', metalness: 0.4, roughness: 0.26 });

    // Abas laterais pretas icônicas da máscara
    const finGeo = cachedGeo('wolvFin', () => new THREE.BoxGeometry(1, 1, 1));
    for (const s of [-1, 1]) {
      addPart(head, finGeo, wolvMask, [s * hR * 0.95, hTY * 0.72, hFZ * 0.18], [-0.42, s * 0.22, -s * 0.48], [hR * 0.28, hTY * 1.15, hR * 0.52]);
      addPart(head, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), whiteGlow, [s * hR * 0.34, 0.02 * hR * 7, hFZ * 0.96], [0, s * 0.15, -s * 0.2], [hR * 0.32, hR * 0.11, 0.032], false);
    }
    addPart(head, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), wolvYellow, [0, hTY * 0.45, hFZ * 0.85], [0, 0, 0], [hR * 0.45, hR * 0.25, 0.04]);

    // 3 Garras de Adamantium em cada mão
    const clawGeo = cachedGeo('adamClaw', () => new THREE.BoxGeometry(0.012, 0.018, 0.28));
    for (const [hand, sc] of [[handR, rS], [handL, lS]]) {
      for (const ox of [-0.035, 0, 0.035]) {
        addPart(hand, clawGeo, brightSilver, [ox * sc, 0.0, 0.16 * sc], [0.22, 0, 0], [sc, sc, sc]);
      }
    }
  } else if (heroId === 'hero_panther') {
    const head = S('head');
    const chest = S('chest');

    const pantherBody = cachedMat({ color: '#11131a', metalness: 0.72, roughness: 0.22 });
    const kineticPurple = cachedMat({ color: '#d8b4fe', emissive: '#9333ea', emissiveIntensity: 1.4, roughness: 0.16 });

    // Orelhas pontudas de pantera + olhos roxo-cinético
    const pEar = cachedGeo('pEar', () => new THREE.ConeGeometry(1, 1, 4));
    for (const s of [-1, 1]) {
      addPart(head, pEar, pantherBody, [s * hR * 0.72, hTY * 0.95, 0.02], [-0.1, 0, -s * 0.22], [hR * 0.28, hTY * 0.72, hR * 0.28]);
      addPart(head, cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)), kineticPurple, [s * hR * 0.34, 0.02 * hR * 7, hFZ * 0.96], [0, s * 0.18, -s * 0.24], [hR * 0.3, hR * 0.1, 0.032], false);
    }

    // Colar de dentes/garras de Vibranium prateadas ao redor do peito
    const fangGeo = cachedGeo('fang', () => new THREE.ConeGeometry(0.015, 0.055, 5));
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.22;
      addPart(chest, fangGeo, brightSilver, [Math.sin(a) * 0.12 * cS, (0.08 - Math.abs(i) * 0.012) * cS, (Math.cos(a) - 0.88) * 0.12 * cS + 0.015], [Math.PI * 0.88, 0, -a * 0.5], [cS, cS, cS]);
    }
  } else if (heroId === 'hero_joker') {
    const head = S('head');
    const chest = S('chest');

    const jokerPurple = cachedMat({ color: '#6b21a8', metalness: 0.25, roughness: 0.42 });
    const jokerGreen = cachedMat({ color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 0.45, roughness: 0.35 });
    const jokerRed = cachedMat({ color: '#dc2626', emissive: '#b91c1c', emissiveIntensity: 0.4, roughness: 0.28 });

    // Cartola roxa inclinada com fita verde
    const hat = new THREE.Group();
    hat.position.set(0.02 * hR, hTY * 0.72, 0);
    hat.rotation.set(-0.08, 0, -0.14);
    addPart(hat, cachedGeo('hatBrim', () => new THREE.CylinderGeometry(hR * 1.45, hR * 1.45, 0.024, 20)), jokerPurple, [0, 0, 0]);
    addPart(hat, cachedGeo('hatBand', () => new THREE.CylinderGeometry(hR * 0.96, hR * 0.96, 0.042, 20)), jokerGreen, [0, 0.032, 0]);
    addPart(hat, cachedGeo('hatCrown', () => new THREE.CylinderGeometry(hR * 1.04, hR * 0.88, hTY * 1.1, 20)), jokerPurple, [0, 0.03 + hTY * 0.55, 0]);
    head.add(hat);

    // Sorriso escarlate + gravata borboleta + flor verde na lapela
    addPart(head, cachedGeo('smile', () => new THREE.TorusGeometry(hR * 0.36, hR * 0.06, 8, 14, Math.PI * 0.9)), jokerRed, [0, -0.04 * hR * 6, hFZ * 0.94], [0, 0, Math.PI * 1.05]);
    for (const s of [-1, 1]) {
      addPart(chest, cachedGeo('bow', () => new THREE.ConeGeometry(0.038, 0.062, 4)), jokerPurple, [s * 0.035 * cS, 0.03 * cS, 0.015], [0, 0, s * Math.PI / 2], [cS, cS, cS * 0.5]);
    }
    addPart(chest, cachedGeo('flower', () => new THREE.CylinderGeometry(0.032, 0.032, 0.014, 7)), jokerGreen, [-0.08 * cS, 0.01 * cS, 0.015], [Math.PI / 2, 0, 0], [cS, cS, cS]);
  }

  // Restaurar transformações originais do grupo da peça
  root.position.copy(savedPos);
  root.quaternion.copy(savedQuat);
  root.scale.copy(savedScale);
  root.updateMatrixWorld(true);

  if (spinners.length > 0) {
    root.userData.onTickCostume = (dt) => {
      for (let i = 0; i < spinners.length; i++) {
        const sp = spinners[i];
        sp.obj.rotation[sp.axis] += sp.speed * dt;
      }
    };
  }

  return root;
}
