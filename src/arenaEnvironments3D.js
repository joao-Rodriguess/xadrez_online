import * as THREE from 'three';

export const FLOOR_Y = -2.28;
export const ALTAR_TOP_Y = -0.14;

export const GRAND_ARENA_IDS = [
  'arena_colosseum',
  'arena_olympus',
  'arena_volcano',
  'arena_cyber',
  'arena_cosmos',
];

const _arenaCache = new Map();
const _texCache = new Map();
const _geoCache = new Map();
const _matCache = new Map();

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
  const roughness = Number(spec.roughness ?? 0.5).toFixed(2);
  const emissive = spec.emissive || '#000000';
  const emissiveIntensity = Number(spec.emissiveIntensity ?? 0).toFixed(2);
  const clearcoat = Number(spec.clearcoat ?? 0.05).toFixed(2);
  const side = spec.side ?? THREE.FrontSide;
  const transparent = Boolean(spec.transparent);
  const opacity = Number(spec.opacity ?? 1).toFixed(2);
  const depthWrite = spec.depthWrite ?? !transparent;
  const blending = spec.blending ?? THREE.NormalBlending;
  const fog = spec.fog ?? true;
  const mapKey = spec.mapKey || 'none';

  const key = `${color}|${metalness}|${roughness}|${emissive}|${emissiveIntensity}|${clearcoat}|${side}|${transparent}|${opacity}|${depthWrite}|${blending}|${fog}|${mapKey}`;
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
    fog,
    map: spec.map || null,
  });
  _matCache.set(key, mat);
  return mat;
}

// Deterministic PRNG for clean repeatable worlds
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// =============================================================================
// Shared Sky, PMREM, Procedural Textures, Altar, Braziers & Lights
// =============================================================================

function createSkyDome({
  topColor = '#0c1445',
  midColor = '#4a3560',
  horizonColor = '#f49048',
  bottomColor = '#1c1122',
  sunDir = [0, 0.25, -1],
  sunColor = '#ffdd99',
  sunSize = 0.04,
  nebula = 0.0,
}) {
  const dirVec = new THREE.Vector3(sunDir[0], sunDir[1], sunDir[2]).normalize();
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(topColor) },
      uMid: { value: new THREE.Color(midColor) },
      uHorizon: { value: new THREE.Color(horizonColor) },
      uBottom: { value: new THREE.Color(bottomColor) },
      uSunDir: { value: dirVec },
      uSunColor: { value: new THREE.Color(sunColor) },
      uSunSize: { value: sunSize },
      uNebula: { value: nebula },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uBottom;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunSize;
      uniform float uNebula;
      varying vec3 vWorldDir;

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = d.y;
        vec3 col;
        if (h >= 0.0) {
          float tMid = smoothstep(0.0, 0.26, h);
          float tTop = smoothstep(0.22, 0.88, h);
          col = mix(uHorizon, uMid, tMid);
          col = mix(col, uTop, tTop);
        } else {
          float tBot = smoothstep(0.0, 0.35, -h);
          col = mix(uHorizon, uBottom, tBot);
        }

        if (uNebula > 0.01) {
          float band1 = sin(d.x * 5.2 + d.z * 3.8 + d.y * 6.0) * 0.5 + 0.5;
          float band2 = cos(d.z * 7.1 - d.x * 4.4 + d.y * 3.0) * 0.5 + 0.5;
          float neb = pow(band1 * band2, 1.6) * smoothstep(-0.2, 0.7, h) * uNebula;
          col += vec3(0.35, 0.16, 0.62) * neb + vec3(0.08, 0.42, 0.65) * neb * band2;
        }

        if (uSunSize > 0.0001) {
          float sunDot = max(0.0, dot(d, normalize(uSunDir)));
          float halo = pow(sunDot, 12.0) * 0.45 + pow(sunDot, 64.0) * 0.65;
          float disc = smoothstep(1.0 - uSunSize * 0.25, 1.0 - uSunSize * 0.08, sunDot);
          col += uSunColor * (halo + disc * 1.45);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const geo = cachedGeo('skyDome280', () => new THREE.SphereGeometry(280, 32, 24));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  return mesh;
}

function createArenaPMREM(renderer, cfg) {
  if (!renderer) return null;
  const pmremGen = new THREE.PMREMGenerator(renderer);
  pmremGen.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(cfg.bg);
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
  addPanel(cfg.top, 2.2, [0, 12, 0], [16, 1.2, 16]);
  addPanel(cfg.front, 2.0, [0, 5, -12], [12, 5, 1.5]);
  addPanel(cfg.back, 1.6, [0, 5, 12], [12, 5, 1.5]);
  addPanel(cfg.side, 1.5, [-11, 4, 0], [1.5, 5, 14]);
  addPanel(cfg.side, 1.5, [11, 4, 0], [1.5, 5, 14]);
  addPanel(cfg.accent, 2.4, [0, 1.8, -6], [4, 2.4, 4]);
  addPanel(cfg.floor, 1.0, [0, -5, 0], [18, 1, 18]);

  const rt = pmremGen.fromScene(envScene, 0.04);
  boxGeo.dispose();
  tempMats.forEach((m) => m.dispose());
  pmremGen.dispose();
  return rt.texture;
}

function createStoneTexture(baseHex, lineHex, variant = 'blocks', repeatX = 1, repeatY = 1) {
  if (typeof document === 'undefined') return null;
  const key = `stone:${baseHex}:${lineHex}:${variant}:${repeatX}:${repeatY}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const rng = mulberry32(42 + variant.length * 13);

  if (variant === 'blocks') {
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 2;
    const rows = 8;
    const rowH = 256 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(0, y, 256, rowH);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
      const offset = (r % 2) * 32;
      for (let x = offset; x < 256; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + rowH);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)';
      ctx.fillRect(rng() * 252, rng() * 252, 4, 3);
    }
  } else if (variant === 'marble') {
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      ctx.globalAlpha = 0.12 + rng() * 0.14;
      ctx.beginPath();
      const y0 = rng() * 256;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(85, rng() * 256, 170, rng() * 256, 256, rng() * 256);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (variant === 'sand') {
    for (let i = 0; i < 520; i++) {
      ctx.fillStyle = i % 3 === 0 ? lineHex : 'rgba(255,244,214,0.09)';
      ctx.globalAlpha = 0.18;
      ctx.fillRect(rng() * 254, rng() * 254, 3 + rng() * 5, 2);
    }
    ctx.globalAlpha = 1;
  } else if (variant === 'tech') {
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 64) {
      ctx.globalAlpha = 0.32;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.14;
    for (let i = 32; i < 256; i += 64) {
      ctx.strokeRect(i - 20, i - 20, 40, 40);
    }
    ctx.globalAlpha = 1;
  } else if (variant === 'starmap') {
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 2.2;
    for (const r of [42, 76, 108, 122]) {
      ctx.beginPath();
      ctx.arc(128, 128, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * 42, 128 + Math.sin(a) * 42);
      ctx.lineTo(128 + Math.cos(a) * 122, 128 + Math.sin(a) * 122);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  _texCache.set(key, tex);
  return tex;
}

function createCityWindowTexture() {
  if (typeof document === 'undefined') return null;
  if (_texCache.has('cityWindows')) return _texCache.get('cityWindows');

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#070b18';
  ctx.fillRect(0, 0, 256, 512);

  const rng = mulberry32(9001);
  const colors = ['#22d3ee', '#38bdf8', '#f472b6', '#fde047', '#e0f2fe'];
  for (let y = 10; y < 504; y += 14) {
    const litRow = rng() > 0.25;
    for (let x = 10; x < 246; x += 18) {
      if (litRow && rng() > 0.36) {
        ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
        ctx.globalAlpha = 0.55 + rng() * 0.45;
        ctx.fillRect(x, y, 10, 8);
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.globalAlpha = 0.8;
        ctx.fillRect(x, y, 10, 8);
      }
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.needsUpdate = true;
  _texCache.set('cityWindows', tex);
  return tex;
}

function createPlanetTexture() {
  if (typeof document === 'undefined') return null;
  if (_texCache.has('cosmosPlanet')) return _texCache.get('cosmosPlanet');

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(0.22, '#312e81');
  grad.addColorStop(0.45, '#2563eb');
  grad.addColorStop(0.62, '#c084fc');
  grad.addColorStop(0.78, '#f59e0b');
  grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const rng = mulberry32(77);
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.14)';
    ctx.fillRect(0, rng() * 256, 512, 2 + rng() * 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _texCache.set('cosmosPlanet', tex);
  return tex;
}

function createMonumentalAltar({ stoneMat, trimMat, innerMat, octagonal = false }) {
  const g = new THREE.Group();
  const totalH = ALTAR_TOP_Y - FLOOR_Y; // 2.14m

  const addBoxTier = (w, h, d, yCenter, mat) => {
    const m = new THREE.Mesh(cachedGeo(`box:${w}:${h.toFixed(2)}:${d}`, () => new THREE.BoxGeometry(w, h, d)), mat);
    m.position.y = yCenter;
    m.receiveShadow = true;
    m.castShadow = true;
    g.add(m);
  };

  if (octagonal) {
    const addOct = (rTop, rBot, h, yCenter, mat) => {
      const m = new THREE.Mesh(
        cachedGeo(`octP:${rTop}:${rBot}:${h.toFixed(2)}`, () => new THREE.CylinderGeometry(rTop, rBot, h, 8)),
        mat
      );
      m.rotation.y = Math.PI / 8;
      m.position.y = yCenter;
      m.receiveShadow = true;
      m.castShadow = true;
      g.add(m);
    };
    addOct(8.2, 8.8, 0.56, FLOOR_Y + 0.28, stoneMat);
    addOct(7.2, 7.6, 0.62, FLOOR_Y + 0.87, innerMat || stoneMat);
    addOct(6.6, 6.9, totalH - 1.18, FLOOR_Y + 1.18 + (totalH - 1.18) * 0.5, stoneMat);
    addBoxTier(10.5, 0.24, 10.5, ALTAR_TOP_Y - 0.12, stoneMat);
    addBoxTier(10.75, 0.08, 10.75, ALTAR_TOP_Y - 0.22, trimMat);
  } else {
    addBoxTier(14.2, 0.42, 14.2, FLOOR_Y + 0.21, stoneMat);
    addBoxTier(12.6, 0.48, 12.6, FLOOR_Y + 0.66, innerMat || stoneMat);
    addBoxTier(11.3, 0.68, 11.3, FLOOR_Y + 1.24, stoneMat);
    addBoxTier(10.5, totalH - 1.58, 10.5, FLOOR_Y + 1.58 + (totalH - 1.58) * 0.5, stoneMat);
    addBoxTier(10.85, 0.10, 10.85, ALTAR_TOP_Y - 0.05, trimMat);
  }

  return g;
}

function createAnimatedBrazier(pos, { bowlMat, coreColor = '#ffd166', tipColor = '#ff5a1f', scale = 1.0 }) {
  const g = new THREE.Group();
  g.position.set(pos[0], FLOOR_Y, pos[2]);

  const ped = new THREE.Mesh(
    cachedGeo('brzPed', () => new THREE.CylinderGeometry(0.42, 0.58, 1.45, 10)),
    bowlMat
  );
  ped.position.y = 0.725;
  ped.scale.setScalar(scale);
  ped.castShadow = true;
  ped.receiveShadow = true;
  g.add(ped);

  const bowl = new THREE.Mesh(
    cachedGeo('brzBowl', () => new THREE.CylinderGeometry(0.76, 0.40, 0.46, 12)),
    bowlMat
  );
  bowl.position.y = 1.58 * scale;
  bowl.scale.setScalar(scale);
  bowl.castShadow = true;
  g.add(bowl);

  const uniforms = {
    uTime: { value: 0 },
    uCoreColor: { value: new THREE.Color(coreColor) },
    uTipColor: { value: new THREE.Color(tipColor) },
  };
  const flameMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime;
      varying float vH;
      void main() {
        vec3 p = position;
        vH = clamp((p.y + 0.5) / 1.0, 0.0, 1.0);
        float swayX = sin(uTime * 6.0 + p.y * 5.0 + p.z * 3.0) * 0.14 * vH;
        float swayZ = cos(uTime * 5.2 + p.y * 4.5 - p.x * 3.0) * 0.14 * vH;
        p.x += swayX;
        p.z += swayZ;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCoreColor;
      uniform vec3 uTipColor;
      varying float vH;
      void main() {
        float flicker = 0.8 + 0.2 * sin(uTime * 10.0 + vH * 8.0);
        vec3 col = mix(uCoreColor, uTipColor, pow(vH, 0.75)) * (1.35 * flicker);
        float alpha = (1.0 - smoothstep(0.4, 1.0, vH)) * 0.88;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const flame = new THREE.Mesh(
    cachedGeo('brzFlame', () => new THREE.ConeGeometry(0.44, 1.25, 10, 8, true)),
    flameMat
  );
  flame.position.y = (1.76 + 0.52) * scale;
  flame.scale.setScalar(scale);
  g.add(flame);

  const innerFlame = new THREE.Mesh(
    cachedGeo('brzFlameIn', () => new THREE.ConeGeometry(0.24, 0.86, 8, 6, true)),
    flameMat
  );
  innerFlame.position.y = (1.74 + 0.36) * scale;
  innerFlame.scale.setScalar(scale);
  g.add(innerFlame);

  return { group: g, uniformTime: uniforms.uTime };
}

function createArenaLights({
  hemiSky,
  hemiGround,
  hemiInt = 0.75,
  keyColor,
  keyPos,
  keyInt = 2.4,
  rimColor,
  rimPos,
  rimInt = 0.85,
  fillColor,
  fillPos,
  fillInt = 0.65,
  pointLights = [],
  isCoarsePointer = false,
}) {
  const lightsGroup = new THREE.Group();

  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiInt);
  hemi.userData.baseIntensity = hemiInt;
  lightsGroup.add(hemi);

  const key = new THREE.DirectionalLight(keyColor, keyInt);
  key.position.set(...keyPos);
  key.userData.baseIntensity = keyInt;
  key.castShadow = true;
  const sRes = isCoarsePointer ? 1024 : 2048;
  key.shadow.mapSize.width = sRes;
  key.shadow.mapSize.height = sRes;
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 85;
  const d = 9.5;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.0005;
  lightsGroup.add(key);

  const rim = new THREE.DirectionalLight(rimColor, rimInt);
  rim.position.set(...rimPos);
  rim.userData.baseIntensity = rimInt;
  lightsGroup.add(rim);

  const fill = new THREE.DirectionalLight(fillColor, fillInt);
  fill.position.set(...fillPos);
  fill.userData.baseIntensity = fillInt;
  lightsGroup.add(fill);

  const points = [];
  for (const pl of pointLights) {
    const p = new THREE.PointLight(pl.color, pl.intensity, pl.distance || 45, pl.decay ?? 1.25);
    p.position.set(...pl.pos);
    p.userData.baseIntensity = pl.intensity;
    lightsGroup.add(p);
    points.push(p);
  }

  return { lightsGroup, points };
}

// =============================================================================
// 1. Coliseu Imperial (Pôr do Sol)
// =============================================================================
function buildColosseumArena(renderer, isCoarsePointer) {
  const group = new THREE.Group();

  group.add(
    createSkyDome({
      topColor: '#1e1b4b',
      midColor: '#9d4352',
      horizonColor: '#f59e42',
      bottomColor: '#3b211a',
      sunDir: [0.1, 0.22, -1.0],
      sunColor: '#ffe08a',
      sunSize: 0.048,
    })
  );

  const travTex = createStoneTexture('#d9c7a3', '#a68b61', 'blocks', 4, 2);
  const sandTex = createStoneTexture('#d4b483', '#a88352', 'sand', 6, 6);
  const travertineMat = cachedMat({
    color: '#e5d4b3',
    roughness: 0.68,
    metalness: 0.05,
    map: travTex,
    mapKey: travTex ? 'colTrav' : 'none',
  });
  const travDarkMat = cachedMat({ color: '#b59d79', roughness: 0.72, metalness: 0.06 });
  const goldTrimMat = cachedMat({ color: '#d4af37', roughness: 0.26, metalness: 0.85, clearcoat: 0.35 });
  const sandMat = cachedMat({
    color: '#d9ba8c',
    roughness: 0.90,
    metalness: 0.02,
    map: sandTex,
    mapKey: sandTex ? 'colSand' : 'none',
  });
  const bannerMat = cachedMat({
    color: '#991b1b',
    roughness: 0.55,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  // Areia e anel de lajes da arena
  const floor = new THREE.Mesh(cachedGeo('colFloor', () => new THREE.CylinderGeometry(46, 46, 0.4, 48)), sandMat);
  floor.position.y = FLOOR_Y - 0.2;
  floor.receiveShadow = true;
  group.add(floor);

  const innerRing = new THREE.Mesh(
    cachedGeo('colRingFloor', () => new THREE.RingGeometry(11.5, 16.5, 48)),
    travDarkMat
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = FLOOR_Y + 0.02;
  innerRing.receiveShadow = true;
  group.add(innerRing);

  group.add(createMonumentalAltar({ stoneMat: travertineMat, trimMat: goldTrimMat, innerMat: travDarkMat }));

  // 2 andares completos de arquibancadas + arcadas romanas 360° (r = 28..38)
  for (let step = 0; step < 6; step++) {
    const r = 24.5 + step * 1.15;
    const h = 0.65 + step * 0.55;
    const tier = new THREE.Mesh(
      cachedGeo(`colStep:${step}`, () => new THREE.CylinderGeometry(r + 1.0, r + 1.2, 0.68, 48, 1, true)),
      step % 2 === 0 ? travertineMat : travDarkMat
    );
    tier.position.y = FLOOR_Y + h * 0.5;
    group.add(tier);
  }

  const wallRing = new THREE.Mesh(
    cachedGeo('colOuterWall', () => new THREE.CylinderGeometry(35.8, 36.2, 16, 48, 1, true)),
    travDarkMat
  );
  wallRing.position.y = FLOOR_Y + 8.0;
  group.add(wallRing);

  const arcCount = 24;
  const arcR = 31.2;
  const pillarGeo = cachedGeo('colPillar', () => new THREE.BoxGeometry(1.15, 7.2, 1.35));
  const archGeo = cachedGeo('colArch', () => new THREE.TorusGeometry(3.55, 0.42, 8, 14, Math.PI));
  const corniceGeo = cachedGeo('colCornice', () => new THREE.TorusGeometry(arcR, 0.55, 8, 48));

  for (const levelY of [FLOOR_Y + 4.2, FLOOR_Y + 12.0]) {
    const cornice = new THREE.Mesh(corniceGeo, travertineMat);
    cornice.rotation.x = Math.PI / 2;
    cornice.position.y = levelY + 3.8;
    group.add(cornice);

    for (let i = 0; i < arcCount; i++) {
      const a = (i / arcCount) * Math.PI * 2;
      const p = new THREE.Mesh(pillarGeo, travertineMat);
      p.position.set(Math.cos(a) * arcR, levelY, Math.sin(a) * arcR);
      p.rotation.y = -a;
      group.add(p);

      const midA = ((i + 0.5) / arcCount) * Math.PI * 2;
      const arch = new THREE.Mesh(archGeo, travertineMat);
      arch.position.set(Math.cos(midA) * arcR, levelY + 0.2, Math.sin(midA) * arcR);
      arch.rotation.y = -midA + Math.PI / 2;
      group.add(arch);
    }
  }

  // 12 Mastros com estandartes imperiais
  const banners = [];
  const poleGeo = cachedGeo('colPole', () => new THREE.CylinderGeometry(0.10, 0.14, 10.5, 8));
  const flagGeo = cachedGeo('colFlag', () => new THREE.PlaneGeometry(1.45, 4.6, 4, 8));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    const bx = Math.cos(a) * 23.2;
    const bz = Math.sin(a) * 23.2;
    const pole = new THREE.Mesh(poleGeo, goldTrimMat);
    pole.position.set(bx, FLOOR_Y + 5.25, bz);
    group.add(pole);

    const flag = new THREE.Mesh(flagGeo, bannerMat);
    flag.position.set(Math.cos(a) * 22.3, FLOOR_Y + 7.4, Math.sin(a) * 22.3);
    flag.rotation.y = -a + Math.PI / 2;
    group.add(flag);
    banners.push({ mesh: flag, baseRotZ: 0, phase: i * 0.7 });
  }

  // 4 Piras olímpicas de bronze nas diagonais (área central desobstruída)
  const braziers = [];
  const brazierLightsCfg = [];
  for (const [bx, bz] of [
    [-11.5, -10.0],
    [11.5, -10.0],
    [-11.5, 10.0],
    [11.5, 10.0],
  ]) {
    const br = createAnimatedBrazier([bx, FLOOR_Y, bz], {
      bowlMat: goldTrimMat,
      coreColor: '#ffe082',
      tipColor: '#ff5722',
      scale: 1.08,
    });
    group.add(br.group);
    braziers.push(br);
    brazierLightsCfg.push({
      color: '#ff9638',
      intensity: 18,
      distance: 36,
      pos: [bx, FLOOR_Y + 2.8, bz],
    });
  }

  const { lightsGroup, points } = createArenaLights({
    hemiSky: '#ffd9b3',
    hemiGround: '#593322',
    hemiInt: 0.78,
    keyColor: '#ffdfaa',
    keyPos: [14, 24, -20],
    keyInt: 2.55,
    rimColor: '#9b7be6',
    rimPos: [-16, 14, 18],
    rimInt: 0.85,
    fillColor: '#ffb36b',
    fillPos: [12, 12, 16],
    fillInt: 0.65,
    pointLights: brazierLightsCfg,
    isCoarsePointer,
  });

  const envTex = createArenaPMREM(renderer, {
    bg: '#2c1718',
    top: '#9d4352',
    front: '#ffae52',
    back: '#ffd08a',
    side: '#c97855',
    accent: '#ff8a33',
    floor: '#8c6943',
  });

  return {
    id: 'arena_colosseum',
    group,
    lightsGroup,
    envTex,
    maxCamRadius: 27,
    minCamY: FLOOR_Y + 1.0,
    update(elapsed, _dt, lightMult) {
      for (const b of braziers) b.uniformTime.value = elapsed;
      for (let i = 0; i < points.length; i++) {
        const base = points[i].userData.baseIntensity || 18;
        points[i].intensity = (base + Math.sin(elapsed * 5.8 + i * 1.9) * 2.2) * lightMult;
      }
      for (const bn of banners) {
        bn.mesh.rotation.x = Math.sin(elapsed * 2.1 + bn.phase) * 0.08;
      }
    },
  };
}

// =============================================================================
// 2. Templo do Olimpo (Nuvens Celestiais)
// =============================================================================
function buildOlympusArena(renderer, isCoarsePointer) {
  const group = new THREE.Group();

  group.add(
    createSkyDome({
      topColor: '#1d6fd6',
      midColor: '#67b8f7',
      horizonColor: '#fff0d1',
      bottomColor: '#dbeafe',
      sunDir: [-0.35, 0.42, -0.85],
      sunColor: '#fff7d6',
      sunSize: 0.042,
    })
  );

  const marbleTex = createStoneTexture('#f5f3ee', '#94a3b8', 'marble', 3, 3);
  const marbleMat = cachedMat({
    color: '#f7f5f0',
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.35,
    map: marbleTex,
    mapKey: marbleTex ? 'olyMarb' : 'none',
  });
  const marbleDarkMat = cachedMat({ color: '#cbd5e1', roughness: 0.32, metalness: 0.08 });
  const olympusGold = cachedMat({ color: '#f5c451', roughness: 0.20, metalness: 0.88, clearcoat: 0.45 });
  const poolMat = cachedMat({
    color: '#22d3ee',
    emissive: '#0891b2',
    emissiveIntensity: 0.32,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.84,
  });

  // Ilha circular flutuante de mármore + espelho d'água turquesa
  const mainDisc = new THREE.Mesh(cachedGeo('olyDisc', () => new THREE.CylinderGeometry(19.5, 16.5, 1.4, 48)), marbleMat);
  mainDisc.position.y = FLOOR_Y - 0.7;
  mainDisc.receiveShadow = true;
  group.add(mainDisc);

  const rimGold = new THREE.Mesh(cachedGeo('olyRim', () => new THREE.TorusGeometry(19.5, 0.28, 10, 48)), olympusGold);
  rimGold.rotation.x = Math.PI / 2;
  rimGold.position.y = FLOOR_Y;
  group.add(rimGold);

  const waterPool = new THREE.Mesh(cachedGeo('olyPool', () => new THREE.RingGeometry(7.6, 11.4, 48)), poolMat);
  waterPool.rotation.x = -Math.PI / 2;
  waterPool.position.y = FLOOR_Y + 0.04;
  group.add(waterPool);

  group.add(createMonumentalAltar({ stoneMat: marbleMat, trimMat: olympusGold, innerMat: marbleDarkMat }));

  // Colunata Dórica grega pulando os vãos centrais (±Z e ±X) para câmera nunca ser bloqueada
  const colShaftGeo = cachedGeo('olyCol', () => new THREE.CylinderGeometry(0.48, 0.58, 7.6, 16));
  const colBaseGeo = cachedGeo('olyColB', () => new THREE.BoxGeometry(1.5, 0.45, 1.5));
  const colCapGeo = cachedGeo('olyColC', () => new THREE.CylinderGeometry(0.82, 0.52, 0.48, 16));
  const colRadius = 17.6;
  const colAngles = [0.35, 0.72, 1.08, 2.06, 2.42, 2.79, 3.49, 3.86, 4.22, 5.20, 5.56, 5.93];
  for (const a of colAngles) {
    const cx = Math.cos(a) * colRadius;
    const cz = Math.sin(a) * colRadius;
    const base = new THREE.Mesh(colBaseGeo, marbleDarkMat);
    base.position.set(cx, FLOOR_Y + 0.22, cz);
    const shaft = new THREE.Mesh(colShaftGeo, marbleMat);
    shaft.position.set(cx, FLOOR_Y + 4.1, cz);
    const cap = new THREE.Mesh(colCapGeo, olympusGold);
    cap.position.set(cx, FLOOR_Y + 8.05, cz);
    group.add(base, shaft, cap);
  }

  // Entablamento circular superior conectando o templo
  const entab = new THREE.Mesh(
    cachedGeo('olyEntab', () => new THREE.TorusGeometry(colRadius, 0.56, 8, 48)),
    marbleMat
  );
  entab.rotation.x = Math.PI / 2;
  entab.position.y = FLOOR_Y + 8.6;
  group.add(entab);

  // 2 Pórticos com frontão triangular nos extremos Norte e Sul
  const bridgeGeo = cachedGeo('olyBridge', () => new THREE.BoxGeometry(5.6, 0.6, 12));
  const roofPrismGeo = cachedGeo('olyPediment', () => new THREE.CylinderGeometry(4.2, 4.2, 1.4, 3));
  for (const zDir of [-1, 1]) {
    const bridge = new THREE.Mesh(bridgeGeo, marbleMat);
    bridge.position.set(0, FLOOR_Y - 0.2, zDir * 24.5);
    group.add(bridge);

    const porticoBase = new THREE.Mesh(
      cachedGeo('olyPBase', () => new THREE.BoxGeometry(10.2, 1.1, 6.2)),
      marbleMat
    );
    porticoBase.position.set(0, FLOOR_Y - 0.2, zDir * 33);
    group.add(porticoBase);

    for (const px of [-3.8, -1.35, 1.35, 3.8]) {
      const sh = new THREE.Mesh(colShaftGeo, marbleMat);
      sh.position.set(px, FLOOR_Y + 4.0, zDir * 31.2);
      const cp = new THREE.Mesh(colCapGeo, olympusGold);
      cp.position.set(px, FLOOR_Y + 8.0, zDir * 31.2);
      group.add(sh, cp);
    }

    const pediment = new THREE.Mesh(roofPrismGeo, marbleMat);
    pediment.rotation.z = Math.PI / 2;
    pediment.rotation.y = Math.PI / 2;
    pediment.scale.set(0.55, 1, 1.3);
    pediment.position.set(0, FLOOR_Y + 9.4, zDir * 31.2);
    group.add(pediment);
  }

  // Nuvens 3D fofas flutuando abaixo/ao redor e ilhas distantes
  const cloudMat = cachedMat({ color: '#ffffff', roughness: 0.92, metalness: 0.0 });
  const cloudSphereGeo = cachedGeo('olyCloud', () => new THREE.SphereGeometry(1, 14, 12));
  const clouds = [];
  const rng = mulberry32(2026);
  for (let i = 0; i < 36; i++) {
    const cl = new THREE.Group();
    const ang = (i / 36) * Math.PI * 2 + rng() * 0.2;
    const rad = 26 + rng() * 120;
    const y = FLOOR_Y - 4 - rng() * 18;
    cl.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
    for (let p = 0; p < 4; p++) {
      const puff = new THREE.Mesh(cloudSphereGeo, cloudMat);
      const r = 3.2 + rng() * 4.5;
      puff.scale.set(r * 1.45, r * 0.68, r * 1.15);
      puff.position.set((p - 1.5) * 3.2, rng() * 1.4, (rng() - 0.5) * 3.0);
      cl.add(puff);
    }
    group.add(cl);
    clouds.push({ group: cl, angle: ang, radius: rad, speed: 0.012 + rng() * 0.016 });
  }

  // 4 Trípodes dourados com chamas douradas/celestiais nas diagonais
  const braziers = [];
  const bLights = [];
  for (const [bx, bz] of [
    [-11.8, -10.4],
    [11.8, -10.4],
    [-11.8, 10.4],
    [11.8, 10.4],
  ]) {
    const br = createAnimatedBrazier([bx, FLOOR_Y, bz], {
      bowlMat: olympusGold,
      coreColor: '#fffbeb',
      tipColor: '#f59e0b',
      scale: 0.96,
    });
    group.add(br.group);
    braziers.push(br);
    bLights.push({ color: '#ffd97d', intensity: 12, distance: 32, pos: [bx, FLOOR_Y + 2.6, bz] });
  }

  const { lightsGroup, points } = createArenaLights({
    hemiSky: '#e0f2fe',
    hemiGround: '#d4b483',
    hemiInt: 0.92,
    keyColor: '#fff7e0',
    keyPos: [-12, 28, -16],
    keyInt: 2.35,
    rimColor: '#93c5fd',
    rimPos: [16, 16, 18],
    rimInt: 0.9,
    fillColor: '#fef3c7',
    fillPos: [10, 14, -14],
    fillInt: 0.72,
    pointLights: bLights,
    isCoarsePointer,
  });

  const envTex = createArenaPMREM(renderer, {
    bg: '#5ca4e6',
    top: '#bae6fd',
    front: '#fff3d1',
    back: '#e0f2fe',
    side: '#93c5fd',
    accent: '#fde68a',
    floor: '#e2e8f0',
  });

  return {
    id: 'arena_olympus',
    group,
    lightsGroup,
    envTex,
    maxCamRadius: 30,
    minCamY: FLOOR_Y + 1.1,
    update(elapsed, dt, lightMult) {
      for (const b of braziers) b.uniformTime.value = elapsed;
      for (let i = 0; i < points.length; i++) {
        const base = points[i].userData.baseIntensity || 12;
        points[i].intensity = (base + Math.sin(elapsed * 4.5 + i) * 1.4) * lightMult;
      }
      for (const c of clouds) {
        c.angle += c.speed * dt;
        c.group.position.x = Math.cos(c.angle) * c.radius;
        c.group.position.z = Math.sin(c.angle) * c.radius;
      }
    },
  };
}

// =============================================================================
// 3. Fortaleza Vulcânica (Mar de Lava)
// =============================================================================
function buildVolcanoArena(renderer, isCoarsePointer) {
  const group = new THREE.Group();

  group.add(
    createSkyDome({
      topColor: '#0e0508',
      midColor: '#3d0e0b',
      horizonColor: '#c83a0c',
      bottomColor: '#1f0604',
      sunDir: [0.3, 0.14, -1],
      sunColor: '#ff7828',
      sunSize: 0.032,
    })
  );

  const lavaUniforms = { uTime: { value: 0 } };
  const lavaMat = new THREE.ShaderMaterial({
    uniforms: lavaUniforms,
    vertexShader: `
      varying vec2 vUvWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vUvWorld = wp.xz * 0.065;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUvWorld;
      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      void main() {
        vec2 p = vUvWorld + vec2(uTime * 0.08, -uTime * 0.05);
        float n1 = noise2(p * 2.2);
        float n2 = noise2(p * 5.2 - vec2(uTime * 0.15, 0.0));
        float flow = n1 * 0.65 + n2 * 0.35;
        float vein = smoothstep(0.42, 0.78, flow);
        vec3 crust = vec3(0.08, 0.025, 0.02);
        vec3 magmaRed = vec3(0.95, 0.18, 0.02);
        vec3 magmaHot = vec3(1.0, 0.78, 0.16);
        vec3 col = mix(crust, magmaRed, smoothstep(0.36, 0.62, flow));
        col = mix(col, magmaHot, vein * (0.85 + 0.15 * sin(uTime * 3.0 + flow * 6.0)));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const lavaSea = new THREE.Mesh(cachedGeo('volLavaSea', () => new THREE.CircleGeometry(220, 48)), lavaMat);
  lavaSea.rotation.x = -Math.PI / 2;
  lavaSea.position.y = FLOOR_Y - 1.5;
  group.add(lavaSea);

  const obsTex = createStoneTexture('#1e1d24', '#471510', 'blocks', 3, 2);
  const obsidianMat = cachedMat({
    color: '#201e26',
    roughness: 0.46,
    metalness: 0.25,
    map: obsTex,
    mapKey: obsTex ? 'volObs' : 'none',
  });
  const basaltMat = cachedMat({ color: '#141218', roughness: 0.78, metalness: 0.12 });
  const bronzeMat = cachedMat({ color: '#a16207', roughness: 0.32, metalness: 0.84 });
  const magmaGlowMat = cachedMat({
    color: '#fed7aa',
    emissive: '#ff5a14',
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });

  // Ilha octogonal de basalto e obsidiana
  const island = new THREE.Mesh(cachedGeo('volIsland', () => new THREE.CylinderGeometry(16.2, 18.0, 1.8, 8)), obsidianMat);
  island.rotation.y = Math.PI / 8;
  island.position.y = FLOOR_Y - 0.9;
  island.receiveShadow = true;
  group.add(island);

  const crackRing = new THREE.Mesh(cachedGeo('volCrackR', () => new THREE.RingGeometry(11.6, 12.15, 8)), magmaGlowMat);
  crackRing.rotation.x = -Math.PI / 2;
  crackRing.rotation.z = Math.PI / 8;
  crackRing.position.y = FLOOR_Y + 0.03;
  group.add(crackRing);

  group.add(createMonumentalAltar({ stoneMat: obsidianMat, trimMat: bronzeMat, innerMat: basaltMat, octagonal: true }));

  // 4 Pilares monumentais de obsidiana rachados nas diagonais + correntes de ferro
  const pilGeo = cachedGeo('volPil', () => new THREE.CylinderGeometry(1.1, 1.75, 19, 6));
  const veinGeo = cachedGeo('volVein', () => new THREE.BoxGeometry(0.18, 17, 1.95));
  const chainMat = cachedMat({ color: '#334155', metalness: 0.88, roughness: 0.36 });
  const linkGeo = cachedGeo('volLink', () => new THREE.TorusGeometry(0.45, 0.12, 6, 12));

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const px = Math.cos(a) * 16.0;
    const pz = Math.sin(a) * 16.0;
    const pil = new THREE.Mesh(pilGeo, basaltMat);
    pil.position.set(px, FLOOR_Y + 8.5, pz);
    group.add(pil);

    const vein = new THREE.Mesh(veinGeo, magmaGlowMat);
    vein.position.set(px, FLOOR_Y + 8.2, pz);
    vein.rotation.y = a;
    group.add(vein);

    // Corrente em arco estendendo-se dos pilares para os picos externos
    for (let k = 1; k <= 12; k++) {
      const t = k / 12;
      const dist = 16.8 + t * 26;
      const sagY = FLOOR_Y + 14.0 - Math.sin(t * Math.PI) * 5.2;
      const link = new THREE.Mesh(linkGeo, chainMat);
      link.position.set(Math.cos(a) * dist, sagY, Math.sin(a) * dist);
      link.rotation.y = a + (k % 2 === 0 ? 0 : Math.PI / 2);
      group.add(link);
    }
  }

  // 18 Picos vulcânicos ao fundo
  const rng = mulberry32(666);
  const peakGeo = cachedGeo('volPeak', () => new THREE.ConeGeometry(1, 1, 7));
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rng() * 0.18;
    const r = 64 + rng() * 68;
    const h = 24 + rng() * 48;
    const w = 16 + rng() * 18;
    const pk = new THREE.Mesh(peakGeo, basaltMat);
    pk.position.set(Math.cos(a) * r, FLOOR_Y + h * 0.42 - 3, Math.sin(a) * r);
    pk.scale.set(w, h, w);
    pk.rotation.y = rng() * Math.PI;
    group.add(pk);
  }

  // 4 Caldeirões de ferro com chamas + 160 brasas ascendentes
  const braziers = [];
  const bLights = [];
  for (const [bx, bz] of [
    [-11.2, -10.2],
    [11.2, -10.2],
    [-11.2, 10.2],
    [11.2, 10.2],
  ]) {
    const br = createAnimatedBrazier([bx, FLOOR_Y, bz], {
      bowlMat: chainMat,
      coreColor: '#fff0a8',
      tipColor: '#ff3d00',
      scale: 1.05,
    });
    group.add(br.group);
    braziers.push(br);
    bLights.push({ color: '#ff5d1a', intensity: 22, distance: 38, pos: [bx, FLOOR_Y + 2.8, bz] });
  }

  const emberCount = 160;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSpd = new Float32Array(emberCount);
  for (let i = 0; i < emberCount; i++) {
    const ea = rng() * Math.PI * 2;
    const er = 8 + rng() * 34;
    emberPos[i * 3] = Math.cos(ea) * er;
    emberPos[i * 3 + 1] = FLOOR_Y + rng() * 20;
    emberPos[i * 3 + 2] = Math.sin(ea) * er;
    emberSpd[i] = 1.6 + rng() * 2.8;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberPts = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({
      color: '#ff9638',
      size: 0.24,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  group.add(emberPts);

  const { lightsGroup, points } = createArenaLights({
    hemiSky: '#cbd5e1',
    hemiGround: '#ff5a14',
    hemiInt: 0.88,
    keyColor: '#fff0d6', // Luz chave quente mas clara para manter peças brancas e pretas legíveis
    keyPos: [12, 26, 16],
    keyInt: 2.45,
    rimColor: '#ff6d2e',
    rimPos: [-16, 10, -18],
    rimInt: 1.1,
    fillColor: '#ff9d5c',
    fillPos: [14, 10, -16],
    fillInt: 0.7,
    pointLights: bLights,
    isCoarsePointer,
  });

  const envTex = createArenaPMREM(renderer, {
    bg: '#1c0806',
    top: '#4a1c17',
    front: '#ff6b2b',
    back: '#c83a0c',
    side: '#802314',
    accent: '#ffa33d',
    floor: '#ff4800',
  });

  return {
    id: 'arena_volcano',
    group,
    lightsGroup,
    envTex,
    maxCamRadius: 27,
    minCamY: FLOOR_Y + 1.0,
    update(elapsed, dt, lightMult) {
      lavaUniforms.uTime.value = elapsed;
      for (const b of braziers) b.uniformTime.value = elapsed;
      for (let i = 0; i < points.length; i++) {
        const base = points[i].userData.baseIntensity || 22;
        points[i].intensity = (base + Math.sin(elapsed * 7.2 + i * 1.4) * 3.0) * lightMult;
      }
      const attr = emberGeo.attributes.position;
      for (let i = 0; i < emberCount; i++) {
        let y = attr.array[i * 3 + 1] + emberSpd[i] * dt;
        attr.array[i * 3] += Math.sin(elapsed * 1.5 + i) * 0.6 * dt;
        if (y > FLOOR_Y + 21) y = FLOOR_Y - 1.0;
        attr.array[i * 3 + 1] = y;
      }
      attr.needsUpdate = true;
    },
  };
}

// =============================================================================
// 4. Cidadela Cyber (Metrópole Neon)
// =============================================================================
function buildCyberArena(renderer, isCoarsePointer) {
  const group = new THREE.Group();

  group.add(
    createSkyDome({
      topColor: '#030512',
      midColor: '#1a0b38',
      horizonColor: '#16355e',
      bottomColor: '#050814',
      sunSize: 0.0,
      nebula: 0.25,
    })
  );

  const techTex = createStoneTexture('#111827', '#00f5d4', 'tech', 4, 4);
  const deckMat = cachedMat({
    color: '#121a2b',
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.55,
    map: techTex,
    mapKey: techTex ? 'cybTech' : 'none',
  });
  const metalMat = cachedMat({ color: '#1e293b', metalness: 0.85, roughness: 0.22 });
  const cyanNeon = cachedMat({ color: '#a5f3fc', emissive: '#00f5d4', emissiveIntensity: 1.85, roughness: 0.12 });
  const magNeon = cachedMat({ color: '#fbcfe8', emissive: '#ec4899', emissiveIntensity: 1.75, roughness: 0.12 });

  const octDeck = new THREE.Mesh(cachedGeo('cybDeck', () => new THREE.CylinderGeometry(17.2, 16.4, 0.9, 8)), deckMat);
  octDeck.rotation.y = Math.PI / 8;
  octDeck.position.y = FLOOR_Y - 0.45;
  octDeck.receiveShadow = true;
  group.add(octDeck);

  const deckEdge = new THREE.Mesh(cachedGeo('cybRim', () => new THREE.TorusGeometry(17.1, 0.14, 8, 8)), cyanNeon);
  deckEdge.rotation.x = Math.PI / 2;
  deckEdge.rotation.z = Math.PI / 8;
  deckEdge.position.y = FLOOR_Y + 0.02;
  group.add(deckEdge);

  group.add(createMonumentalAltar({ stoneMat: metalMat, trimMat: cyanNeon, innerMat: deckMat, octagonal: true }));

  // 4 Pilones diagonais de energia + 2 anéis holográficos gigantes girando
  const pylonGeo = cachedGeo('cybPylon', () => new THREE.BoxGeometry(1.1, 13.5, 1.4));
  const stripGeo = cachedGeo('cybStrip', () => new THREE.BoxGeometry(0.18, 12.6, 1.48));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const grp = new THREE.Group();
    grp.position.set(Math.cos(a) * 15.8, FLOOR_Y + 6.2, Math.sin(a) * 15.8);
    grp.rotation.y = -a;
    grp.rotation.z = 0.14;
    const body = new THREE.Mesh(pylonGeo, metalMat);
    const strip = new THREE.Mesh(stripGeo, i % 2 === 0 ? cyanNeon : magNeon);
    grp.add(body, strip);
    group.add(grp);
  }

  const holoMatC = cachedMat({
    color: '#22d3ee',
    emissive: '#06b6d4',
    emissiveIntensity: 1.4,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const holoMatM = cachedMat({
    color: '#f472b6',
    emissive: '#db2777',
    emissiveIntensity: 1.4,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const holoUpper = new THREE.Mesh(cachedGeo('cybHolo1', () => new THREE.TorusGeometry(23.5, 0.24, 8, 48)), holoMatC);
  holoUpper.rotation.x = Math.PI / 2;
  holoUpper.position.y = 10.2;
  group.add(holoUpper);

  const holoLower = new THREE.Mesh(cachedGeo('cybHolo2', () => new THREE.TorusGeometry(24.5, 0.2, 8, 48)), holoMatM);
  holoLower.rotation.x = Math.PI / 2;
  holoLower.position.y = FLOOR_Y + 1.2;
  group.add(holoLower);

  // Skyline 360° de 64 arranha-céus futuristas com janelas iluminadas
  const winTex = createCityWindowTexture();
  const bldgMat = cachedMat({
    color: '#0f172a',
    emissive: '#1e293b',
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.65,
    map: winTex,
    mapKey: winTex ? 'cybWin' : 'none',
  });
  const towerGeo = cachedGeo('cybTower', () => new THREE.BoxGeometry(1, 1, 1));
  const capGeo = cachedGeo('cybCap', () => new THREE.BoxGeometry(1.04, 0.04, 1.04));
  const rng = mulberry32(2077);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2 + rng() * 0.08;
    const rad = 46 + rng() * 98;
    const h = 36 + rng() * 102;
    const w = 6 + rng() * 9;
    const d = 6 + rng() * 9;
    const bldg = new THREE.Mesh(towerGeo, bldgMat);
    bldg.position.set(Math.cos(a) * rad, FLOOR_Y - 12 + h * 0.5, Math.sin(a) * rad);
    bldg.scale.set(w, h, d);
    group.add(bldg);

    const roofTrim = new THREE.Mesh(capGeo, i % 2 === 0 ? cyanNeon : magNeon);
    roofTrim.position.set(bldg.position.x, bldg.position.y + h * 0.5, bldg.position.z);
    roofTrim.scale.set(w, 12, d);
    group.add(roofTrim);
  }

  // 8 Feixes de holofote no céu oscilando suavemente
  const beams = [];
  const beamGeo = cachedGeo('cybBeam', () => new THREE.ConeGeometry(4.2, 65, 12, 1, true));
  const beamMatC = cachedMat({
    color: '#22d3ee',
    emissive: '#06b6d4',
    emissiveIntensity: 1.2,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });
  const beamMatM = cachedMat({
    color: '#f472b6',
    emissive: '#ec4899',
    emissiveIntensity: 1.2,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const beam = new THREE.Mesh(beamGeo, i % 2 === 0 ? beamMatC : beamMatM);
    beam.position.set(Math.cos(a) * 40, FLOOR_Y + 28, Math.sin(a) * 40);
    beam.rotation.z = Math.PI;
    group.add(beam);
    beams.push({ mesh: beam, baseA: a, phase: i * 0.9 });
  }

  const { lightsGroup } = createArenaLights({
    hemiSky: '#38bdf8',
    hemiGround: '#4c1d95',
    hemiInt: 0.78,
    keyColor: '#e0f2fe',
    keyPos: [14, 26, 18],
    keyInt: 2.3,
    rimColor: '#ec4899',
    rimPos: [-16, 14, -18],
    rimInt: 1.15,
    fillColor: '#00f5d4',
    fillPos: [16, 12, -16],
    fillInt: 0.85,
    pointLights: [
      { color: '#00f5d4', intensity: 16, distance: 40, pos: [-12, 3, -12] },
      { color: '#ec4899', intensity: 16, distance: 40, pos: [12, 3, 12] },
    ],
    isCoarsePointer,
  });

  const envTex = createArenaPMREM(renderer, {
    bg: '#080e24',
    top: '#1e1b4b',
    front: '#00f5d4',
    back: '#ec4899',
    side: '#38bdf8',
    accent: '#00f5d4',
    floor: '#111827',
  });

  return {
    id: 'arena_cyber',
    group,
    lightsGroup,
    envTex,
    maxCamRadius: 28,
    minCamY: FLOOR_Y + 1.0,
    update(elapsed, dt) {
      holoUpper.rotation.z += dt * 0.25;
      holoLower.rotation.z -= dt * 0.35;
      for (const b of beams) {
        b.mesh.rotation.x = Math.sin(elapsed * 0.65 + b.phase) * 0.26;
      }
    },
  };
}

// =============================================================================
// 5. Observatório Cósmico (Espaço Profundo)
// =============================================================================
function buildCosmosArena(renderer, isCoarsePointer) {
  const group = new THREE.Group();

  group.add(
    createSkyDome({
      topColor: '#02030a',
      midColor: '#0f1742',
      horizonColor: '#1b1138',
      bottomColor: '#040510',
      sunDir: [-0.4, 0.3, -1],
      sunColor: '#a5f3fc',
      sunSize: 0.02,
      nebula: 0.85,
    })
  );

  // 1.400 estrelas ao redor de toda a esfera celeste
  const rng = mulberry32(999);
  const starCount = 1400;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#bae6fd'),
    new THREE.Color('#fde68a'),
    new THREE.Color('#e9d5ff'),
  ];
  for (let i = 0; i < starCount; i++) {
    const u = rng();
    const v = rng();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    const r = 195 + rng() * 65;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const c = palette[Math.floor(rng() * palette.length)];
    starCol[i * 3] = c.r;
    starCol[i * 3 + 1] = c.g;
    starCol[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starField = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ size: 1.45, vertexColors: true, fog: false, transparent: true, opacity: 0.92 })
  );
  group.add(starField);

  // Planeta gigante com anéis + lua distante (fog: false para brilhar nítido no espaço)
  const pTex = createPlanetTexture();
  const planetMat = cachedMat({
    color: '#ffffff',
    emissive: '#312e81',
    emissiveIntensity: 0.45,
    roughness: 0.65,
    fog: false,
    map: pTex,
    mapKey: pTex ? 'cosPlanet' : 'none',
  });
  const planet = new THREE.Mesh(cachedGeo('cosPlanetG', () => new THREE.SphereGeometry(28, 32, 24)), planetMat);
  planet.position.set(-54, 28, -142);
  group.add(planet);

  const pRingMat = cachedMat({
    color: '#f5d0fe',
    emissive: '#818cf8',
    emissiveIntensity: 0.5,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    fog: false,
  });
  const pRing = new THREE.Mesh(cachedGeo('cosPRing', () => new THREE.RingGeometry(36, 56, 48)), pRingMat);
  pRing.position.copy(planet.position);
  pRing.rotation.set(Math.PI * 0.38, 0.25, -0.35);
  group.add(pRing);

  const moonMat = cachedMat({ color: '#cbd5e1', emissive: '#38bdf8', emissiveIntensity: 0.28, roughness: 0.8, fog: false });
  const moon = new THREE.Mesh(cachedGeo('cosMoon', () => new THREE.SphereGeometry(9, 20, 16)), moonMat);
  moon.position.set(66, 22, 128);
  group.add(moon);

  // Plataforma circular astronômica de ônix com mapa estelar dourado
  const starTex = createStoneTexture('#0f1322', '#d4af37', 'starmap', 1, 1);
  const onyxMat = cachedMat({
    color: '#161b30',
    metalness: 0.48,
    roughness: 0.26,
    clearcoat: 0.65,
    map: starTex,
    mapKey: starTex ? 'cosMap' : 'none',
  });
  const onyxPlain = cachedMat({ color: '#111524', metalness: 0.52, roughness: 0.28, clearcoat: 0.5 });
  const astroGold = cachedMat({ color: '#f5c451', metalness: 0.90, roughness: 0.18, clearcoat: 0.45 });
  const orbGlow = cachedMat({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 1.85, roughness: 0.1 });

  const deck = new THREE.Mesh(cachedGeo('cosDeck', () => new THREE.CylinderGeometry(17.4, 16.2, 0.9, 48)), onyxMat);
  deck.position.y = FLOOR_Y - 0.45;
  deck.receiveShadow = true;
  group.add(deck);

  const deckRim = new THREE.Mesh(cachedGeo('cosRim', () => new THREE.TorusGeometry(17.4, 0.2, 8, 48)), astroGold);
  deckRim.rotation.x = Math.PI / 2;
  deckRim.position.y = FLOOR_Y + 0.02;
  group.add(deckRim);

  group.add(createMonumentalAltar({ stoneMat: onyxPlain, trimMat: astroGold, innerMat: onyxMat }));

  // 8 Pilares astronômicos com cristais luminosos (evitando eixos diretos ±Z e ±X)
  const pAngles = [0.42, 1.15, 1.99, 2.72, 3.56, 4.29, 5.13, 5.86];
  const pilGeo = cachedGeo('cosPil', () => new THREE.CylinderGeometry(0.45, 0.62, 5.6, 12));
  const orbGeo = cachedGeo('cosOrb', () => new THREE.OctahedronGeometry(0.55, 1));
  for (const a of pAngles) {
    const px = Math.cos(a) * 15.6;
    const pz = Math.sin(a) * 15.6;
    const pil = new THREE.Mesh(pilGeo, onyxPlain);
    pil.position.set(px, FLOOR_Y + 2.8, pz);
    const crystal = new THREE.Mesh(orbGeo, orbGlow);
    crystal.position.set(px, FLOOR_Y + 6.2, pz);
    group.add(pil, crystal);
  }

  // 3 Enormes anéis de astrolábio dourado girando lentamente ao redor da arena
  const astroRings = [];
  for (const [r, tiltX, tiltZ, spd] of [
    [21.5, 0.42, 0.18, 0.14],
    [24.5, -0.58, 0.35, -0.10],
    [27.5, 0.22, -0.52, 0.08],
  ]) {
    const ring = new THREE.Mesh(
      cachedGeo(`cosAst:${r}`, () => new THREE.TorusGeometry(r, 0.18, 8, 64)),
      astroGold
    );
    ring.rotation.set(tiltX, 0, tiltZ);
    const nodeOrb = new THREE.Mesh(orbGeo, orbGlow);
    nodeOrb.position.set(r, 0, 0);
    nodeOrb.scale.setScalar(1.3);
    ring.add(nodeOrb);
    group.add(ring);
    astroRings.push({ mesh: ring, speed: spd });
  }

  const { lightsGroup } = createArenaLights({
    hemiSky: '#a5b4fc',
    hemiGround: '#1e1b4b',
    hemiInt: 0.85,
    keyColor: '#f0f9ff',
    keyPos: [14, 26, -16],
    keyInt: 2.4,
    rimColor: '#a855f7',
    rimPos: [-16, 14, 18],
    rimInt: 1.05,
    fillColor: '#38bdf8',
    fillPos: [14, 12, 16],
    fillInt: 0.8,
    pointLights: [
      { color: '#38bdf8', intensity: 14, distance: 38, pos: [-11, 4, 11] },
      { color: '#c084fc', intensity: 14, distance: 38, pos: [11, 4, -11] },
    ],
    isCoarsePointer,
  });

  const envTex = createArenaPMREM(renderer, {
    bg: '#06091c',
    top: '#312e81',
    front: '#60a5fa',
    back: '#a855f7',
    side: '#38bdf8',
    accent: '#f5c451',
    floor: '#111827',
  });

  return {
    id: 'arena_cosmos',
    group,
    lightsGroup,
    envTex,
    maxCamRadius: 30,
    minCamY: FLOOR_Y + 1.1,
    update(_elapsed, dt) {
      for (const r of astroRings) {
        r.mesh.rotation.z += r.speed * dt;
      }
      planet.rotation.y += dt * 0.03;
      starField.rotation.y += dt * 0.008;
    },
  };
}

// =============================================================================
// Public API: Lazy Builder + Bounds Solver
// =============================================================================

const ARENA_BUILDERS = {
  arena_colosseum: buildColosseumArena,
  arena_olympus: buildOlympusArena,
  arena_volcano: buildVolcanoArena,
  arena_cyber: buildCyberArena,
  arena_cosmos: buildCosmosArena,
};

export function getOrBuildGrandArena(arenaId, renderer = null, isCoarsePointer = false) {
  const key = ARENA_BUILDERS[arenaId] ? arenaId : 'arena_colosseum';
  if (_arenaCache.has(key)) return _arenaCache.get(key);

  const arena = ARENA_BUILDERS[key](renderer, isCoarsePointer);
  _arenaCache.set(key, arena);
  return arena;
}

export function enforceGrandArenaBounds(camPos, target, arena) {
  if (!camPos || !target) return;
  const maxR = arena?.maxCamRadius ?? 27;
  const minY = arena?.minCamY ?? FLOOR_Y + 1.0;

  if (target.y < FLOOR_Y + 0.4) {
    target.y = FLOOR_Y + 0.4;
  }

  // Limite radial horizontal da arena e teto suave
  const radXZ = Math.hypot(camPos.x, camPos.z);
  if (radXZ > maxR) {
    const scale = maxR / radXZ;
    camPos.x *= scale;
    camPos.z *= scale;
  }
  if (camPos.y > 42) camPos.y = 42;
  if (camPos.y < minY) camPos.y = minY;

  // Evitar atravessar o bloco do altar central e tabuleiro
  if (Math.abs(camPos.x) < 5.8 && Math.abs(camPos.z) < 5.8 && camPos.y < 0.45) {
    camPos.y = 0.45;
  }
}
