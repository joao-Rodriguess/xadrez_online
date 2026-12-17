import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildChessPiece3D } from './pieceBuilder3D.js';
import {
  WIZARD_SCALE,
  WIZARD_PIECE_HEIGHTS,
  LETTER_TO_WIZARD_TYPE,
  ATTACK_SYNC_PROFILES,
  WIZARD_SHARED_MATS,
  wizardAssetStore,
  loadAllWizardAssets,
  createCathedralPMREMEnvironment,
  enforceCathedralBoundsAndSolidColumns,
  hasWizardPieceTemplate,
  applyCathedralVariant,
  getCachedWizardMat,
} from './wizardAssets.js';
import { getOrBuildGrandArena, enforceGrandArenaBounds } from './arenaEnvironments3D.js';

export const LIGHTING_MODES = {
  dark: {
    id: 'dark',
    label: 'Sem Luz (Escuro)',
    shortLabel: 'Sem Luz',
    ambientIntensity: 0.24,
    dirIntensity: 0.88,
    rimIntensity: 0.0,
    warmIntensity: 0.0,
    exposure: 0.78,
    cathedralExposure: 0.92,
    cathedralLightMult: 0.45,
    bgMultiplier: 0.55,
    showAmbientParticles: false,
    showTrailSparks: false,
    tileClearcoat: 0.12,
  },
  dim: {
    id: 'dim',
    label: 'Penumbra (Padrão)',
    shortLabel: 'Penumbra',
    ambientIntensity: 0.34,
    dirIntensity: 1.32,
    rimIntensity: 0.18,
    warmIntensity: 0.28,
    exposure: 0.94,
    cathedralExposure: 1.24,
    cathedralLightMult: 1.0,
    bgMultiplier: 0.78,
    showAmbientParticles: false,
    showTrailSparks: false,
    tileClearcoat: 0.25,
  },
  lit: {
    id: 'lit',
    label: 'Com Luz (Estúdio)',
    shortLabel: 'Com Luz',
    ambientIntensity: 0.48,
    dirIntensity: 1.95,
    rimIntensity: 0.45,
    warmIntensity: 0.55,
    exposure: 1.12,
    cathedralExposure: 1.40,
    cathedralLightMult: 1.28,
    bgMultiplier: 1.0,
    showAmbientParticles: true,
    showTrailSparks: true,
    tileClearcoat: 0.48,
  },
};

export const LEGACY_BOARD_THEME_MAP = {
  cathedral_crimson: 'arena_volcano',
  cathedral_frost: 'arena_cosmos',
  cathedral_emerald: 'arena_cyber',
  cathedral_solar: 'arena_olympus',
};

export const BOARD_THEMES = {
  gothic_cathedral: {
    id: 'gothic_cathedral',
    label: 'Catedral Gótica (Wizard)',
    lightSquare: '#dcd3c2',
    darkSquare: '#14171f',
    frame: '#14171f',
    frameAccent: '#d4af37',
    groutColor: '#0e1016',
    bgColor: '#070a12',
    roughness: 0.34,
    metalness: 0.10,
    isCathedral: true,
    cathedralVariant: 'gothic_cathedral',
  },
  arena_colosseum: {
    id: 'arena_colosseum',
    label: 'Coliseu Imperial (Pôr do Sol)',
    lightSquare: '#eadcc3',
    darkSquare: '#3b241c',
    frame: '#2a1a14',
    frameAccent: '#d4af37',
    groutColor: '#21130e',
    bgColor: '#3b211a',
    fogColor: '#c97848',
    fogDensity: 0.0028,
    exposureScale: 0.96,
    envIntensity: 0.52,
    tileStyle: 'stone',
    roughness: 0.42,
    metalness: 0.08,
    isGrandArena: true,
  },
  arena_olympus: {
    id: 'arena_olympus',
    label: 'Templo do Olimpo (Nuvens)',
    lightSquare: '#f4f2ec',
    darkSquare: '#1e3a5f',
    frame: '#e2e8f0',
    frameAccent: '#f5c451',
    groutColor: '#1e293b',
    bgColor: '#7cbce8',
    fogColor: '#cde7f9',
    fogDensity: 0.0022,
    exposureScale: 0.94,
    envIntensity: 0.58,
    tileStyle: 'marble',
    roughness: 0.24,
    metalness: 0.08,
    isGrandArena: true,
  },
  arena_volcano: {
    id: 'arena_volcano',
    label: 'Fortaleza Vulcânica (Lava)',
    lightSquare: '#d6c3b3',
    darkSquare: '#191418',
    frame: '#141014',
    frameAccent: '#f97316',
    groutColor: '#2a0d08',
    bgColor: '#1c0705',
    fogColor: '#661a0a',
    fogDensity: 0.0036,
    exposureScale: 1.0,
    envIntensity: 0.48,
    tileStyle: 'stone',
    roughness: 0.36,
    metalness: 0.16,
    isGrandArena: true,
  },
  arena_cyber: {
    id: 'arena_cyber',
    label: 'Cidadela Cyber (Metrópole Neon)',
    lightSquare: '#dbeafe',
    darkSquare: '#0f172a',
    frame: '#0b1020',
    frameAccent: '#00f5d4',
    groutColor: '#060914',
    bgColor: '#070b1a',
    fogColor: '#131d3d',
    fogDensity: 0.0032,
    exposureScale: 1.0,
    envIntensity: 0.55,
    tileStyle: 'tech',
    roughness: 0.22,
    metalness: 0.45,
    isGrandArena: true,
  },
  arena_cosmos: {
    id: 'arena_cosmos',
    label: 'Observatório Cósmico (Espaço)',
    lightSquare: '#e0e7ff',
    darkSquare: '#12152b',
    frame: '#0d1022',
    frameAccent: '#f5c451',
    groutColor: '#090b18',
    bgColor: '#040612',
    fogColor: '#0e1330',
    fogDensity: 0.0018,
    exposureScale: 1.0,
    envIntensity: 0.55,
    tileStyle: 'marble',
    roughness: 0.26,
    metalness: 0.22,
    isGrandArena: true,
  },
  dark_obsidian: {
    id: 'dark_obsidian',
    label: 'Obsidiana & Grafite (Escuro)',
    lightSquare: '#78756e',
    darkSquare: '#1c1c21',
    frame: '#0e0e11',
    frameAccent: '#9a7b4f',
    groutColor: '#09090b',
    bgColor: '#070709',
    roughness: 0.46,
    metalness: 0.12,
  },
  stark_tower: {
    id: 'stark_tower',
    label: 'Marvel • Torre Vingadores',
    lightSquare: '#737882',
    darkSquare: '#191d24',
    frame: '#0d1015',
    frameAccent: '#b8863b',
    groutColor: '#080a0e',
    bgColor: '#07080b',
    roughness: 0.36,
    metalness: 0.24,
  },
  gotham_noir: {
    id: 'gotham_noir',
    label: 'DC • Gotham Noir',
    lightSquare: '#696b70',
    darkSquare: '#141518',
    frame: '#0a0b0d',
    frameAccent: '#9c824a',
    groutColor: '#060708',
    bgColor: '#050608',
    roughness: 0.50,
    metalness: 0.18,
  },
  classic_wood: {
    id: 'classic_wood',
    label: 'Madeira Nobre Clássica',
    lightSquare: '#d8be9e',
    darkSquare: '#5e3514',
    frame: '#26150a',
    frameAccent: '#b08948',
    groutColor: '#160c05',
    bgColor: '#090807',
    roughness: 0.38,
    metalness: 0.06,
  },
  marble_royal: {
    id: 'marble_royal',
    label: 'Mármore Imperial',
    lightSquare: '#d9dee6',
    darkSquare: '#232934',
    frame: '#101217',
    frameAccent: '#b5924c',
    groutColor: '#0a0b0e',
    bgColor: '#08090c',
    roughness: 0.22,
    metalness: 0.14,
  },
  cyber_neon: {
    id: 'cyber_neon',
    label: 'Cyber Neon',
    lightSquare: '#2b3b54',
    darkSquare: '#080e1a',
    frame: '#04070e',
    frameAccent: '#00f5d4',
    groutColor: '#003d38',
    bgColor: '#04060d',
    roughness: 0.22,
    metalness: 0.65,
    emissiveGrid: '#00f5d4',
  },
  crystal_glass: {
    id: 'crystal_glass',
    label: 'Cristal & Safira',
    lightSquare: '#cdeeff',
    darkSquare: '#19375e',
    frame: '#0a1528',
    frameAccent: '#38bdf8',
    groutColor: '#061224',
    bgColor: '#060c18',
    roughness: 0.08,
    metalness: 0.25,
  },
  medieval_stone: {
    id: 'medieval_stone',
    label: 'Pedra Medieval',
    lightSquare: '#c7cec0',
    darkSquare: '#343b33',
    frame: '#1a1d19',
    frameAccent: '#a86b2d',
    groutColor: '#111311',
    bgColor: '#090b09',
    roughness: 0.65,
    metalness: 0.10,
  },
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const SQUARE_SIZE = 1.0;

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function evalQuadraticBezier(outVec, p0, p1, p2, t) {
  const inv = 1 - t;
  const c0 = inv * inv;
  const c1 = 2 * inv * t;
  const c2 = t * t;
  outVec.set(
    c0 * p0.x + c1 * p1.x + c2 * p2.x,
    c0 * p0.y + c1 * p1.y + c2 * p2.y,
    c0 * p0.z + c1 * p1.z + c2 * p2.z
  );
}

function getRestingYaw(group) {
  if (group?.userData?.isRiggedWizard) {
    return group.userData.color === 'w' ? Math.PI : 0;
  }
  return 0;
}

export function squareToCoords(square) {
  const fileIdx = FILES.indexOf(square[0]);
  const rankNum = parseInt(square[1], 10); // 1..8
  const x = (fileIdx - 3.5) * SQUARE_SIZE;
  const z = (4.5 - rankNum) * SQUARE_SIZE;
  return { x, z, fileIdx, rankIdx: 8 - rankNum };
}

export function coordsToSquare(x, z) {
  const fileIdx = Math.round(x / SQUARE_SIZE + 3.5);
  const rankNum = Math.round(4.5 - z / SQUARE_SIZE);
  if (fileIdx < 0 || fileIdx > 7 || rankNum < 1 || rankNum > 8) return null;
  return `${FILES[fileIdx]}${rankNum}`;
}

function createProceduralTileTexture(hexColor, isLight, themeId, squareLabel) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = hexColor;
  ctx.fillRect(0, 0, 256, 256);

  const tileStyle = BOARD_THEMES[themeId]?.tileStyle;
  if (themeId === 'classic_wood') {
    ctx.strokeStyle = isLight ? 'rgba(139, 90, 43, 0.14)' : 'rgba(20, 10, 2, 0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      const y = (i / 42) * 256;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + Math.sin(i) * 8, 170, y - Math.cos(i) * 8, 256, y);
      ctx.stroke();
    }
  } else if (
    themeId === 'marble_royal' ||
    themeId === 'crystal_glass' ||
    BOARD_THEMES[themeId]?.isCathedral ||
    tileStyle === 'marble'
  ) {
    ctx.strokeStyle = isLight ? 'rgba(71, 85, 105, 0.14)' : 'rgba(226, 232, 240, 0.10)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 37) % 256, 0);
      ctx.quadraticCurveTo((i * 73) % 256, 128, (i * 53 + 40) % 256, 256);
      ctx.stroke();
    }
  } else if (themeId === 'cyber_neon' || tileStyle === 'tech') {
    ctx.strokeStyle = isLight ? 'rgba(56, 189, 248, 0.45)' : 'rgba(0, 245, 212, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, 246, 246);
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 20, 216, 216);
  } else if (themeId === 'medieval_stone' || tileStyle === 'stone') {
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
      ctx.fillRect((i * 41) % 252, (i * 89) % 252, 4, 4);
    }
  }

  ctx.strokeStyle = isLight ? 'rgba(0, 0, 0, 0.16)' : 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 252);

  if (squareLabel) {
    ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.36)' : 'rgba(248, 250, 252, 0.32)';
    ctx.font = 'bold 22px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(squareLabel, 242, 244);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCoordinateLabelMesh(text, colorHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);
  ctx.fillStyle = colorHex;
  ctx.font = 'bold 34px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 32, 32);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.40), mat);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export class Scene3D {
  constructor(container, callbacks) {
    this.container = container;
    if (typeof callbacks === 'function') {
      this.onSquareClick = callbacks;
      this.canDragSquare = () => false;
      this.onPieceSelect = null;
      this.onPieceDrop = null;
    } else {
      this.onSquareClick = callbacks?.onSquareClick;
      this.canDragSquare = callbacks?.canDragSquare || (() => false);
      this.onPieceSelect = callbacks?.onPieceSelect;
      this.onPieceDrop = callbacks?.onPieceDrop;
    }

    this.scene = new THREE.Scene();
    this.themeId = 'gothic_cathedral';
    this.lightingMode = 'dim';
    this.cinematicCaptures = true;
    const theme = BOARD_THEMES[this.themeId];
    this.scene.background = new THREE.Color(theme.bgColor);
    this.scene.fog = new THREE.FogExp2(theme.bgColor, 0.015 / WIZARD_SCALE);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.25, 450);
    this.camera.position.set(0, 4.8, 8.2);

    this.isCoarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isCoarsePointer ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this._roomEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this._cathedralEnvTex = createCathedralPMREMEnvironment(this.renderer, 'gothic_cathedral');
    this._cathedralEnvCache = { gothic_cathedral: this._cathedralEnvTex };
    this.scene.environment = this._cathedralEnvTex;
    if ('environmentIntensity' in this.scene) {
      this.scene.environmentIntensity = 0.24;
    }

    // OrbitControls (Left = Rotate, Middle = Pan, Right = Livre para Anotações)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.12;
    this.controls.enablePan = true;
    this.controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: null,
    };
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.controls.maxPolarAngle = Math.PI * 0.88;
    this.controls.minPolarAngle = 0.05;
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 68.0;
    this.controls.target.set(0, 0.35, -0.35);

    this._setupLights();

    // Groups
    this.boardGroup = new THREE.Group();
    this.piecesGroup = new THREE.Group();
    this.markersGroup = new THREE.Group();
    this.userAnnotationsGroup = new THREE.Group();
    this.ghostGroup = new THREE.Group();
    this.particlesGroup = new THREE.Group();
    this.effectsGroup = new THREE.Group();
    this.ambientGroup = new THREE.Group();
    this.cathedralContainer = new THREE.Group();
    this.grandArenaContainer = new THREE.Group();
    this.scene.add(
      this.cathedralContainer,
      this.grandArenaContainer,
      this.boardGroup,
      this.piecesGroup,
      this.markersGroup,
      this.userAnnotationsGroup,
      this.ghostGroup,
      this.particlesGroup,
      this.effectsGroup,
      this.ambientGroup
    );

    this.cathedralGroup = null;
    this.activeGrandArena = null;
    this._grandArenaMap = new Map();
    this.cathedralLightsGroup = null;
    this.cathedralLightsBundle = null;

    this.userArrows = [];
    this.userCircles = new Set();
    this._rightDragStartSq = null;

    this.squareMeshes = new Map();
    this.pieceMeshes = new Map(); // square -> THREE.Group
    this.activeAnimations = [];
    this.activeMixers = [];
    this.shatterDebris = [];
    this.particles = [];
    this.shockwaves = [];
    this._activeMove = null;
    this.isAnimatingMove = false;
    this.checkmateState = {
      active: false,
      bannerVisible: false,
      defeatedColor: null,
      winnerColor: null,
      kingFallAngleDeg: 0,
      phase: 'idle',
      tween: null,
      rings: [],
    };
    this._lastCheckmateArgs = null;

    this.cameraGoal = null;
    this.menuOrbit = false;
    this._menuOrbitAngle = 0.65;
    this._currentCameraPreset = 'player';
    this._playerCamSide = 'w';
    this._overheadCamSide = 'w';
    this._sideCamSide = 'east';
    this._cathedralWideSide = 'north';

    // WASD+R/F + Q/E + Shift+Setas Fly Cam state
    this.heldCameraKeys = new Set();
    this.cameraKeySpeedPct = 35;
    this.cameraRotSpeedPct = 35;
    this.keyMoveVelocity = new THREE.Vector3();
    this.keyRotVelocity = { yaw: 0, pitch: 0 };

    // Shift+Drag Axis Lock state
    this._isShiftKeyDown = false;
    this._shiftDragState = { active: false, startX: 0, startY: 0, lockedAxis: null };

    // Telemetry
    this.wizardTelemetry = {
      lastAttackSamples: [],
      attackCount: 0,
      maxStepDelta: 0,
      columnDeflections: 0,
      minColumnClearance: Infinity,
      lastColumnClearance: Infinity,
      minCombatSeparation: Infinity,
    };

    // Shared reusable geometries & cached ghost materials/meshes
    this._sharedShardGeo = new THREE.DodecahedronGeometry(1, 0);
    this._sharedSparkGeo = new THREE.OctahedronGeometry(0.036, 0);
    this._sharedCaptureGeo = new THREE.OctahedronGeometry(0.06, 0);
    this._sharedShockwaveGeo = new THREE.RingGeometry(0.18, 0.28, 32);
    this._sharedPadGeo = new THREE.PlaneGeometry(0.88, 0.88);
    this._sharedRippleGeo = new THREE.RingGeometry(0.14, 0.20, 28);
    this._sharedBeaconGeo = new THREE.OctahedronGeometry(0.135, 0);
    this._sharedOrbGeo = new THREE.SphereGeometry(0.052, 10, 10);
    this._sharedOuterRingGeo = new THREE.RingGeometry(0.36, 0.46, 32);
    this._sharedInnerArcGeo = new THREE.RingGeometry(0.24, 0.30, 8, 1, 0, Math.PI * 1.4);
    this._sharedOuterCrossGeo = new THREE.RingGeometry(0.36, 0.45, 24, 1, 0, Math.PI * 1.5);
    this._sharedInnerCrossGeo = new THREE.RingGeometry(0.24, 0.31, 24, 1, 0, Math.PI * 1.5);
    this._sharedDotGeo = new THREE.CircleGeometry(0.14, 24);
    this._sharedCapRingGeo = new THREE.RingGeometry(0.35, 0.43, 32);
    this._sharedSelFrameGeo = new THREE.RingGeometry(0.55, 0.62, 4);
    this._ghostPieceCache = new Map();
    this._ghostMoveMat = null;
    this._ghostCaptureMat = null;

    // Selection, hover preview & 3D Hold-and-Drag state
    this.selectedSquare = null;
    this.legalMoveTargets = new Map();
    this.hoveredTargetSquare = null;
    this.lastBoardMatrix = null;
    this.lastCustomization = null;
    this.moveLightGuides = true;
    this._lastHighlightOpts = null;
    this.dragState = null;
    this._activeTouchPointers = new Set();
    this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.58);
    this.dragIntersect = new THREE.Vector3();
    this.dragFloorRing = null;
    this.floorMesh = null;

    this._buildBoard();
    this._applyCathedralVisibility();
    this.setLightingMode(this.lightingMode);

    this.raycaster = new THREE.Raycaster();
    this._pointerDownPos = { x: 0, y: 0 };
    this._bindEvents();
    this._bindShiftAxisLock();
    this._bindCameraFlightKeys();

    this._clock = new THREE.Clock();
    this._prevCamPos = this.camera.position.clone();
    this._animateLoop();
  }

  _setupLights() {
    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.34);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight('#fff6e5', 1.32);
    this.dirLight.position.set(6, 12, 7);
    this.dirLight.castShadow = true;
    const shadowRes = this.isCoarsePointer ? 1024 : 2048;
    this.dirLight.shadow.mapSize.width = shadowRes;
    this.dirLight.shadow.mapSize.height = shadowRes;
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 28;
    const d = 6;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0005;
    this.scene.add(this.dirLight);

    this.rimLight = new THREE.DirectionalLight('#94a3b8', 0.18);
    this.rimLight.position.set(-7, 6, -7);
    this.scene.add(this.rimLight);

    this.warmLight = new THREE.PointLight('#d69e2e', 0.28, 18);
    this.warmLight.position.set(0, 5, 0);
    this.scene.add(this.warmLight);

    // Luz de flash de impacto permanente (sempre visible=true para evitar recompilação de shaders)
    this.impactFlashLight = new THREE.PointLight(
      0xffb74d,
      0,
      6.0 * WIZARD_SCALE,
      1.5
    );
    this.impactFlashLight.visible = true;
    this.scene.add(this.impactFlashLight);
  }

  markShadowDirty() {
    if (this.renderer?.shadowMap) {
      this.renderer.shadowMap.needsUpdate = true;
    }
  }

  async loadWizardAssets(onProgress = null) {
    await loadAllWizardAssets(this.renderer, onProgress);
    if (wizardAssetStore.cathedralGroup && !this.cathedralGroup) {
      this.cathedralGroup = wizardAssetStore.cathedralGroup;
      this.cathedralContainer.add(this.cathedralGroup);
    }
    if (wizardAssetStore.cathedralLightsBundle && !this.cathedralLightsBundle) {
      this.cathedralLightsBundle = wizardAssetStore.cathedralLightsBundle;
      this.cathedralLightsGroup = this.cathedralLightsBundle.group;
      this.scene.add(this.cathedralLightsGroup);
    }
    this._applyCathedralVisibility();
    this.setLightingMode(this.lightingMode);
    this.markShadowDirty();
  }

  _isCathedralActive() {
    return Boolean(BOARD_THEMES[this.themeId]?.isCathedral && this.cathedralGroup);
  }

  _isGrandArenaActive() {
    return Boolean(BOARD_THEMES[this.themeId]?.isGrandArena && this.activeGrandArena);
  }

  _isImmersionArenaActive() {
    return this._isCathedralActive() || this._isGrandArenaActive();
  }

  _applyCameraBounds(prevPos, curPos, target, opts = {}) {
    if (this._isCathedralActive()) {
      enforceCathedralBoundsAndSolidColumns(prevPos, curPos, target, opts);
    } else if (this._isGrandArenaActive()) {
      enforceGrandArenaBounds(curPos, target, this.activeGrandArena);
    }
  }

  _applyCathedralVisibility() {
    const theme = BOARD_THEMES[this.themeId];
    const isCathedralTheme = Boolean(theme?.isCathedral);
    const isGrandArenaTheme = Boolean(theme?.isGrandArena);
    const isImmersionTheme = isCathedralTheme || isGrandArenaTheme;
    const showCathedral = isCathedralTheme && Boolean(this.cathedralGroup);

    if (this.cathedralGroup) {
      this.cathedralGroup.visible = showCathedral;
    }
    if (this.cathedralLightsGroup) {
      this.cathedralLightsGroup.visible = showCathedral;
    }

    for (const [id, ar] of this._grandArenaMap.entries()) {
      const showAr = isGrandArenaTheme && id === this.themeId;
      ar.group.visible = showAr;
      ar.lightsGroup.visible = showAr;
    }

    if (isGrandArenaTheme) {
      const arena = getOrBuildGrandArena(this.themeId, this.renderer, this.isCoarsePointer);
      if (!this._grandArenaMap.has(this.themeId)) {
        this._grandArenaMap.set(this.themeId, arena);
        this.grandArenaContainer.add(arena.group);
        this.grandArenaContainer.add(arena.lightsGroup);
      }
      arena.group.visible = true;
      arena.lightsGroup.visible = true;
      this.activeGrandArena = arena;
    } else {
      this.activeGrandArena = null;
    }

    if (this.ambientLight) this.ambientLight.visible = !showCathedral && !isGrandArenaTheme;
    if (this.dirLight) this.dirLight.visible = !showCathedral && !isGrandArenaTheme;
    if (this.rimLight) this.rimLight.visible = !showCathedral && !isGrandArenaTheme;
    if (this.warmLight) this.warmLight.visible = !showCathedral && !isGrandArenaTheme;
    if (this.floorMesh) this.floorMesh.visible = !isImmersionTheme;

    if (showCathedral) {
      const variantId = theme?.cathedralVariant || 'gothic_cathedral';
      applyCathedralVariant(variantId);
      if (!this._cathedralEnvCache[variantId]) {
        this._cathedralEnvCache[variantId] = createCathedralPMREMEnvironment(this.renderer, variantId);
      }
      this._cathedralEnvTex = this._cathedralEnvCache[variantId];
      this.scene.environment = this._cathedralEnvTex;
      if ('environmentIntensity' in this.scene) {
        this.scene.environmentIntensity = 0.24;
      }
      this.controls.minDistance = 2.8;
      this.controls.maxDistance = 68.0;
      this.controls.maxPolarAngle = Math.PI * 0.88;
      this.controls.minPolarAngle = 0.05;
    } else if (isGrandArenaTheme && this.activeGrandArena) {
      this.scene.environment = this.activeGrandArena.envTex || this._roomEnvTex;
      if ('environmentIntensity' in this.scene) {
        this.scene.environmentIntensity = theme?.envIntensity ?? 0.52;
      }
      this.controls.minDistance = 2.8;
      this.controls.maxDistance = this.activeGrandArena.maxCamRadius ?? 28.0;
      this.controls.maxPolarAngle = Math.PI * 0.88;
      this.controls.minPolarAngle = 0.05;
    } else {
      this.scene.environment = this._roomEnvTex;
      if ('environmentIntensity' in this.scene) {
        this.scene.environmentIntensity = 1.0;
      }
      this.controls.minDistance = 5.5;
      this.controls.maxDistance = 24.0;
      this.controls.maxPolarAngle = Math.PI * 0.47;
      this.controls.minPolarAngle = 0.15;
    }
  }

  setCinematicCaptures(enabled) {
    this.cinematicCaptures = Boolean(enabled);
  }

  setCameraKeySpeedPercent(pct) {
    const num = Number(pct);
    const val = Number.isFinite(num) ? Math.max(1, Math.min(200, num)) : 35;
    this.cameraKeySpeedPct = val;
    return val;
  }

  setCameraRotSpeedPercent(pct) {
    const num = Number(pct);
    const val = Number.isFinite(num) ? Math.max(1, Math.min(200, num)) : 35;
    this.cameraRotSpeedPct = val;
    return val;
  }

  setWallStoneLook(idx = 0) {
    return wizardAssetStore.setWallStoneLook(idx);
  }

  setFloorStoneLook(idx = 0) {
    return wizardAssetStore.setFloorStoneLook(idx);
  }

  setLightingMode(modeId = 'dim') {
    const cfg = LIGHTING_MODES[modeId] || LIGHTING_MODES.dim;
    this.lightingMode = cfg.id;

    if (this.ambientLight) this.ambientLight.intensity = cfg.ambientIntensity;
    if (this.dirLight) this.dirLight.intensity = cfg.dirIntensity;
    if (this.rimLight) this.rimLight.intensity = cfg.rimIntensity;
    if (this.warmLight) this.warmLight.intensity = cfg.warmIntensity;

    const theme = BOARD_THEMES[this.themeId] || BOARD_THEMES.dark_obsidian;
    const isCath = this._isCathedralActive();
    const isGrandArena = this._isGrandArenaActive();
    const isImmersion = isCath || isGrandArena;
    if (this.renderer) {
      const baseExp = isImmersion ? cfg.cathedralExposure : cfg.exposure;
      this.renderer.toneMappingExposure = baseExp * (theme.exposureScale ?? 1.0);
    }

    if (this.cathedralLightsBundle) {
      const m = cfg.cathedralLightMult;
      const b = this.cathedralLightsBundle;
      b.hemiLight.intensity = (b.hemiLight.userData.baseIntensity || 0.62) * m;
      b.keyLight.intensity = (b.keyLight.userData.baseIntensity || 2.55) * m;
      b.rimLight.intensity = (b.rimLight.userData.baseIntensity || 0.72) * m;
      b.southFillLight.intensity = (b.southFillLight.userData.baseIntensity || 0.52) * m;
      for (const wl of b.windowLights) {
        wl.intensity = (wl.userData.baseIntensity || 4.0) * m;
      }
      for (const bl of b.brazierLights) {
        bl.intensity = (bl.userData.baseIntensity || 4.35) * m;
      }
    }

    if (this.activeGrandArena?.lightsGroup) {
      const m = cfg.cathedralLightMult;
      this.activeGrandArena.lightsGroup.traverse((child) => {
        if (child.isLight) {
          child.intensity = (child.userData.baseIntensity ?? child.intensity) * m;
        }
      });
    }

    const bg = new THREE.Color(theme.bgColor).multiplyScalar(
      isImmersion ? Math.max(0.7, cfg.bgMultiplier) : cfg.bgMultiplier
    );
    this.scene.background = bg;
    if (this.scene.fog) {
      const fogCol = isGrandArena
        ? new THREE.Color(theme.fogColor || theme.bgColor).multiplyScalar(Math.max(0.7, cfg.bgMultiplier))
        : bg;
      this.scene.fog.color.copy(fogCol);
    }
    if (this.floorMesh?.material) {
      this.floorMesh.material.color.copy(bg);
    }
    if (this.ambientGroup) {
      this.ambientGroup.visible = !isImmersion && Boolean(cfg.showAmbientParticles);
    }
    for (const mesh of this.squareMeshes.values()) {
      if (mesh.material && 'clearcoat' in mesh.material) {
        mesh.material.clearcoat = isImmersion ? Math.min(0.32, cfg.tileClearcoat) : cfg.tileClearcoat;
      }
    }
    this.markShadowDirty();
  }

  setMoveLightGuides(enabled) {
    this.moveLightGuides = Boolean(enabled);
    if (this._lastHighlightOpts) {
      this.updateHighlights(this._lastHighlightOpts);
    }
  }

  _buildBoard() {
    while (this.boardGroup.children.length > 0) {
      this.boardGroup.remove(this.boardGroup.children[0]);
    }
    this.squareMeshes.clear();

    const theme = BOARD_THEMES[this.themeId] || BOARD_THEMES.dark_obsidian;
    const isImmersion = Boolean(theme.isCathedral || theme.isGrandArena);
    this.scene.background = new THREE.Color(theme.bgColor);
    const fogHex = theme.fogColor || theme.bgColor;
    const fogDens = theme.isGrandArena
      ? (theme.fogDensity ?? 0.003)
      : isImmersion
        ? 0.015 / WIZARD_SCALE
        : 0.02;
    this.scene.fog = new THREE.FogExp2(fogHex, fogDens);

    if (isImmersion) {
      // Tabuleiro gótico sentado sobre o Altar de Obsidiana da catedral (altar top em y ≈ -0.156)
      const tileH = 0.106;
      const tileGeo = new THREE.BoxGeometry(0.985, tileH, 0.985);

      const groutGeo = new THREE.BoxGeometry(8.06, 0.03, 8.06);
      const groutMat = new THREE.MeshStandardMaterial({
        color: theme.groutColor || '#0e1016',
        roughness: 0.55,
        metalness: 0.2,
      });
      const groutMesh = new THREE.Mesh(groutGeo, groutMat);
      groutMesh.position.y = -0.12;
      groutMesh.receiveShadow = true;
      this.boardGroup.add(groutMesh);

      for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
          const rank = 8 - r;
          const square = `${FILES[f]}${rank}`;
          const isLight = (r + f) % 2 === 0;
          const tileHex = isLight ? theme.lightSquare : theme.darkSquare;
          const tileTex = createProceduralTileTexture(tileHex, isLight, this.themeId, square);
          const mat = new THREE.MeshPhysicalMaterial({
            map: tileTex,
            roughness: isLight ? 0.38 : 0.28,
            metalness: isLight ? 0.06 : 0.18,
            clearcoat: 0.22,
          });
          const mesh = new THREE.Mesh(tileGeo, mat);
          const { x, z } = squareToCoords(square);
          mesh.position.set(x, -tileH * 0.5, z);
          mesh.receiveShadow = true;
          mesh.userData = { square, isLight };
          this.boardGroup.add(mesh);
          this.squareMeshes.set(square, mesh);
        }
      }

      // Moldura esculpida ao redor do tabuleiro 8x8
      const halfB = 4.0 * SQUARE_SIZE;
      const rimW = 0.176;
      const rimH = 0.123;
      const horizGeo = new THREE.BoxGeometry(halfB * 2 + rimW * 2, rimH, rimW);
      const vertGeo = new THREE.BoxGeometry(rimW, rimH, halfB * 2);
      const rimMat = getCachedWizardMat({
        color: theme.frameAccent || '#d4af37',
        roughness: 0.26,
        metalness: 0.86,
        clearcoat: 0.2,
      });
      for (const s of [-1, 1]) {
        const hBar = new THREE.Mesh(horizGeo, rimMat);
        hBar.position.set(0, -rimH * 0.45, s * (halfB + rimW * 0.5));
        hBar.receiveShadow = true;
        this.boardGroup.add(hBar);

        const vBar = new THREE.Mesh(vertGeo, rimMat);
        vBar.position.set(s * (halfB + rimW * 0.5), -rimH * 0.45, 0);
        vBar.receiveShadow = true;
        this.boardGroup.add(vBar);
      }
      this.floorMesh = null;
      this.markShadowDirty();
      return;
    }

    // Temas padrão com pedestal próprio
    const frameGeo = new THREE.BoxGeometry(9.4, 0.36, 9.4);
    const frameMat = new THREE.MeshStandardMaterial({
      color: theme.frame,
      metalness: 0.4,
      roughness: 0.3,
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.position.y = -0.24;
    frameMesh.receiveShadow = true;
    frameMesh.castShadow = true;
    this.boardGroup.add(frameMesh);

    const trimGeo = new THREE.BoxGeometry(8.28, 0.24, 8.28);
    const trimMat = new THREE.MeshStandardMaterial({
      color: theme.frameAccent,
      metalness: 0.8,
      roughness: 0.2,
      emissive: theme.emissiveGrid ? new THREE.Color(theme.emissiveGrid) : new THREE.Color('#000000'),
      emissiveIntensity: theme.emissiveGrid ? 0.55 : 0,
    });
    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    trimMesh.position.y = -0.16;
    trimMesh.receiveShadow = true;
    this.boardGroup.add(trimMesh);

    const groutGeo = new THREE.BoxGeometry(8.06, 0.10, 8.06);
    const groutMat = new THREE.MeshStandardMaterial({
      color: theme.groutColor || '#0a0f18',
      roughness: 0.5,
      metalness: 0.25,
    });
    const groutMesh = new THREE.Mesh(groutGeo, groutMat);
    groutMesh.position.y = -0.08;
    groutMesh.receiveShadow = true;
    this.boardGroup.add(groutMesh);

    const tileGeo = new THREE.BoxGeometry(0.96, 0.10, 0.96);

    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const rank = 8 - r;
        const square = `${FILES[f]}${rank}`;
        const isLight = (r + f) % 2 === 0;
        const tileHex = isLight ? theme.lightSquare : theme.darkSquare;
        const tileTex = createProceduralTileTexture(tileHex, isLight, this.themeId, square);
        const mat = new THREE.MeshPhysicalMaterial({
          map: tileTex,
          roughness: theme.roughness,
          metalness: theme.metalness,
          clearcoat: 0.55,
        });
        const mesh = new THREE.Mesh(tileGeo, mat);
        const { x, z } = squareToCoords(square);
        mesh.position.set(x, -0.05, z);
        mesh.receiveShadow = true;
        mesh.userData = { square, isLight };
        this.boardGroup.add(mesh);
        this.squareMeshes.set(square, mesh);
      }
    }

    const labelColor = theme.frameAccent;
    for (let i = 0; i < 8; i++) {
      const fileLabel = createCoordinateLabelMesh(FILES[i].toUpperCase(), labelColor);
      fileLabel.position.set((i - 3.5) * SQUARE_SIZE, -0.055, 4.42);
      this.boardGroup.add(fileLabel);

      const fileLabelTop = createCoordinateLabelMesh(FILES[i].toUpperCase(), labelColor);
      fileLabelTop.position.set((i - 3.5) * SQUARE_SIZE, -0.055, -4.42);
      fileLabelTop.rotation.z = Math.PI;
      this.boardGroup.add(fileLabelTop);

      const rankNum = String(8 - i);
      const rankLabelLeft = createCoordinateLabelMesh(rankNum, labelColor);
      rankLabelLeft.position.set(-4.42, -0.055, (i - 3.5) * SQUARE_SIZE);
      this.boardGroup.add(rankLabelLeft);

      const rankLabelRight = createCoordinateLabelMesh(rankNum, labelColor);
      rankLabelRight.position.set(4.42, -0.055, (i - 3.5) * SQUARE_SIZE);
      rankLabelRight.rotation.z = Math.PI;
      this.boardGroup.add(rankLabelRight);
    }

    const floorGeo = new THREE.CircleGeometry(14, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: theme.bgColor,
      roughness: 0.75,
      metalness: 0.2,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.44;
    floor.receiveShadow = true;
    this.floorMesh = floor;
    this.boardGroup.add(floor);

    this._buildAmbientParticles(theme.frameAccent || '#9a7b4f');
    this.markShadowDirty();
  }

  _buildAmbientParticles(accentHex) {
    while (this.ambientGroup.children.length > 0) {
      const c = this.ambientGroup.children[0];
      this.ambientGroup.remove(c);
      c.geometry?.dispose();
      c.material?.dispose();
    }
    const count = 48;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const radius = 5.2 + Math.random() * 5.2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 0.2 + Math.random() * 4.2;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: accentHex,
      size: 0.08,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    this.ambientGroup.add(points);
  }

  setBoardTheme(themeId) {
    const resolvedId = LEGACY_BOARD_THEME_MAP[themeId] || themeId;
    if (!BOARD_THEMES[resolvedId]) return;
    this.themeId = resolvedId;
    this._buildBoard();
    this._applyCathedralVisibility();
    this.setLightingMode(this.lightingMode);
    if (!this.menuOrbit) {
      this.setCameraView(this._currentCameraPreset || 'player', { immediate: false, allowFlip: false });
    }
    this.markShadowDirty();
  }

  _bindShiftAxisLock() {
    const dom = this.renderer.domElement;

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Shift') this._isShiftKeyDown = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Shift') {
        this._isShiftKeyDown = false;
        this._shiftDragState.lockedAxis = null;
      }
    });

    dom.addEventListener(
      'pointerdown',
      (e) => {
        this._shiftDragState.active = true;
        this._shiftDragState.startX = e.clientX;
        this._shiftDragState.startY = e.clientY;
        this._shiftDragState.lockedAxis = null;
        if (e.shiftKey) {
          this._isShiftKeyDown = true;
          if (e.button === 0) {
            try {
              Object.defineProperty(e, 'shiftKey', {
                get: () => false,
                configurable: true,
              });
            } catch {
              // ignore non-configurable
            }
          }
        }
      },
      { capture: true }
    );

    window.addEventListener('pointerup', () => {
      this._shiftDragState.active = false;
      this._shiftDragState.lockedAxis = null;
    });

    const self = this;
    if (typeof this.controls._handleMouseMoveRotate === 'function') {
      const origRotate = this.controls._handleMouseMoveRotate.bind(this.controls);
      this.controls._handleMouseMoveRotate = function (event) {
        if (event.shiftKey || self._isShiftKeyDown) {
          const dx = Math.abs(event.clientX - self._shiftDragState.startX);
          const dy = Math.abs(event.clientY - self._shiftDragState.startY);
          if (!self._shiftDragState.lockedAxis && (dx > 2 || dy > 2)) {
            self._shiftDragState.lockedAxis = dx >= dy ? 'x' : 'y';
          }
          if (self._shiftDragState.lockedAxis === 'x' && this._rotateStart) {
            return origRotate({ clientX: event.clientX, clientY: this._rotateStart.y });
          }
          if (self._shiftDragState.lockedAxis === 'y' && this._rotateStart) {
            return origRotate({ clientX: this._rotateStart.x, clientY: event.clientY });
          }
        } else {
          self._shiftDragState.lockedAxis = null;
        }
        return origRotate(event);
      };
    }

    if (typeof this.controls._handleMouseMovePan === 'function') {
      const origPan = this.controls._handleMouseMovePan.bind(this.controls);
      this.controls._handleMouseMovePan = function (event) {
        if (event.shiftKey || self._isShiftKeyDown) {
          const dx = Math.abs(event.clientX - self._shiftDragState.startX);
          const dy = Math.abs(event.clientY - self._shiftDragState.startY);
          if (!self._shiftDragState.lockedAxis && (dx > 2 || dy > 2)) {
            self._shiftDragState.lockedAxis = dx >= dy ? 'x' : 'y';
          }
          if (self._shiftDragState.lockedAxis === 'x' && this._panStart) {
            return origPan({ clientX: event.clientX, clientY: this._panStart.y });
          }
          if (self._shiftDragState.lockedAxis === 'y' && this._panStart) {
            return origPan({ clientX: this._panStart.x, clientY: event.clientY });
          }
        } else {
          self._shiftDragState.lockedAxis = null;
        }
        return origPan(event);
      };
    }
  }

  _bindCameraFlightKeys() {
    const isTyping = (el) => {
      if (!el) return false;
      const tag = el.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) return true;
      if (tag === 'INPUT') {
        const tp = (el.type || 'text').toLowerCase();
        return !['range', 'checkbox', 'button'].includes(tp);
      }
      return false;
    };

    const MOVE_CODES = new Set([
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'KeyR',
      'KeyF',
      'KeyQ',
      'KeyE',
    ]);
    const SHIFT_ARROW_CODES = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

    window.addEventListener('keydown', (e) => {
      if (isTyping(document.activeElement) || this.menuOrbit) return;
      if (MOVE_CODES.has(e.code)) {
        this.heldCameraKeys.add(e.code);
      } else if (SHIFT_ARROW_CODES.has(e.code) && e.shiftKey) {
        e.preventDefault();
        this.heldCameraKeys.add(e.code);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.heldCameraKeys.delete(e.code);
      if (e.key === 'Shift') {
        for (const c of SHIFT_ARROW_CODES) this.heldCameraKeys.delete(c);
      }
    });

    window.addEventListener('blur', () => {
      this.heldCameraKeys.clear();
      this._isShiftKeyDown = false;
      this._shiftDragState.lockedAxis = null;
    });
  }

  _updatePointerRay(e) {
    const dom = this.renderer.domElement;
    const rect = dom.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
  }

  _getSquareFromPointerEvent(e) {
    this._updatePointerRay(e);
    const targets = [...this.piecesGroup.children, ...this.squareMeshes.values()];
    const hits = this.raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj && !obj.userData?.square) {
        obj = obj.parent;
      }
      return obj?.userData?.square || null;
    }
    return null;
  }

  _updateDragFloorRing(x, z, isValidTarget) {
    if (!this.dragFloorRing) {
      this.dragFloorRing = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.44, 32),
        new THREE.MeshBasicMaterial({
          color: '#c29b61',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.78,
        })
      );
      this.dragFloorRing.rotation.x = -Math.PI / 2;
      this.effectsGroup.add(this.dragFloorRing);
    }
    this.dragFloorRing.position.set(x, 0.025, z);
    this.dragFloorRing.material.color.set(isValidTarget ? '#6fa889' : '#c29b61');
  }

  _clearDragFloorRing() {
    if (this.dragFloorRing) {
      this.effectsGroup.remove(this.dragFloorRing);
      this.dragFloorRing.geometry.dispose();
      this.dragFloorRing.material.dispose();
      this.dragFloorRing = null;
    }
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    const finishDragOrClick = (e, cancelled = false) => {
      if (e?.pointerType === 'touch') {
        this._activeTouchPointers.delete(e.pointerId);
      }

      if (this.dragState) {
        const drag = this.dragState;
        this.dragState = null;
        this.controls.enabled = true;
        this._clearDragFloorRing();
        dom.style.cursor = 'default';
        try {
          dom.releasePointerCapture(drag.pointerId);
        } catch {
          // ignore
        }

        drag.group.rotation.set(0, getRestingYaw(drag.group), 0);

        if (!cancelled && drag.hasMoved) {
          const dropSq = drag.hoverSquare;
          if (
            dropSq &&
            dropSq !== drag.fromSquare &&
            this.legalMoveTargets.has(dropSq) &&
            this.onPieceDrop
          ) {
            this.onPieceDrop(drag.fromSquare, dropSq);
            return;
          }
          const origin = squareToCoords(drag.fromSquare);
          this.activeAnimations.push({
            group: drag.group,
            startPos: drag.group.position.clone(),
            endPos: new THREE.Vector3(origin.x, 0, origin.z),
            progress: 0,
            duration: 0.24,
            arcHeight: 0.25,
            tiltFactor: 0.05,
            landingColor: '#c29b61',
          });
          return;
        }

        if (!cancelled && !drag.hasMoved && drag.wasSelected && this.onSquareClick) {
          this.onSquareClick(drag.fromSquare);
        }
        return;
      }

      if (cancelled) return;
      const dx = e.clientX - this._pointerDownPos.x;
      const dy = e.clientY - this._pointerDownPos.y;
      const tapThreshold = e.pointerType === 'touch' ? 14 : 8;
      if (Math.hypot(dx, dy) > tapThreshold) return;

      const sq = this._getSquareFromPointerEvent(e);
      if (sq && this.onSquareClick) {
        this.onSquareClick(sq);
      }
    };

    dom.addEventListener('contextmenu', (e) => e.preventDefault());

    dom.addEventListener('pointerdown', (e) => {
      if (e.button === 2) {
        this._rightDragStartSq = this._getSquareFromPointerEvent(e);
        this.controls.enabled = false;
        return;
      }
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

      if (this.userArrows.length > 0 || this.userCircles.size > 0) {
        this.clearUserAnnotations();
      }

      if (e.pointerType === 'touch') {
        this._activeTouchPointers.add(e.pointerId);
        if (this._activeTouchPointers.size > 1) {
          if (this.dragState) finishDragOrClick(e, true);
          this.controls.enabled = true;
          return;
        }
      }

      this._pointerDownPos = { x: e.clientX, y: e.clientY };

      const sq = this._getSquareFromPointerEvent(e);
      if (sq && this.canDragSquare(sq) && this.pieceMeshes.has(sq)) {
        const wasSelected = this.selectedSquare === sq;
        if (!wasSelected && this.onPieceSelect) {
          this.onPieceSelect(sq);
        }
        const group = this.pieceMeshes.get(sq);
        if (group) {
          this.dragState = {
            fromSquare: sq,
            wasSelected,
            group,
            hasMoved: false,
            pointerId: e.pointerId,
            pointerType: e.pointerType,
            targetX: group.position.x,
            targetZ: group.position.z,
            hoverSquare: sq,
            sparkAcc: 0,
          };
          this.controls.enabled = false;
          try {
            dom.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
          dom.style.cursor = 'grabbing';
        }
      }
    });

    dom.addEventListener('pointermove', (e) => {
      if (this.dragState) {
        const drag = this.dragState;
        const dx = e.clientX - this._pointerDownPos.x;
        const dy = e.clientY - this._pointerDownPos.y;
        const dragThreshold = drag.pointerType === 'touch' || e.pointerType === 'touch' ? 12 : 7;
        if (Math.hypot(dx, dy) > dragThreshold) {
          drag.hasMoved = true;
        }

        this._updatePointerRay(e);
        if (this.raycaster.ray.intersectPlane(this.dragPlane, this.dragIntersect)) {
          const clampedX = Math.max(-4.35, Math.min(4.35, this.dragIntersect.x));
          const clampedZ = Math.max(-4.35, Math.min(4.35, this.dragIntersect.z));
          const hoverSq = coordsToSquare(clampedX, clampedZ);
          const isLegal = Boolean(hoverSq && this.legalMoveTargets.has(hoverSq));

          if (isLegal) {
            const dest = squareToCoords(hoverSq);
            const snapLerp = drag.pointerType === 'touch' || e.pointerType === 'touch' ? 0.42 : 0.36;
            drag.targetX = THREE.MathUtils.lerp(clampedX, dest.x, snapLerp);
            drag.targetZ = THREE.MathUtils.lerp(clampedZ, dest.z, snapLerp);
            if (hoverSq !== this.hoveredTargetSquare) {
              this.hoveredTargetSquare = hoverSq;
              this._renderGhostPreview(hoverSq);
            }
          } else {
            drag.targetX = clampedX;
            drag.targetZ = clampedZ;
            if (this.hoveredTargetSquare) {
              this.hoveredTargetSquare = null;
              this._clearGhostPreview();
            }
          }
          drag.hoverSquare = hoverSq;
          this._updateDragFloorRing(drag.targetX, drag.targetZ, isLegal);
        }
        return;
      }

      if (!this.selectedSquare || this.legalMoveTargets.size === 0) {
        if (this.hoveredTargetSquare) {
          this.hoveredTargetSquare = null;
          this._clearGhostPreview();
        }
        dom.style.cursor = 'default';
        return;
      }

      const sq = this._getSquareFromPointerEvent(e);
      if (sq && this.legalMoveTargets.has(sq)) {
        dom.style.cursor = 'pointer';
        if (sq !== this.hoveredTargetSquare) {
          this.hoveredTargetSquare = sq;
          this._renderGhostPreview(sq);
        }
      } else {
        dom.style.cursor = sq ? 'pointer' : 'default';
        if (this.hoveredTargetSquare) {
          this.hoveredTargetSquare = null;
          this._clearGhostPreview();
        }
      }
    });

    dom.addEventListener('pointerup', (e) => {
      if (e.button === 2) {
        this.controls.enabled = true;
        const endSq = this._getSquareFromPointerEvent(e);
        const startSq = this._rightDragStartSq;
        this._rightDragStartSq = null;
        if (startSq && endSq) {
          if (startSq === endSq) {
            if (this.userCircles.has(endSq)) this.userCircles.delete(endSq);
            else this.userCircles.add(endSq);
          } else {
            const idx = this.userArrows.findIndex((a) => a.from === startSq && a.to === endSq);
            if (idx >= 0) this.userArrows.splice(idx, 1);
            else this.userArrows.push({ from: startSq, to: endSq });
          }
          this._renderUserAnnotations();
        }
        return;
      }
      finishDragOrClick(e, false);
    });

    dom.addEventListener('pointercancel', (e) => {
      if (this._rightDragStartSq) {
        this._rightDragStartSq = null;
        this.controls.enabled = true;
      }
      finishDragOrClick(e, true);
    });

    const onViewportResize = () => {
      this.resize();
      setTimeout(() => this.resize(), 220);
      setTimeout(() => this.resize(), 450);
    };
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', onViewportResize);
    window.visualViewport?.addEventListener('resize', () => this.resize());
  }

  _clearGhostPreview() {
    while (this.ghostGroup.children.length > 0) {
      this.ghostGroup.remove(this.ghostGroup.children[0]);
    }
  }

  _getGhostMaterial(isCapture) {
    if (isCapture) {
      if (!this._ghostCaptureMat) {
        this._ghostCaptureMat = new THREE.MeshPhysicalMaterial({
          color: '#c95b63',
          emissive: '#c95b63',
          emissiveIntensity: 0.15,
          transparent: true,
          opacity: 0.34,
          roughness: 0.35,
          metalness: 0.08,
          depthWrite: false,
        });
      }
      return this._ghostCaptureMat;
    }
    if (!this._ghostMoveMat) {
      this._ghostMoveMat = new THREE.MeshPhysicalMaterial({
        color: '#74a88e',
        emissive: '#74a88e',
        emissiveIntensity: 0.15,
        transparent: true,
        opacity: 0.34,
        roughness: 0.35,
        metalness: 0.08,
        depthWrite: false,
      });
    }
    return this._ghostMoveMat;
  }

  _renderGhostPreview(targetSquare) {
    if (!this.selectedSquare || !this.pieceMeshes.has(this.selectedSquare)) {
      this._clearGhostPreview();
      return;
    }

    const sourcePiece = this.pieceMeshes.get(this.selectedSquare);
    const { type, color } = sourcePiece.userData;
    const pieceCfg = this.lastCustomization?.pieces?.[type];
    const cacheKey = `${type}:${color}:${pieceCfg?.style || 'wizard_stone'}:${pieceCfg?.heightScale || 1}:${hasWizardPieceTemplate(type) ? 1 : 0}`;

    const isCapture = Boolean(this.legalMoveTargets.get(targetSquare)?.captured);
    const ghostMat = this._getGhostMaterial(isCapture);

    let ghostMesh = this._ghostPieceCache.get(cacheKey);
    if (!ghostMesh) {
      ghostMesh = buildChessPiece3D(type, color, pieceCfg);
      ghostMesh.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = false;
          child.receiveShadow = false;
          child.material = ghostMat;
        }
      });
      ghostMesh.userData.ghostFloat = true;
      ghostMesh.userData.lastMat = ghostMat;
      this._ghostPieceCache.set(cacheKey, ghostMesh);
    } else if (ghostMesh.userData.lastMat !== ghostMat) {
      ghostMesh.traverse((child) => {
        if (child.isMesh) {
          child.material = ghostMat;
        }
      });
      ghostMesh.userData.lastMat = ghostMat;
    }

    if (this.ghostGroup.children.length !== 1 || this.ghostGroup.children[0] !== ghostMesh) {
      this._clearGhostPreview();
      this.ghostGroup.add(ghostMesh);
    }

    const { x, z } = squareToCoords(targetSquare);
    ghostMesh.position.set(x, 0.04, z);
  }

  _getAspectZoomMultiplier() {
    const w = this.container?.clientWidth || window.innerWidth;
    const h = this.container?.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    if (aspect < 1.0) {
      return Math.min(2.05, Math.max(1.0, 1.12 / Math.max(0.48, aspect)));
    }
    if (h <= 480) {
      return aspect > 2.0 ? 1.15 : 1.08;
    }
    return 1.0;
  }

  resize() {
    if (!this.container) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (!this.menuOrbit && !this.isAnimatingMove && !this.checkmateState.active) {
      this.setCameraView(this._currentCameraPreset || 'player', {
        immediate: false,
        allowFlip: false,
      });
    }
  }

  setCameraView(preset = 'player', opts = {}) {
    const { immediate = false, allowFlip = false } = opts || {};
    this.menuOrbit = false;
    const isCath = this._isImmersionArenaActive();
    const zoom = this._getAspectZoomMultiplier();

    let resolvedPreset = preset;
    if (preset === 'w' || preset === 'b') {
      this._playerCamSide = preset;
      resolvedPreset = 'player';
    } else if (allowFlip && this._currentCameraPreset === preset) {
      if (preset === 'player') {
        this._playerCamSide = this._playerCamSide === 'w' ? 'b' : 'w';
      } else if (preset === 'top') {
        this._overheadCamSide = this._overheadCamSide === 'w' ? 'b' : 'w';
      } else if (preset === 'side') {
        this._sideCamSide = this._sideCamSide === 'east' ? 'west' : 'east';
      } else if (preset === 'wide') {
        this._cathedralWideSide = this._cathedralWideSide === 'north' ? 'south' : 'north';
      }
    }

    this._currentCameraPreset = resolvedPreset;

    let basePos;
    let target;

    if (resolvedPreset === 'player') {
      const zSign = this._playerCamSide === 'b' ? -1 : 1;
      if (isCath) {
        basePos = new THREE.Vector3(0, 4.25, zSign * 8.0);
        target = new THREE.Vector3(0, 0.22, zSign * -0.44);
      } else {
        basePos = new THREE.Vector3(0, 7.6, zSign * 8.2);
        target = new THREE.Vector3(0, 0.15, 0);
      }
    } else if (resolvedPreset === 'top') {
      const zSign = this._overheadCamSide === 'b' ? -1 : 1;
      if (isCath) {
        basePos = new THREE.Vector3(0, 17.8, zSign * 10.7);
        target = new THREE.Vector3(0, 0.015, 0);
      } else {
        basePos = new THREE.Vector3(0, 11.5, zSign * 0.6);
        target = new THREE.Vector3(0, 0.15, 0);
      }
    } else if (resolvedPreset === 'side') {
      const xSign = this._sideCamSide === 'west' ? -1 : 1;
      if (isCath) {
        basePos = new THREE.Vector3(xSign * 8.38, 3.16, 0);
        target = new THREE.Vector3(0, 0.19, 0);
      } else {
        basePos = new THREE.Vector3(xSign * 9.2, 4.2, 0);
        target = new THREE.Vector3(0, 0.2, 0);
      }
    } else if (resolvedPreset === 'wide') {
      const isNorth = this._cathedralWideSide === 'north';
      if (isCath) {
        basePos = new THREE.Vector3(0, 5.22, isNorth ? 19.56 : -19.56);
        target = new THREE.Vector3(0, 3.46, isNorth ? -7.35 : 7.35);
      } else {
        basePos = new THREE.Vector3(0, 7.0, isNorth ? 13.5 : -13.5);
        target = new THREE.Vector3(0, 0.6, 0);
      }
    } else if (resolvedPreset === 'cinematic') {
      basePos = new THREE.Vector3(6.8, isCath ? 4.8 : 6.2, 7.0);
      target = new THREE.Vector3(0, 0.2, 0);
    } else {
      basePos = new THREE.Vector3(0, isCath ? 4.25 : 7.6, isCath ? 8.0 : 8.2);
      target = new THREE.Vector3(0, 0.2, 0);
    }

    basePos.multiplyScalar(zoom);
    this._applyCameraBounds(basePos, basePos, target, { isAnimatingMove: true });

    if (immediate) {
      this.cameraGoal = null;
      this.camera.position.copy(basePos);
      this.controls.target.copy(target);
      this.controls.update();
      this.camera.lookAt(this.controls.target);
    } else {
      this.cameraGoal = { pos: basePos, target };
    }
  }

  flipCameraSide() {
    this._playerCamSide = this._playerCamSide === 'w' ? 'b' : 'w';
    this.setCameraView('player', { immediate: false, allowFlip: false });
    return this._playerCamSide;
  }

  setMenuOrbit(enabled) {
    this.menuOrbit = Boolean(enabled);
    if (this.menuOrbit) {
      this.heldCameraKeys.clear();
      this.cameraGoal = null;
      this.controls.target.set(0, this._isImmersionArenaActive() ? 0.55 : 0.25, 0);
    }
  }

  // ===========================================================================
  // Física de Estilhaçamento de Pedra (Shatter Debris)
  // ===========================================================================
  clearShatterDebris() {
    for (const d of this.shatterDebris) {
      this.particlesGroup.remove(d.mesh);
    }
    this.shatterDebris.length = 0;
  }

  spawnStoneShatter(worldPos, colorSide, customHex = null, shardCount = 32) {
    const S = WIZARD_SCALE;
    let mat = colorSide === 'w' ? WIZARD_SHARED_MATS.whitePieceMat : WIZARD_SHARED_MATS.blackPieceMat;
    if (customHex) {
      const hexStr = typeof customHex === 'number' ? `#${customHex.toString(16).padStart(6, '0')}` : String(customHex);
      mat = getCachedWizardMat({
        color: hexStr,
        roughness: 0.35,
        metalness: 0.18,
      });
    }

    for (let i = 0; i < shardCount; i++) {
      const baseScale = (0.024 + Math.random() * 0.048) * S;
      const frag = new THREE.Mesh(this._sharedShardGeo, mat);
      frag.scale.setScalar(baseScale);
      frag.position.set(
        worldPos.x + (Math.random() - 0.5) * 0.16 * S,
        worldPos.y + (0.10 + Math.random() * 0.28) * S,
        worldPos.z + (Math.random() - 0.5) * 0.16 * S
      );
      frag.castShadow = true;
      this.particlesGroup.add(frag);
      this.shatterDebris.push({
        mesh: frag,
        ownMat: false,
        baseScale,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 2.2 * S,
          (1.2 + Math.random() * 2.0) * S,
          (Math.random() - 0.5) * 2.2 * S
        ),
        rotVel: new THREE.Vector3(
          Math.random() * 9,
          Math.random() * 9,
          Math.random() * 9
        ),
        life: 2.2,
      });
    }

    if (this.impactFlashLight) {
      this.impactFlashLight.position.set(worldPos.x, worldPos.y + 0.4 * S, worldPos.z);
      this.impactFlashLight.intensity = 7.5 * Math.pow(S, 1.5);
    }
    this.markShadowDirty();
  }

  _spawnKingFallImpact(worldPos, colorSide, customHex = null) {
    const S = WIZARD_SCALE;
    let mat =
      colorSide === 'w' ? WIZARD_SHARED_MATS.whitePieceMat : WIZARD_SHARED_MATS.blackPieceMat;
    if (customHex) {
      const hexStr = typeof customHex === 'number' ? `#${customHex.toString(16).padStart(6, '0')}` : String(customHex);
      mat = getCachedWizardMat({
        color: hexStr,
        roughness: 0.35,
        metalness: 0.18,
      });
    }
    for (let i = 0; i < 18; i++) {
      const baseScale = (0.015 + Math.random() * 0.028) * S;
      const frag = new THREE.Mesh(this._sharedShardGeo, mat);
      frag.scale.setScalar(baseScale);
      frag.position.set(
        worldPos.x + (Math.random() - 0.5) * 0.14 * S,
        (0.04 + Math.random() * 0.10) * S,
        worldPos.z + (Math.random() - 0.5) * 0.14 * S
      );
      frag.castShadow = true;
      this.particlesGroup.add(frag);
      this.shatterDebris.push({
        mesh: frag,
        ownMat: false,
        baseScale,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 1.45 * S,
          (0.65 + Math.random() * 1.25) * S,
          (Math.random() - 0.5) * 1.45 * S
        ),
        rotVel: new THREE.Vector3(
          Math.random() * 8,
          Math.random() * 8,
          Math.random() * 8
        ),
        life: 1.65,
      });
    }
    if (this.impactFlashLight) {
      this.impactFlashLight.position.set(worldPos.x, 0.35 * S, worldPos.z);
      this.impactFlashLight.intensity = 6.2 * Math.pow(S, 1.5);
    }
    this.markShadowDirty();
  }

  // ===========================================================================
  // Coreografia de Movimento & Duelo Cinemático de Captura (3 fases)
  // ===========================================================================
  completeCurrentMoveImmediately() {
    if (!this._activeMove) return;
    let safety = 0;
    while (this._activeMove && safety < 220) {
      const done = this._activeMove.step(0.05);
      if (done) {
        this._activeMove = null;
        break;
      }
      safety++;
    }
    if (this._activeMove) {
      this._activeMove.forceFinish();
      this._activeMove = null;
    }
  }

  _detachPieceMixer(group) {
    const mixer = group?.userData?.mixer;
    if (!mixer) return;
    mixer.stopAllAction();
    const idx = this.activeMixers.indexOf(mixer);
    if (idx >= 0) this.activeMixers.splice(idx, 1);
  }

  syncBoard(boardMatrix, customization, moveAnim = null) {
    this.lastBoardMatrix = boardMatrix;
    this.lastCustomization = customization;

    if (moveAnim && moveAnim.from && moveAnim.to && this.pieceMeshes.has(moveAnim.from)) {
      this.completeCurrentMoveImmediately();

      const movingGroup = this.pieceMeshes.get(moveAnim.from);
      const captureSquare =
        moveAnim.enPassantSquare && this.pieceMeshes.has(moveAnim.enPassantSquare)
          ? moveAnim.enPassantSquare
          : moveAnim.to;
      const capturedGroup =
        captureSquare === moveAnim.from ? null : this.pieceMeshes.get(captureSquare) || null;
      const isCapture = Boolean(capturedGroup);
      const wasDragged = movingGroup.position.y > 0.35;

      // Instantâneo ou Drag rápido (não move a câmera)
      if (moveAnim.instant || wasDragged) {
        if (capturedGroup) {
          const capPos = squareToCoords(captureSquare);
          this._detachPieceMixer(capturedGroup);
          this.piecesGroup.remove(capturedGroup);
          this.pieceMeshes.delete(captureSquare);
          this.spawnStoneShatter(
            new THREE.Vector3(capPos.x, 0, capPos.z),
            capturedGroup.userData?.color || 'b',
            capturedGroup.userData?.shatterColor || null
          );
          moveAnim.onClash?.();
          moveAnim.onImpact?.();
        }
        this.pieceMeshes.delete(moveAnim.from);
        movingGroup.userData.square = moveAnim.to;
        this.pieceMeshes.set(moveAnim.to, movingGroup);

        const destCoords = squareToCoords(moveAnim.to);
        if (moveAnim.instant) {
          movingGroup.position.set(destCoords.x, 0, destCoords.z);
          movingGroup.rotation.set(0, getRestingYaw(movingGroup), 0);
          if (moveAnim.rookFrom && moveAnim.rookTo && this.pieceMeshes.has(moveAnim.rookFrom)) {
            const rookGroup = this.pieceMeshes.get(moveAnim.rookFrom);
            this.pieceMeshes.delete(moveAnim.rookFrom);
            rookGroup.userData.square = moveAnim.rookTo;
            this.pieceMeshes.set(moveAnim.rookTo, rookGroup);
            const rDest = squareToCoords(moveAnim.rookTo);
            rookGroup.position.set(rDest.x, 0, rDest.z);
            rookGroup.rotation.set(0, getRestingYaw(rookGroup), 0);
          }
          if (moveAnim.promotion) {
            this.rebuildAllPieces(boardMatrix, customization);
          }
          this.markShadowDirty();
          moveAnim.onComplete?.();
          return;
        }

        this.activeAnimations.push({
          group: movingGroup,
          startPos: movingGroup.position.clone(),
          endPos: new THREE.Vector3(destCoords.x, 0, destCoords.z),
          progress: 0,
          duration: 0.22,
          arcHeight: 0.18,
          tiltFactor: 0.04,
          trailColor: isCapture ? '#c95b63' : '#c29b61',
          landingColor: isCapture ? '#c95b63' : '#c29b61',
          sparkAcc: 0,
          onComplete: () => {
            movingGroup.rotation.set(0, getRestingYaw(movingGroup), 0);
            if (moveAnim.promotion) {
              this.rebuildAllPieces(boardMatrix, customization);
            }
            this.markShadowDirty();
            moveAnim.onComplete?.();
          },
        });
        if (moveAnim.rookFrom && moveAnim.rookTo && this.pieceMeshes.has(moveAnim.rookFrom)) {
          const rookGroup = this.pieceMeshes.get(moveAnim.rookFrom);
          this.pieceMeshes.delete(moveAnim.rookFrom);
          rookGroup.userData.square = moveAnim.rookTo;
          this.pieceMeshes.set(moveAnim.rookTo, rookGroup);
          const rookDest = squareToCoords(moveAnim.rookTo);
          this.activeAnimations.push({
            group: rookGroup,
            startPos: rookGroup.position.clone(),
            endPos: new THREE.Vector3(rookDest.x, 0, rookDest.z),
            progress: 0,
            duration: 0.34,
            arcHeight: 0.35,
            tiltFactor: 0.08,
            trailColor: '#b89158',
            landingColor: '#b89158',
            sparkAcc: 0,
            onComplete: () => {
              rookGroup.rotation.set(0, getRestingYaw(rookGroup), 0);
              this.markShadowDirty();
            },
          });
        }
        return;
      }

      // Movimentação completa e Coreografia de Duelo 3D
      this._startConcreteChoreography(movingGroup, capturedGroup, captureSquare, boardMatrix, customization, moveAnim);
      return;
    }

    this.rebuildAllPieces(boardMatrix, customization);
    moveAnim?.onComplete?.();
  }

  _startConcreteChoreography(
    movingGroup,
    capturedGroup,
    captureSquare,
    boardMatrix,
    customization,
    moveAnim
  ) {
    const S = WIZARD_SCALE;
    const isCapture = Boolean(capturedGroup);
    const useCinematicDuel = isCapture && this.cinematicCaptures;
    const letter = movingGroup.userData?.type || moveAnim.pieceType || 'q';
    const wizardType = LETTER_TO_WIZARD_TYPE[letter] || 'queen';

    // Atualizar mapa lógico imediatamente
    if (capturedGroup) {
      this.pieceMeshes.delete(captureSquare);
    }
    this.pieceMeshes.delete(moveAnim.from);
    movingGroup.userData.square = moveAnim.to;
    this.pieceMeshes.set(moveAnim.to, movingGroup);

    const startCoords = squareToCoords(moveAnim.from);
    const endCoords = squareToCoords(moveAnim.to);
    const capCoords = squareToCoords(captureSquare);
    const startPos = new THREE.Vector3(startCoords.x, 0, startCoords.z);
    const endPos = new THREE.Vector3(endCoords.x, 0, endCoords.z);
    const defenderPos = new THREE.Vector3(capCoords.x, 0, capCoords.z);

    const dx = endPos.x - startPos.x;
    const dz = endPos.z - startPos.z;
    const dist = Math.hypot(dx, dz) || 1;
    const dirX = dx / dist;
    const dirZ = dz / dist;

    // Virar atacante para o destino (em peças não-rigged a frente é -Z para 'w' e +Z para 'b';
    // nas peças rigged a frente local é +Z, portanto Math.atan2(dx, dz))
    const moveYaw = movingGroup.userData?.isRiggedWizard
      ? Math.atan2(dx, dz)
      : movingGroup.userData?.color === 'w'
      ? Math.atan2(-dx, -dz)
      : Math.atan2(dx, dz);
    movingGroup.rotation.y = moveYaw;
    if (movingGroup.userData?.isRiggedWizard) {
      movingGroup.userData.playClip?.('Move', true, 0.10);
    }

    // Roque simultâneo da torre
    let castleRook = null;
    let castleRookStartPos = null;
    let castleRookEndPos = null;
    if (moveAnim.rookFrom && moveAnim.rookTo && this.pieceMeshes.has(moveAnim.rookFrom)) {
      castleRook = this.pieceMeshes.get(moveAnim.rookFrom);
      this.pieceMeshes.delete(moveAnim.rookFrom);
      castleRook.userData.square = moveAnim.rookTo;
      this.pieceMeshes.set(moveAnim.rookTo, castleRook);
      const rs = squareToCoords(moveAnim.rookFrom);
      const re = squareToCoords(moveAnim.rookTo);
      castleRookStartPos = new THREE.Vector3(rs.x, 0, rs.z);
      castleRookEndPos = new THREE.Vector3(re.x, 0, re.z);
      const rDx = re.x - rs.x;
      const rDz = re.z - rs.z;
      castleRook.rotation.y = castleRook.userData?.isRiggedWizard
        ? Math.atan2(rDx, rDz)
        : castleRook.userData?.color === 'w'
        ? Math.atan2(-rDx, -rDz)
        : Math.atan2(rDx, rDz);
      if (castleRook.userData?.isRiggedWizard) {
        castleRook.userData.playClip?.('Move', true, 0.10);
      }
    }

    // Defensor encara o atacante
    if (isCapture && capturedGroup) {
      capturedGroup.rotation.y = capturedGroup.userData?.isRiggedWizard
        ? Math.atan2(-dx, -dz)
        : capturedGroup.userData?.color === 'w'
        ? Math.atan2(dx, dz)
        : Math.atan2(-dx, -dz);
    }

    const meleeStandoff = 0.36 * S;
    const stopOffset = isCapture ? Math.min(meleeStandoff, dist * 0.76) : 0;
    const strikePos = new THREE.Vector3(
      defenderPos.x - (defenderPos.x - startPos.x) / (Math.hypot(defenderPos.x - startPos.x, defenderPos.z - startPos.z) || 1) * stopOffset,
      0,
      defenderPos.z - (defenderPos.z - startPos.z) / (Math.hypot(defenderPos.x - startPos.x, defenderPos.z - startPos.z) || 1) * stopOffset
    );

    // Coletar bystanders
    const bystanders = [];
    this.pieceMeshes.forEach((other, sq) => {
      if (!other || other === movingGroup || other === capturedGroup) return;
      const oc = squareToCoords(sq);
      const oType = LETTER_TO_WIZARD_TYPE[other.userData?.type] || 'queen';
      bystanders.push({
        group: other,
        homePos: new THREE.Vector3(oc.x, 0, oc.z),
        height: (WIZARD_PIECE_HEIGHTS[oType] || 0.45) * S,
      });
    });

    const resetBystandersToHome = () => {
      for (const b of bystanders) {
        b.group.position.copy(b.homePos);
      }
    };

    // Análise de obstáculos para o Cavalo
    const segTarget = isCapture ? strikePos : endPos;
    const segDx = segTarget.x - startPos.x;
    const segDz = segTarget.z - startPos.z;
    const segLen = Math.hypot(segDx, segDz) || 0.001;
    const segUx = segDx / segLen;
    const segUz = segDz / segLen;
    const segPerpX = -segUz;
    const segPerpZ = segUx;
    const minPieceSep = 0.318 * S;

    let knightLateralSign = 0;
    let knightVaultPeak = 0;
    if (letter === 'n') {
      let blockedPosSide = false;
      let blockedNegSide = false;
      let maxBlockerHeight = 0;
      for (const b of bystanders) {
        const relX = b.homePos.x - startPos.x;
        const relZ = b.homePos.z - startPos.z;
        const proj = relX * segUx + relZ * segUz;
        if (proj > 0.04 * S && proj < segLen - 0.04 * S) {
          const signedPerp = relX * segPerpX + relZ * segPerpZ;
          if (Math.abs(signedPerp) < minPieceSep) {
            if (signedPerp >= 0) blockedPosSide = true;
            if (signedPerp <= 0) blockedNegSide = true;
            if (b.height > maxBlockerHeight) maxBlockerHeight = b.height;
          }
        }
      }
      if (blockedPosSide && !blockedNegSide) knightLateralSign = -1;
      else if (blockedNegSide && !blockedPosSide) knightLateralSign = 1;
      else if (blockedPosSide && blockedNegSide) {
        knightVaultPeak = maxBlockerHeight + 0.09 * S;
      }
    }

    const fromC = squareToCoords(moveAnim.from);
    const toC = squareToCoords(moveAnim.to);
    const isDiagonalSlide =
      Math.abs(toC.rankIdx - fromC.rankIdx) === Math.abs(toC.fileIdx - fromC.fileIdx) &&
      Math.abs(toC.rankIdx - fromC.rankIdx) >= 1 &&
      letter !== 'n';

    const applyConcreteTrajectory = (u, fromVec, toVec) => {
      const ease = isCapture ? 0.28 * u + 0.72 * easeInOutCubic(u) : easeInOutCubic(u);
      let bx = fromVec.x + (toVec.x - fromVec.x) * ease;
      let bz = fromVec.z + (toVec.z - fromVec.z) * ease;
      let by = 0;
      const archSin = Math.sin(u * Math.PI);

      if (letter === 'n') {
        if (knightLateralSign !== 0) {
          bx += segPerpX * knightLateralSign * 0.165 * S * archSin;
          bz += segPerpZ * knightLateralSign * 0.165 * S * archSin;
          by = archSin * 0.06 * S;
        } else if (knightVaultPeak > 0) {
          by = Math.pow(archSin, 0.65) * knightVaultPeak;
        } else {
          by = archSin * 0.06 * S;
        }
      }

      const effectiveMinSep = isDiagonalSlide ? 0.262 * S : minPieceSep;
      for (const b of bystanders) {
        const hx = b.homePos.x;
        const hz = b.homePos.z;
        const dHomeX = bx - hx;
        const dHomeZ = bz - hz;
        const dHome = Math.hypot(dHomeX, dHomeZ);

        if (by >= b.height + 0.025 * S) {
          b.group.position.copy(b.homePos);
          continue;
        }

        if (dHome < 0.36 * S && dHome > 0.001 * S && knightVaultPeak === 0) {
          const yieldProx = Math.max(0, (0.36 * S - dHome) / (0.36 * S)) * archSin;
          const yieldDist = Math.min(0.068 * S, yieldProx * 0.082 * S);
          b.group.position.set(
            hx - (dHomeX / dHome) * yieldDist,
            0,
            hz - (dHomeZ / dHome) * yieldDist
          );
        } else {
          b.group.position.copy(b.homePos);
        }

        const curBx = b.group.position.x;
        const curBz = b.group.position.z;
        const sepX = bx - curBx;
        const sepZ = bz - curBz;
        const sepDist = Math.hypot(sepX, sepZ);

        if (sepDist < effectiveMinSep) {
          if (letter === 'n' && knightVaultPeak > 0) {
            by = Math.max(by, b.height + 0.03 * S);
          } else if (sepDist > 0.0001) {
            const push = effectiveMinSep - sepDist;
            bx += (sepX / sepDist) * push;
            bz += (sepZ / sepDist) * push;
          } else {
            bx += segPerpX * effectiveMinSep;
            bz += segPerpZ * effectiveMinSep;
          }
        }
      }

      movingGroup.position.set(bx, by, bz);
    };

    // Câmera de duelo 3/4 desobstruída
    const savedCamPos = this.camera.position.clone();
    const savedTarget = this.controls.target.clone();
    const midPoint = new THREE.Vector3(
      (strikePos.x + defenderPos.x) * 0.5,
      0.32 * S,
      (strikePos.z + defenderPos.z) * 0.5
    );

    const strikeDirX = (defenderPos.x - startPos.x) / (Math.hypot(defenderPos.x - startPos.x, defenderPos.z - startPos.z) || 1);
    const strikeDirZ = (defenderPos.z - startPos.z) / (Math.hypot(defenderPos.x - startPos.x, defenderPos.z - startPos.z) || 1);
    const perpA = new THREE.Vector3(-strikeDirZ, 0, strikeDirX);
    const perpB = new THREE.Vector3(strikeDirZ, 0, -strikeDirX);
    const camFromMid = new THREE.Vector3().subVectors(savedCamPos, midPoint);
    const prefPerp = camFromMid.dot(perpA) >= 0 ? perpA : perpB;
    const altPerp = prefPerp === perpA ? perpB : perpA;

    const scoreDuelPerpOcclusion = (perpVec) => {
      let penalty = 0;
      const probes = [
        { perpMul: 1.24 * S, dirMul: -0.34 * S },
        { perpMul: 0.92 * S, dirMul: 0.14 * S },
      ];
      for (const pr of probes) {
        const camX = midPoint.x + perpVec.x * pr.perpMul + strikeDirX * pr.dirMul;
        const camZ = midPoint.z + perpVec.z * pr.perpMul + strikeDirZ * pr.dirMul;
        const rayX = midPoint.x - camX;
        const rayZ = midPoint.z - camZ;
        const rayLenSq = Math.max(0.0001, rayX * rayX + rayZ * rayZ);
        for (const b of bystanders) {
          const bPos = b.group.position;
          const px = bPos.x - camX;
          const pz = bPos.z - camZ;
          const t = (px * rayX + pz * rayZ) / rayLenSq;
          if (t > 0.10 && t < 0.98) {
            const cx = camX + rayX * t;
            const cz = camZ + rayZ * t;
            const distB = Math.hypot(bPos.x - cx, bPos.z - cz);
            if (distB < 0.44 * S) {
              penalty += (0.44 * S - distB) * 12.0;
            }
          }
        }
      }
      return penalty;
    };

    const chosenPerp =
      scoreDuelPerpOcclusion(prefPerp) > scoreDuelPerpOcclusion(altPerp) + 0.25 * S
        ? altPerp
        : prefPerp;

    const zoom = this._getAspectZoomMultiplier();
    const duelCamMid = new THREE.Vector3(
      midPoint.x + chosenPerp.x * 1.34 * S * zoom - strikeDirX * 0.44 * S,
      0.96 * S * zoom,
      midPoint.z + chosenPerp.z * 1.34 * S * zoom - strikeDirZ * 0.44 * S
    );
    const duelCamClose = new THREE.Vector3(
      midPoint.x + chosenPerp.x * 0.92 * S * zoom + strikeDirX * 0.18 * S,
      0.74 * S * zoom,
      midPoint.z + chosenPerp.z * 0.92 * S * zoom + strikeDirZ * 0.18 * S
    );
    const duelTargetStart = new THREE.Vector3(
      strikePos.x + strikeDirX * 0.10 * S,
      0.34 * S,
      strikePos.z + strikeDirZ * 0.10 * S
    );
    const duelTargetEnd = new THREE.Vector3(
      defenderPos.x - strikeDirX * 0.05 * S,
      0.30 * S,
      defenderPos.z - strikeDirZ * 0.05 * S
    );

    const squaresMoved = Math.max(
      1,
      Math.hypot(toC.rankIdx - fromC.rankIdx, toC.fileIdx - fromC.fileIdx)
    );
    const stdMoveDuration = Math.min(1.15, 0.48 + Math.max(0, squaresMoved - 1) * 0.11);
    const atkProfile = ATTACK_SYNC_PROFILES[wizardType] || ATTACK_SYNC_PROFILES.queen;
    const SWING_START_CLIP_TIME = atkProfile.swingStartClip;
    const CONTACT_CLIP_TIME = atkProfile.contactClip;
    const BLOW_CLIP_TIME = atkProfile.blowClip;

    const tApproach = useCinematicDuel
      ? 0.62 + Math.max(0, squaresMoved - 1) * 0.11
      : stdMoveDuration;
    const tContact = useCinematicDuel
      ? tApproach + CONTACT_CLIP_TIME / atkProfile.timeScale
      : stdMoveDuration;
    const tImpact = useCinematicDuel
      ? tApproach + BLOW_CLIP_TIME / atkProfile.timeScale
      : stdMoveDuration;
    const tStrikeDone = useCinematicDuel ? tImpact + 0.48 : stdMoveDuration;
    const camReturnDist = savedCamPos.distanceTo(duelCamClose);
    const returnDuration = useCinematicDuel
      ? 1.05 + Math.min(0.40, (camReturnDist / S) * 0.10)
      : 0;
    const totalDuration = useCinematicDuel ? tStrikeDone + returnDuration : stdMoveDuration;

    this.isAnimatingMove = true;
    if (useCinematicDuel) {
      this.cameraGoal = null;
      this.controls.enabled = false;
      this.wizardTelemetry.attackCount += 1;
      this.wizardTelemetry.minCombatSeparation = Infinity;
    }

    let elapsed = 0;
    let attackAnimStarted = false;
    let defenderFlinchTriggered = false;
    let shatterTriggered = false;
    let impactActualTime = tImpact;
    const postShatterPiecePos = strikePos.clone();
    const postStrikePiecePos = strikePos.clone();
    let finished = false;

    const forceFinish = () => {
      if (finished) return;
      finished = true;
      resetBystandersToHome();
      if (capturedGroup) {
        this._detachPieceMixer(capturedGroup);
        if (capturedGroup.parent) {
          this.piecesGroup.remove(capturedGroup);
        }
      }
      if (castleRook) {
        castleRook.position.copy(castleRookEndPos);
        castleRook.rotation.set(0, getRestingYaw(castleRook), 0);
        if (castleRook.userData?.isRiggedWizard) {
          castleRook.userData.playClip?.('Idle', true, 0.18);
        }
      }
      movingGroup.position.copy(endPos);
      movingGroup.rotation.set(0, getRestingYaw(movingGroup), 0);
      if (movingGroup.userData?.isRiggedWizard) {
        movingGroup.userData.playClip?.('Idle', true, 0.18);
      }

      if (useCinematicDuel) {
        this.camera.position.copy(savedCamPos);
        this.controls.target.copy(savedTarget);
        this.controls.enabled = true;
        this.controls.update();
      }

      this.isAnimatingMove = false;
      this._activeMove = null;
      if (moveAnim.promotion) {
        this.rebuildAllPieces(boardMatrix, customization);
      }
      this.spawnLandingShockwave(endPos.x, endPos.z, isCapture ? '#c95b63' : '#c29b61');
      this.markShadowDirty();
      moveAnim.onComplete?.();
    };

    const step = (dt) => {
      if (finished) return true;
      elapsed += dt;

      if (!useCinematicDuel) {
        const u = Math.min(1, elapsed / totalDuration);
        applyConcreteTrajectory(u, startPos, endPos);

        if (castleRook) {
          const rEase = easeInOutCubic(u);
          castleRook.position.set(
            castleRookStartPos.x + (castleRookEndPos.x - castleRookStartPos.x) * rEase,
            Math.sin(u * Math.PI) * 0.05 * S,
            castleRookStartPos.z + (castleRookEndPos.z - castleRookStartPos.z) * rEase
          );
        }

        if (u >= 1) {
          if (isCapture && capturedGroup && !shatterTriggered) {
            shatterTriggered = true;
            this.piecesGroup.remove(capturedGroup);
            this.spawnStoneShatter(
              defenderPos,
              capturedGroup.userData?.color || 'b',
              capturedGroup.userData?.shatterColor || null
            );
            moveAnim.onClash?.();
            moveAnim.onImpact?.();
          }
          forceFinish();
          return true;
        }
        return false;
      }

      // Sequência cinemática de 3 fases
      if (elapsed <= tStrikeDone) {
        const uActive = Math.min(1, elapsed / tStrikeDone);
        const sActive = 0.38 * uActive + 0.62 * easeInOutCubic(uActive);
        evalQuadraticBezier(this.camera.position, savedCamPos, duelCamMid, duelCamClose, sActive);
        evalQuadraticBezier(
          this.controls.target,
          savedTarget,
          duelTargetStart,
          duelTargetEnd,
          sActive
        );
      }

      if (elapsed <= tApproach) {
        const u = Math.min(1, elapsed / tApproach);
        applyConcreteTrajectory(u, startPos, strikePos);
      } else if (elapsed <= tStrikeDone) {
        if (!attackAnimStarted) {
          attackAnimStarted = true;
          if (movingGroup.userData?.isRiggedWizard) {
            movingGroup.userData.playClip?.('Attack', false, 0.08);
          }
        }

        const uStrike = Math.min(1, (elapsed - tApproach) / Math.max(0.01, tStrikeDone - tApproach));
        for (const b of bystanders) {
          const dB = Math.hypot(b.homePos.x - strikePos.x, b.homePos.z - strikePos.z);
          if (dB < 0.42 * S && dB > 0.001 * S) {
            const yieldDist = ((0.42 * S - dB) / (0.42 * S)) * 0.068 * S * Math.sin(uStrike * Math.PI);
            b.group.position.set(
              b.homePos.x + ((b.homePos.x - strikePos.x) / dB) * yieldDist,
              0,
              b.homePos.z + ((b.homePos.z - strikePos.z) / dB) * yieldDist
            );
          } else {
            b.group.position.copy(b.homePos);
          }
        }

        const atkClipTime = (elapsed - tApproach) * atkProfile.timeScale;
        const stalkLead = 0.028 * S;
        const maxLungeScaled = atkProfile.maxLunge * S;

        if (!shatterTriggered) {
          let lungeOffset;
          if (atkClipTime < SWING_START_CLIP_TIME) {
            const windProg = Math.min(1, atkClipTime / SWING_START_CLIP_TIME);
            lungeOffset = stalkLead * windProg;
            if (!movingGroup.userData?.isRiggedWizard) {
              // Balanço procedural para trás no wind-up (peças Hero/Staunton)
              movingGroup.rotation.x = -0.22 * windProg;
            }
          } else {
            const slashSpan = Math.max(0.05, BLOW_CLIP_TIME - SWING_START_CLIP_TIME);
            const slashPhase = Math.min(1, (atkClipTime - SWING_START_CLIP_TIME) / slashSpan);
            lungeOffset =
              stalkLead +
              Math.sin(slashPhase * Math.PI * 0.85) * Math.max(0.018 * S, maxLungeScaled - stalkLead);
            if (!movingGroup.userData?.isRiggedWizard) {
              movingGroup.rotation.x = -0.22 + slashPhase * 0.56;
            }
          }

          movingGroup.position.set(
            strikePos.x + strikeDirX * lungeOffset,
            0,
            strikePos.z + strikeDirZ * lungeOffset
          );

          if (capturedGroup && capturedGroup.parent) {
            if (atkClipTime >= CONTACT_CLIP_TIME) {
              const shoveSpan = Math.max(0.04, BLOW_CLIP_TIME - CONTACT_CLIP_TIME);
              const shoveProg = Math.min(1, (atkClipTime - CONTACT_CLIP_TIME) / shoveSpan);
              const shoveDist = shoveProg * 0.045 * S;
              capturedGroup.position.set(
                defenderPos.x + strikeDirX * shoveDist,
                0,
                defenderPos.z + strikeDirZ * shoveDist
              );
            } else {
              capturedGroup.position.copy(defenderPos);
            }
            const sep = movingGroup.position.distanceTo(capturedGroup.position);
            if (sep < this.wizardTelemetry.minCombatSeparation) {
              this.wizardTelemetry.minCombatSeparation = sep;
            }
          }
        }

        if (!defenderFlinchTriggered && (atkClipTime >= CONTACT_CLIP_TIME || elapsed >= tContact + 0.06)) {
          defenderFlinchTriggered = true;
          if (capturedGroup?.userData?.isRiggedWizard) {
            capturedGroup.userData.playClip?.('Shatter', false, 0.04);
          }
          if (this.impactFlashLight) {
            this.impactFlashLight.position.set(
              defenderPos.x - strikeDirX * 0.08 * S,
              0.28 * S,
              defenderPos.z - strikeDirZ * 0.08 * S
            );
            this.impactFlashLight.intensity = 4.5 * Math.pow(S, 1.5);
          }
          moveAnim.onClash?.();
        }

        if (!shatterTriggered && (atkClipTime >= BLOW_CLIP_TIME || elapsed >= tImpact + 0.06)) {
          shatterTriggered = true;
          impactActualTime = elapsed;
          postShatterPiecePos.copy(movingGroup.position);
          if (capturedGroup && capturedGroup.parent) {
            this.piecesGroup.remove(capturedGroup);
          }
          this.spawnStoneShatter(
            defenderPos,
            capturedGroup?.userData?.color || 'b',
            capturedGroup?.userData?.shatterColor || null
          );
          moveAnim.onImpact?.();
        }

        if (shatterTriggered) {
          const uFollow = Math.min(1, (elapsed - impactActualTime) / Math.max(0.05, tStrikeDone - impactActualTime));
          movingGroup.position.lerpVectors(postShatterPiecePos, endPos, uFollow * 0.38);
          if (!movingGroup.userData?.isRiggedWizard) {
            movingGroup.rotation.x = THREE.MathUtils.lerp(0.34, 0, uFollow);
          }
          postStrikePiecePos.copy(movingGroup.position);
        }

        if (shatterTriggered && elapsed <= impactActualTime + 0.26) {
          const shakeProg = (elapsed - impactActualTime) / 0.26;
          const decay = (1 - shakeProg) * (1 - shakeProg);
          const amp = 0.024 * S * decay;
          this.camera.position.y += Math.sin(shakeProg * Math.PI * 8) * amp;
        }
      } else {
        const uReturn = Math.min(1, (elapsed - tStrikeDone) / Math.max(0.01, returnDuration));
        const easeRet = easeInOutCubic(uReturn);
        const stepBlend = 0.35 * uReturn + 0.65 * easeRet;
        movingGroup.position.lerpVectors(postStrikePiecePos, endPos, stepBlend);
        if (!movingGroup.userData?.isRiggedWizard) {
          movingGroup.rotation.x = 0;
        }
        this.camera.position.lerpVectors(duelCamClose, savedCamPos, easeRet);
        this.controls.target.lerpVectors(duelTargetEnd, savedTarget, easeRet);
      }

      this._applyCameraBounds(null, this.camera.position, this.controls.target, {
        isAnimatingMove: true,
      });
      this.camera.lookAt(this.controls.target);

      if (elapsed >= totalDuration) {
        forceFinish();
        return true;
      }
      return false;
    };

    this._activeMove = { step, forceFinish };
  }

  rebuildAllPieces(boardMatrix, customization) {
    this.completeCurrentMoveImmediately();
    this.clearCheckmateSequence();
    this.clearShatterDebris();

    for (const m of this.activeMixers) {
      m.stopAllAction();
    }
    this.activeMixers = [];

    this.lastBoardMatrix = boardMatrix;
    this.lastCustomization = customization;
    this._ghostPieceCache?.clear();
    this._clearGhostPreview();
    this.activeAnimations = [];
    this.isAnimatingMove = false;

    while (this.piecesGroup.children.length > 0) {
      this.piecesGroup.remove(this.piecesGroup.children[0]);
    }
    this.pieceMeshes.clear();

    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const cell = boardMatrix[r][f];
        if (!cell) continue;
        const square = `${FILES[f]}${8 - r}`;
        const pieceCfg = customization?.pieces?.[cell.type];
        const group = buildChessPiece3D(cell.type, cell.color, pieceCfg);
        const { x, z } = squareToCoords(square);
        group.position.set(x, 0, z);
        group.userData.square = square;

        if (group.userData?.isRiggedWizard && group.userData.mixer) {
          this.activeMixers.push(group.userData.mixer);
          const staggerOffset = ((r * 5 + f * 3) % 16) * 0.11;
          group.userData.playClip?.('Idle', true, 0, null, staggerOffset);
          group.userData.mixer.update(0.016);
        }

        this.piecesGroup.add(group);
        this.pieceMeshes.set(square, group);
      }
    }
    this.markShadowDirty();
  }

  _createFlatArrowMesh(fromSq, toSq, colorHex = '#c29b61', opacity = 0.82) {
    const fromC = squareToCoords(fromSq);
    const toC = squareToCoords(toSq);
    const dx = toC.x - fromC.x;
    const dz = toC.z - fromC.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) return null;

    const shaftW = 0.11;
    const headW = 0.27;
    const headLen = Math.min(0.36, len * 0.42);
    const bodyLen = Math.max(0.05, len - headLen);

    const shape = new THREE.Shape();
    shape.moveTo(-shaftW / 2, 0.16);
    shape.lineTo(-shaftW / 2, bodyLen);
    shape.lineTo(-headW / 2, bodyLen);
    shape.lineTo(0, len - 0.1);
    shape.lineTo(headW / 2, bodyLen);
    shape.lineTo(shaftW / 2, bodyLen);
    shape.lineTo(shaftW / 2, 0.16);
    shape.closePath();

    const geo = new THREE.ShapeGeometry(shape);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.y = Math.atan2(-dx, -dz);
    mesh.position.set(fromC.x, 0.032, fromC.z);
    mesh.userData.ownGeo = true;
    return mesh;
  }

  clearUserAnnotations() {
    this.userArrows = [];
    this.userCircles.clear();
    this._renderUserAnnotations();
  }

  _renderUserAnnotations() {
    while (this.userAnnotationsGroup.children.length > 0) {
      const m = this.userAnnotationsGroup.children[0];
      this.userAnnotationsGroup.remove(m);
      if (m.userData?.ownGeo) m.geometry?.dispose();
      if (m.material && !Array.isArray(m.material)) m.material.dispose();
    }

    for (const sq of this.userCircles) {
      const { x, z } = squareToCoords(sq);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.36, 0.45, 32),
        new THREE.MeshBasicMaterial({
          color: '#d89b48',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, 0.028, z);
      ring.userData.ownGeo = true;
      this.userAnnotationsGroup.add(ring);
    }

    for (const arr of this.userArrows) {
      const mesh = this._createFlatArrowMesh(arr.from, arr.to, '#d89b48', 0.78);
      if (mesh) this.userAnnotationsGroup.add(mesh);
    }
  }

  updateHighlights({
    selectedSquare,
    legalMoves = [],
    lastMove = null,
    checkSquare = null,
    hintMove = null,
    premove = null,
    premoveSelectedSquare = null,
    kothMode = false,
    threatMap = null,
  }) {
    this._lastHighlightOpts = {
      selectedSquare,
      legalMoves,
      lastMove,
      checkSquare,
      hintMove,
      premove,
      premoveSelectedSquare,
      kothMode,
      threatMap,
    };
    this.selectedSquare = selectedSquare;
    this.legalMoveTargets.clear();
    for (const mv of legalMoves) {
      this.legalMoveTargets.set(mv.to, mv);
    }
    this.hoveredTargetSquare = null;
    this._clearGhostPreview();

    while (this.markersGroup.children.length > 0) {
      const m = this.markersGroup.children[0];
      this.markersGroup.remove(m);
      if (m.userData?.ownGeo) {
        m.geometry?.dispose();
      }
      if (m.material && !Array.isArray(m.material)) {
        m.material.dispose();
      }
    }

    for (const [sq, mesh] of this.squareMeshes.entries()) {
      mesh.material.emissive.set('#000000');
      mesh.material.emissiveIntensity = 0;

      if (lastMove && (sq === lastMove.from || sq === lastMove.to)) {
        mesh.material.emissive.set('#b89158');
        mesh.material.emissiveIntensity = 0.14;
      }
      if (sq === selectedSquare) {
        mesh.material.emissive.set(this.moveLightGuides ? '#0ea5e9' : '#c29b61');
        mesh.material.emissiveIntensity = this.moveLightGuides ? 0.42 : 0.22;
      }
      if (hintMove && (sq === hintMove.from || sq === hintMove.to)) {
        mesh.material.emissive.set('#6fa889');
        mesh.material.emissiveIntensity = 0.26;
      }
      if (sq === premoveSelectedSquare || (premove && (sq === premove.from || sq === premove.to))) {
        mesh.material.emissive.set('#3b82f6');
        mesh.material.emissiveIntensity = 0.28;
      }
      if (threatMap && threatMap[sq]) {
        const tm = threatMap[sq];
        if (tm === 'danger') {
          mesh.material.emissive.set('#c95b63');
          mesh.material.emissiveIntensity = Math.max(mesh.material.emissiveIntensity, 0.22);
        } else if (tm === 'safe') {
          mesh.material.emissive.set('#5c8a72');
          mesh.material.emissiveIntensity = Math.max(mesh.material.emissiveIntensity, 0.16);
        } else if (tm === 'contested') {
          mesh.material.emissive.set('#b89158');
          mesh.material.emissiveIntensity = Math.max(mesh.material.emissiveIntensity, 0.22);
        }
      }
    }

    if (kothMode) {
      for (const hillSq of ['d4', 'e4', 'd5', 'e5']) {
        const { x, z } = squareToCoords(hillSq);
        const hillPad = new THREE.Mesh(
          new THREE.RingGeometry(0.38, 0.46, 4),
          new THREE.MeshBasicMaterial({
            color: '#b89158',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.72,
          })
        );
        hillPad.rotation.x = -Math.PI / 2;
        hillPad.rotation.z = Math.PI / 4;
        hillPad.position.set(x, 0.012, z);
        hillPad.userData.ownGeo = true;
        if (this.moveLightGuides) hillPad.userData.pulse = true;
        this.markersGroup.add(hillPad);
      }
    }

    for (const [sq, pGroup] of this.pieceMeshes.entries()) {
      const isAnimating =
        this.isAnimatingMove || this.activeAnimations.some((a) => a.group === pGroup);
      if (!isAnimating && sq !== selectedSquare && !this.checkmateState.active) {
        pGroup.position.y = 0;
      }
    }

    let originCoords = null;
    let isKnightSelected = false;
    if (selectedSquare) {
      originCoords = squareToCoords(selectedSquare);
      const selectedPiece = this.pieceMeshes.get(selectedSquare);
      isKnightSelected = selectedPiece?.userData?.type === 'n';

      if (this.moveLightGuides) {
        const outerRing = new THREE.Mesh(
          this._sharedOuterRingGeo,
          new THREE.MeshBasicMaterial({
            color: '#38bdf8',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.92,
          })
        );
        outerRing.rotation.x = -Math.PI / 2;
        outerRing.position.set(originCoords.x, 0.015, originCoords.z);
        outerRing.userData.pulse = true;
        this.markersGroup.add(outerRing);

        const innerArc = new THREE.Mesh(
          this._sharedInnerArcGeo,
          new THREE.MeshBasicMaterial({
            color: '#fde047',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9,
          })
        );
        innerArc.rotation.x = -Math.PI / 2;
        innerArc.position.set(originCoords.x, 0.018, originCoords.z);
        innerArc.userData.spinZ = 2.6;
        this.markersGroup.add(innerArc);
      } else {
        const selFrame = new THREE.Mesh(
          this._sharedSelFrameGeo,
          new THREE.MeshBasicMaterial({
            color: '#c29b61',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.78,
            depthWrite: false,
          })
        );
        selFrame.rotation.x = -Math.PI / 2;
        selFrame.rotation.z = Math.PI / 4;
        selFrame.position.set(originCoords.x, 0.014, originCoords.z);
        this.markersGroup.add(selFrame);
      }
    }

    legalMoves.forEach((mv, idx) => {
      const dest = squareToCoords(mv.to);
      const isCapture = Boolean(mv.captured);

      if (this.moveLightGuides) {
        const phase = idx * 0.45;
        const padColor = isCapture ? '#f43f5e' : '#10b981';
        const pad = new THREE.Mesh(
          this._sharedPadGeo,
          new THREE.MeshBasicMaterial({
            color: padColor,
            transparent: true,
            opacity: isCapture ? 0.34 : 0.24,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(dest.x, 0.008, dest.z);
        pad.userData.padPulse = { base: isCapture ? 0.32 : 0.22, phase };
        this.markersGroup.add(pad);

        const ripple = new THREE.Mesh(
          this._sharedRippleGeo,
          new THREE.MeshBasicMaterial({
            color: isCapture ? '#fb7185' : '#34d399',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9,
            depthWrite: false,
          })
        );
        ripple.rotation.x = -Math.PI / 2;
        ripple.position.set(dest.x, 0.014, dest.z);
        ripple.userData.ripple = { phase };
        this.markersGroup.add(ripple);

        if (isCapture) {
          const outerCross = new THREE.Mesh(
            this._sharedOuterCrossGeo,
            new THREE.MeshBasicMaterial({ color: '#f43f5e', side: THREE.DoubleSide })
          );
          outerCross.rotation.x = -Math.PI / 2;
          outerCross.position.set(dest.x, 0.022, dest.z);
          outerCross.userData.spinZ = 2.4;
          this.markersGroup.add(outerCross);

          const innerCross = new THREE.Mesh(
            this._sharedInnerCrossGeo,
            new THREE.MeshBasicMaterial({ color: '#fda4af', side: THREE.DoubleSide })
          );
          innerCross.rotation.x = -Math.PI / 2;
          innerCross.position.set(dest.x, 0.024, dest.z);
          innerCross.userData.spinZ = -3.2;
          this.markersGroup.add(innerCross);

          const capDiamond = new THREE.Mesh(
            this._sharedBeaconGeo,
            new THREE.MeshStandardMaterial({
              color: '#f43f5e',
              emissive: '#e11d48',
              emissiveIntensity: 1.05,
            })
          );
          capDiamond.position.set(dest.x, 1.58, dest.z);
          capDiamond.userData.spinFloat = { baseY: 1.58, amp: 0.08, phase };
          this.markersGroup.add(capDiamond);
        } else {
          const beacon = new THREE.Mesh(
            this._sharedBeaconGeo,
            new THREE.MeshStandardMaterial({
              color: '#10b981',
              emissive: '#059669',
              emissiveIntensity: 0.9,
              transparent: true,
              opacity: 0.92,
            })
          );
          beacon.position.set(dest.x, 0.22, dest.z);
          beacon.userData.spinFloat = { baseY: 0.22, amp: 0.06, phase };
          this.markersGroup.add(beacon);
        }

        if (originCoords) {
          const startV = new THREE.Vector3(originCoords.x, 0.24, originCoords.z);
          const endV = new THREE.Vector3(dest.x, 0.14, dest.z);
          const midV = new THREE.Vector3(
            (startV.x + endV.x) * 0.5,
            isKnightSelected ? 1.55 : 0.45 + startV.distanceTo(endV) * 0.06,
            (startV.z + endV.z) * 0.5
          );
          const curve = new THREE.QuadraticBezierCurve3(startV, midV, endV);
          const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.014, 6, false);
          const tubeMat = new THREE.MeshBasicMaterial({
            color: isCapture ? '#fb7185' : '#38bdf8',
            transparent: true,
            opacity: 0.34,
            depthWrite: false,
          });
          const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
          tubeMesh.userData.ownGeo = true;
          this.markersGroup.add(tubeMesh);

          const orb = new THREE.Mesh(
            this._sharedOrbGeo,
            new THREE.MeshBasicMaterial({
              color: isCapture ? '#fda4af' : '#7dd3fc',
              transparent: true,
              opacity: 0.95,
            })
          );
          orb.userData.pathCurve = { curve, offset: (idx * 0.17) % 1, speed: 0.85 };
          this.markersGroup.add(orb);
        }
      } else if (isCapture) {
        const capPad = new THREE.Mesh(
          this._sharedPadGeo,
          new THREE.MeshBasicMaterial({
            color: '#c95b63',
            transparent: true,
            opacity: 0.14,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        capPad.rotation.x = -Math.PI / 2;
        capPad.position.set(dest.x, 0.008, dest.z);
        this.markersGroup.add(capPad);

        const capRing = new THREE.Mesh(
          this._sharedCapRingGeo,
          new THREE.MeshBasicMaterial({
            color: '#c95b63',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.82,
            depthWrite: false,
          })
        );
        capRing.rotation.x = -Math.PI / 2;
        capRing.position.set(dest.x, 0.016, dest.z);
        this.markersGroup.add(capRing);
      } else {
        const dot = new THREE.Mesh(
          this._sharedDotGeo,
          new THREE.MeshBasicMaterial({
            color: '#74a88e',
            transparent: true,
            opacity: 0.68,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        dot.rotation.x = -Math.PI / 2;
        dot.position.set(dest.x, 0.014, dest.z);
        this.markersGroup.add(dot);
      }
    });

    if (checkSquare) {
      const { x, z } = squareToCoords(checkSquare);
      const alertRing = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.46, 32),
        new THREE.MeshBasicMaterial({
          color: '#b84a54',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        })
      );
      alertRing.rotation.x = -Math.PI / 2;
      alertRing.position.set(x, 0.022, z);
      alertRing.userData.ownGeo = true;
      if (this.moveLightGuides) alertRing.userData.pulse = true;
      this.markersGroup.add(alertRing);
    }

    if (premove && premove.from && premove.to) {
      const pmArrow = this._createFlatArrowMesh(premove.from, premove.to, '#60a5fa', 0.72);
      if (pmArrow) this.markersGroup.add(pmArrow);
    }

    if (hintMove) {
      const hintArrow = this._createFlatArrowMesh(hintMove.from, hintMove.to, '#6fa889', 0.86);
      if (hintArrow) this.markersGroup.add(hintArrow);
    }
  }

  spawnCaptureParticles(x, y, z, colorHex) {
    const count = 22;
    const geo = this._sharedCaptureGeo;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 1,
      });
      const p = new THREE.Mesh(geo, mat);
      p.position.set(x, y, z);
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 2.5;
      p.userData.vel = new THREE.Vector3(
        Math.cos(angle) * speed,
        2.2 + Math.random() * 2.5,
        Math.sin(angle) * speed
      );
      p.userData.life = 0;
      p.userData.maxLife = 0.65;
      this.particlesGroup.add(p);
      this.particles.push(p);
    }
  }

  spawnTrailSpark(x, y, z, colorHex) {
    const geo = this._sharedSparkGeo;
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const p = new THREE.Mesh(geo, mat);
    p.position.set(x + (Math.random() - 0.5) * 0.16, y + 0.15, z + (Math.random() - 0.5) * 0.16);
    p.userData.vel = new THREE.Vector3(
      (Math.random() - 0.5) * 0.35,
      0.35 + Math.random() * 0.4,
      (Math.random() - 0.5) * 0.35
    );
    p.userData.life = 0;
    p.userData.maxLife = 0.32;
    this.particlesGroup.add(p);
    this.particles.push(p);
  }

  spawnLandingShockwave(x, z, colorHex = '#c29b61') {
    const ring = new THREE.Mesh(
      this._sharedShockwaveGeo,
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.022, z);
    ring.userData.life = 0;
    ring.userData.maxLife = 0.42;
    this.effectsGroup.add(ring);
    this.shockwaves.push(ring);
  }

  // ===========================================================================
  // Queda do Rei em Xeque-Mate (16 direções, pivô na base, anéis e replay)
  // ===========================================================================
  clearCheckmateSequence() {
    for (const r of this.checkmateState.rings) {
      this.effectsGroup.remove(r);
      r.geometry?.dispose();
      r.material?.dispose();
    }
    this.checkmateState.rings = [];
    this.checkmateState.active = false;
    this.checkmateState.bannerVisible = false;
    this.checkmateState.phase = 'idle';
    this.checkmateState.tween = null;
    this.checkmateState.kingFallAngleDeg = 0;
  }

  replayCheckmateFall(callbacks = {}) {
    if (!this._lastCheckmateArgs?.kingSquare) return false;
    return this.triggerCheckmateFall(
      this._lastCheckmateArgs.kingSquare,
      this._lastCheckmateArgs.attackerSquare,
      callbacks
    );
  }

  triggerCheckmateFall(kingSquare, attackerSquare = null, callbacks = {}) {
    if (!kingSquare || !this.pieceMeshes.has(kingSquare)) {
      callbacks.onBannerReady?.();
      return false;
    }

    this._lastCheckmateArgs = { kingSquare, attackerSquare };
    this.clearCheckmateSequence();

    const kingGroup = this.pieceMeshes.get(kingSquare);
    const defeatedColor = kingGroup.userData?.color || 'b';
    const winnerColor = defeatedColor === 'w' ? 'b' : 'w';
    const kc = squareToCoords(kingSquare);
    const homePos = new THREE.Vector3(kc.x, 0, kc.z);

    // Restaurar postura ereta do rei caso seja replay
    kingGroup.position.copy(homePos);
    kingGroup.rotation.set(0, getRestingYaw(kingGroup), 0);
    if (kingGroup.userData?.currentAction) {
      kingGroup.userData.currentAction.paused = true;
    }

    this.checkmateState.active = true;
    this.checkmateState.defeatedColor = defeatedColor;
    this.checkmateState.winnerColor = winnerColor;
    this.checkmateState.phase = 'stagger';
    this.checkmateState.kingFallAngleDeg = 0;

    let attackerPos = null;
    if (attackerSquare) {
      const ac = squareToCoords(attackerSquare);
      attackerPos = new THREE.Vector3(ac.x, 0, ac.z);
    }

    const forwardDirZ = defeatedColor === 'b' ? 1 : -1;
    const awayFromAttacker = attackerPos
      ? new THREE.Vector2(homePos.x - attackerPos.x, homePos.z - attackerPos.z).normalize()
      : new THREE.Vector2(0.25, forwardDirZ).normalize();

    let bestDirX = 0.24;
    let bestDirZ = forwardDirZ * 0.97;
    let bestScore = -Infinity;

    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const dx = Math.cos(ang);
      const dz = Math.sin(ang);
      const tipX = homePos.x + dx * 1.29;
      const tipZ = homePos.z + dz * 1.29;
      const tipSq = coordsToSquare(tipX, tipZ);

      let score = 0;
      if (tipSq) {
        score += 40;
        const occ = this.pieceMeshes.get(tipSq);
        if (!occ) score += 65;
        else if (occ !== kingGroup) score -= 50;
      } else {
        score -= 35;
      }
      score += (dx * awayFromAttacker.x + dz * awayFromAttacker.y) * 18;
      score += dz * forwardDirZ * 14;
      if (score > bestScore) {
        bestScore = score;
        bestDirX = dx;
        bestDirZ = dz;
      }
    }

    const fallLen = Math.hypot(bestDirX, bestDirZ) || 1;
    const fallDirX = bestDirX / fallLen;
    const fallDirZ = bestDirZ / fallLen;

    // Anéis carmesim e dourado sob o Rei derrotado
    const S = WIZARD_SCALE;
    const outerRingGeo = new THREE.RingGeometry(0.135 * S, 0.175 * S, 36);
    outerRingGeo.rotateX(-Math.PI / 2);
    const outerRing = new THREE.Mesh(
      outerRingGeo,
      new THREE.MeshBasicMaterial({ color: 0xe63946, side: THREE.DoubleSide })
    );
    outerRing.position.set(homePos.x, 0.018, homePos.z);
    this.effectsGroup.add(outerRing);

    const innerRingGeo = new THREE.RingGeometry(0.10 * S, 0.125 * S, 36);
    innerRingGeo.rotateX(-Math.PI / 2);
    const innerRing = new THREE.Mesh(
      innerRingGeo,
      new THREE.MeshBasicMaterial({ color: 0xf5d76e, side: THREE.DoubleSide })
    );
    innerRing.position.set(homePos.x, 0.022, homePos.z);
    this.effectsGroup.add(innerRing);
    this.checkmateState.rings.push(outerRing, innerRing);

    this.spawnLandingShockwave(homePos.x, homePos.z, '#b84a54');

    const baseYaw = attackerPos
      ? kingGroup.userData?.isRiggedWizard
        ? Math.atan2(attackerPos.x - homePos.x, attackerPos.z - homePos.z)
        : defeatedColor === 'w'
        ? Math.atan2(homePos.x - attackerPos.x, homePos.z - attackerPos.z)
        : Math.atan2(attackerPos.x - homePos.x, attackerPos.z - homePos.z)
      : getRestingYaw(kingGroup);
    const qBaseFacing = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      baseYaw
    );
    const tiltAxis = new THREE.Vector3(fallDirZ, 0, -fallDirX).normalize();
    const qTilt = new THREE.Quaternion();

    if (!this.menuOrbit && this.heldCameraKeys.size === 0) {
      const zoom = this._getAspectZoomMultiplier();
      const camSideX = (homePos.x >= 0 ? -1.35 : 1.35) * S * zoom;
      const camSideZ = homePos.z + forwardDirZ * 1.45 * S * zoom;
      const goalPos = new THREE.Vector3(homePos.x + camSideX, 1.15 * S * zoom, camSideZ);
      const goalTarget = new THREE.Vector3(
        homePos.x + fallDirX * 0.22 * S,
        0.18 * S,
        homePos.z + fallDirZ * 0.22 * S
      );
      this._applyCameraBounds(goalPos, goalPos, goalTarget, {
        isAnimatingMove: true,
      });
      this.cameraGoal = { pos: goalPos, target: goalTarget };
    }

    const RIM_RADIUS = 0.135 * S;
    const MAX_FALL_RAD = 1.50;
    const tStagger = 0.36;
    const tImpact = 1.12;
    const tTotal = 1.82;

    let elapsed = 0;
    let impactTriggered = false;
    let bannerShown = false;

    const applyPose = (thetaRad, shudderRoll = 0) => {
      const clampedTheta = Math.max(-0.15, Math.min(1.55, thetaRad));
      this.checkmateState.kingFallAngleDeg = Number(
        ((clampedTheta * 180) / Math.PI).toFixed(1)
      );

      const px = homePos.x + fallDirX * RIM_RADIUS * (1 - Math.cos(clampedTheta));
      const py = RIM_RADIUS * Math.sin(Math.max(0, clampedTheta));
      const pz = homePos.z + fallDirZ * RIM_RADIUS * (1 - Math.cos(clampedTheta));
      kingGroup.position.set(px, py, pz);

      qTilt.setFromAxisAngle(tiltAxis, clampedTheta);
      if (Math.abs(shudderRoll) > 1e-4) {
        const qShudder = new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(fallDirX, 0, fallDirZ),
          shudderRoll
        );
        qTilt.multiply(qShudder);
      }
      kingGroup.quaternion.copy(qTilt).multiply(qBaseFacing);
    };

    this.checkmateState.tween = (dt) => {
      if (!this.checkmateState.active || !kingGroup.parent) return true;
      elapsed += dt;

      if (!bannerShown && elapsed >= 0.48) {
        bannerShown = true;
        this.checkmateState.bannerVisible = true;
        callbacks.onBannerReady?.();
      }

      if (elapsed <= tStagger) {
        this.checkmateState.phase = 'stagger';
        const u = elapsed / tStagger;
        const shudder = Math.sin(u * Math.PI * 6) * 0.065 * (1 - u * 0.3);
        const initialLean = u * u * 0.12;
        applyPose(initialLean, shudder);
      } else if (elapsed <= tImpact) {
        this.checkmateState.phase = 'topple';
        const u = Math.min(1, (elapsed - tStagger) / (tImpact - tStagger));
        const theta = 0.12 + (MAX_FALL_RAD - 0.12) * Math.pow(u, 2.25);
        applyPose(theta, 0);
      } else {
        this.checkmateState.phase = 'impact';
        if (!impactTriggered) {
          impactTriggered = true;
          const crownImpactPos = new THREE.Vector3(
            homePos.x + fallDirX * 0.45 * S,
            0,
            homePos.z + fallDirZ * 0.45 * S
          );
          this._spawnKingFallImpact(crownImpactPos, defeatedColor, kingGroup.userData?.shatterColor || null);
          this.spawnLandingShockwave(crownImpactPos.x, crownImpactPos.z, '#d4af37');
          callbacks.onKingImpact?.();
        }

        const uBounce = Math.min(1, (elapsed - tImpact) / (tTotal - tImpact));
        const bounceAmp = 0.13 * Math.pow(1 - uBounce, 1.85);
        const theta = MAX_FALL_RAD - Math.abs(Math.sin(uBounce * Math.PI * 2.0)) * bounceAmp;
        applyPose(theta, 0);

        if (elapsed <= tImpact + 0.28) {
          const sProg = (elapsed - tImpact) / 0.28;
          const decay = (1 - sProg) * (1 - sProg);
          this.camera.position.y += Math.cos(sProg * Math.PI * 8) * 0.022 * S * decay;
        }
      }

      if (elapsed >= tTotal) {
        applyPose(MAX_FALL_RAD, 0);
        this.checkmateState.phase = 'fallen';
        if (!bannerShown) {
          bannerShown = true;
          this.checkmateState.bannerVisible = true;
          callbacks.onBannerReady?.();
        }
        return true;
      }
      return false;
    };

    return true;
  }

  getWizardState() {
    return {
      themeId: this.themeId,
      isCathedralActive: this._isCathedralActive(),
      lightingMode: this.lightingMode,
      cinematicCaptures: this.cinematicCaptures,
      isAnimatingMove: this.isAnimatingMove,
      cameraPreset: this._currentCameraPreset,
      cameraPos: this.camera.position.toArray().map((n) => Number(n.toFixed(3))),
      cameraTarget: this.controls.target.toArray().map((n) => Number(n.toFixed(3))),
      cameraKeySpeedPct: this.cameraKeySpeedPct,
      cameraRotSpeedPct: this.cameraRotSpeedPct,
      activeMixers: this.activeMixers.length,
      shatterDebrisCount: this.shatterDebris.length,
      checkmateState: {
        active: this.checkmateState.active,
        phase: this.checkmateState.phase,
        kingFallAngleDeg: this.checkmateState.kingFallAngleDeg,
      },
      telemetry: { ...this.wizardTelemetry },
    };
  }

  _stepCameraFlight(dt) {
    if (this.isAnimatingMove || this.menuOrbit) {
      this.keyMoveVelocity.set(0, 0, 0);
      this.keyRotVelocity.yaw = 0;
      this.keyRotVelocity.pitch = 0;
      return;
    }

    const fwd =
      (this.heldCameraKeys.has('KeyW') ? 1 : 0) - (this.heldCameraKeys.has('KeyS') ? 1 : 0);
    const strafe =
      (this.heldCameraKeys.has('KeyD') ? 1 : 0) - (this.heldCameraKeys.has('KeyA') ? 1 : 0);
    const vert =
      (this.heldCameraKeys.has('KeyR') ? 1 : 0) - (this.heldCameraKeys.has('KeyF') ? 1 : 0);
    const yawInput =
      (this.heldCameraKeys.has('KeyQ') || this.heldCameraKeys.has('ArrowLeft') ? 1 : 0) -
      (this.heldCameraKeys.has('KeyE') || this.heldCameraKeys.has('ArrowRight') ? 1 : 0);
    const pitchInput =
      (this.heldCameraKeys.has('ArrowUp') ? 1 : 0) -
      (this.heldCameraKeys.has('ArrowDown') ? 1 : 0);

    const hasMove = fwd !== 0 || strafe !== 0 || vert !== 0;
    const hasRot = yawInput !== 0 || pitchInput !== 0;

    if (hasMove || hasRot) {
      this.cameraGoal = null;
    }

    const maxMoveSpeedXZ = 3.2 * WIZARD_SCALE * (this.cameraKeySpeedPct / 100);
    const maxMoveSpeedY = 2.6 * WIZARD_SCALE * (this.cameraKeySpeedPct / 100);
    const maxRotSpeed = 1.2 * (this.cameraRotSpeedPct / 100);

    const dirVec = new THREE.Vector3();
    this.camera.getWorldDirection(dirVec);
    const flatFwd = new THREE.Vector3(dirVec.x, 0, dirVec.z);
    if (flatFwd.lengthSq() > 1e-6) flatFwd.normalize();
    else flatFwd.set(0, 0, -1);
    const rightVec = new THREE.Vector3().crossVectors(flatFwd, new THREE.Vector3(0, 1, 0)).normalize();

    const desiredVel = new THREE.Vector3();
    if (fwd !== 0) desiredVel.addScaledVector(flatFwd, fwd);
    if (strafe !== 0) desiredVel.addScaledVector(rightVec, strafe);
    if (desiredVel.lengthSq() > 1e-6) desiredVel.normalize().multiplyScalar(maxMoveSpeedXZ);
    desiredVel.y = vert * maxMoveSpeedY;

    const easeAlpha = 1 - Math.exp(-Math.max(0.001, dt) * 7.5);
    this.keyMoveVelocity.lerp(desiredVel, easeAlpha);
    this.keyRotVelocity.yaw += (yawInput * maxRotSpeed - this.keyRotVelocity.yaw) * easeAlpha;
    this.keyRotVelocity.pitch += (pitchInput * maxRotSpeed - this.keyRotVelocity.pitch) * easeAlpha;

    if (this.keyMoveVelocity.lengthSq() > 1e-5) {
      const preStepCam = this.camera.position.clone();
      const rawStep = this.keyMoveVelocity.clone().multiplyScalar(dt);
      this.camera.position.add(rawStep);
      this.controls.target.add(rawStep);
      if (this._isImmersionArenaActive()) {
        this._applyCameraBounds(preStepCam, this.camera.position, this.controls.target, {
          isAnimatingMove: false,
          pieceMeshes: this.pieceMeshes,
          telemetry: this.wizardTelemetry,
        });
        const actualDelta = new THREE.Vector3().subVectors(this.camera.position, preStepCam);
        const deflection = actualDelta.sub(rawStep);
        this.controls.target.add(deflection);
      }
    }

    if (Math.abs(this.keyRotVelocity.yaw) > 1e-4 || Math.abs(this.keyRotVelocity.pitch) > 1e-4) {
      const offset = new THREE.Vector3().subVectors(this.controls.target, this.camera.position);
      const dist = Math.max(0.5, offset.length());
      let curYaw = Math.atan2(offset.x, offset.z);
      let curPitch = Math.asin(Math.max(-0.999, Math.min(0.999, offset.y / dist)));
      curYaw += this.keyRotVelocity.yaw * dt;
      curPitch = Math.max(-1.35, Math.min(1.35, curPitch + this.keyRotVelocity.pitch * dt));
      const cosP = Math.cos(curPitch);
      offset.set(
        dist * Math.sin(curYaw) * cosP,
        dist * Math.sin(curPitch),
        dist * Math.cos(curYaw) * cosP
      );
      this.controls.target.copy(this.camera.position).add(offset);
    }
  }

  _animateLoop() {
    requestAnimationFrame(() => this._animateLoop());
    const dt = Math.min(this._clock.getDelta(), 0.05);
    const elapsed = this._clock.elapsedTime;
    const isCath = this._isCathedralActive();
    const isImmersion = this._isImmersionArenaActive();

    this._prevCamPos.copy(this.camera.position);

    // Rigged piece mixers (Idle / Move / Attack / Shatter)
    for (let i = 0; i < this.activeMixers.length; i++) {
      this.activeMixers[i].update(dt);
    }

    // Animated hero costume parts (Strange mandalas, Scarlet chaos orbs, Lantern shield)
    for (const piece of this.pieceMeshes.values()) {
      piece.userData?.onTickCostume?.(dt);
    }

    // Active concrete move / cinematic duel
    if (this._activeMove) {
      const done = this._activeMove.step(dt);
      if (done) {
        this._activeMove = null;
      }
    }

    // Smooth camera preset glide or main-menu showcase orbit
    if (!this.isAnimatingMove) {
      this._stepCameraFlight(dt);

      if (this.cameraGoal) {
        this.camera.position.lerp(this.cameraGoal.pos, 0.1);
        this.controls.target.lerp(this.cameraGoal.target, 0.1);
        if (this.camera.position.distanceTo(this.cameraGoal.pos) < 0.06) {
          this.cameraGoal = null;
        }
      } else if (this.menuOrbit) {
        this._menuOrbitAngle += dt * 0.22;
        const zoom = this._getAspectZoomMultiplier();
        const radius = (isImmersion ? 10.2 : 9.6) * zoom;
        const height = (isImmersion ? 4.4 : 6.2) * zoom;
        this.camera.position.set(
          Math.sin(this._menuOrbitAngle) * radius,
          height,
          Math.cos(this._menuOrbitAngle) * radius
        );
        this.controls.target.set(0, isImmersion ? 0.55 : 0.25, 0);
      }
    }

    // Active Hold-and-Drag piece physics & tilt
    if (this.dragState) {
      const drag = this.dragState;
      const g = drag.group;
      const prevX = g.position.x;
      const prevZ = g.position.z;
      g.position.x = THREE.MathUtils.lerp(prevX, drag.targetX, 0.38);
      g.position.z = THREE.MathUtils.lerp(prevZ, drag.targetZ, 0.38);
      g.position.y = THREE.MathUtils.lerp(g.position.y, 0.62 + Math.sin(elapsed * 8) * 0.03, 0.32);

      const vx = (g.position.x - prevX) / Math.max(dt, 0.008);
      const vz = (g.position.z - prevZ) / Math.max(dt, 0.008);
      g.rotation.z = THREE.MathUtils.clamp(-vx * 0.035, -0.35, 0.35);
      g.rotation.x = THREE.MathUtils.clamp(vz * 0.035, -0.35, 0.35);

      drag.sparkAcc += dt;
      if (drag.hasMoved && drag.sparkAcc > 0.045 && LIGHTING_MODES[this.lightingMode]?.showTrailSparks) {
        drag.sparkAcc = 0;
        this.spawnTrailSpark(g.position.x, g.position.y * 0.5, g.position.z, '#c29b61');
      }
    } else if (
      this.selectedSquare &&
      this.pieceMeshes.has(this.selectedSquare) &&
      !this.isAnimatingMove &&
      !this.checkmateState.active
    ) {
      const selPiece = this.pieceMeshes.get(this.selectedSquare);
      const isAnimating = this.activeAnimations.some((a) => a.group === selPiece);
      if (!isAnimating) {
        selPiece.position.y = 0.18 + Math.sin(elapsed * 5.0) * 0.045;
      }
    }

    // Ghost preview gentle bob
    for (const ghost of this.ghostGroup.children) {
      if (ghost.userData.ghostFloat) {
        ghost.position.y = 0.05 + Math.sin(elapsed * 6.0) * 0.03;
      }
    }

    // Active drag-return / fast animations
    for (let i = this.activeAnimations.length - 1; i >= 0; i--) {
      const anim = this.activeAnimations[i];
      const animDt = anim.firstFrame === false ? dt : 0.016;
      anim.firstFrame = false;
      anim.progress += animDt / anim.duration;
      const t = Math.min(1, anim.progress);
      const ease = easeInOutCubic(t);
      const baseY = THREE.MathUtils.lerp(anim.startPos.y, anim.endPos.y, ease);
      anim.group.position.x = THREE.MathUtils.lerp(anim.startPos.x, anim.endPos.x, ease);
      anim.group.position.z = THREE.MathUtils.lerp(anim.startPos.z, anim.endPos.z, ease);
      anim.group.position.y = baseY + Math.sin(t * Math.PI) * anim.arcHeight;

      const dx = anim.endPos.x - anim.startPos.x;
      const dz = anim.endPos.z - anim.startPos.z;
      const tilt = Math.sin(t * Math.PI) * (anim.tiltFactor ?? 0.12);
      anim.group.rotation.z = THREE.MathUtils.clamp(-dx * tilt, -0.32, 0.32);
      anim.group.rotation.x = THREE.MathUtils.clamp(dz * tilt, -0.32, 0.32);

      anim.sparkAcc = (anim.sparkAcc || 0) + animDt;
      if (anim.sparkAcc > 0.055 && anim.trailColor && LIGHTING_MODES[this.lightingMode]?.showTrailSparks) {
        anim.sparkAcc = 0;
        this.spawnTrailSpark(
          anim.group.position.x,
          anim.group.position.y,
          anim.group.position.z,
          anim.trailColor
        );
      }

      if (t >= 1) {
        anim.group.position.copy(anim.endPos);
        anim.group.rotation.set(0, getRestingYaw(anim.group), 0);
        this.spawnLandingShockwave(anim.endPos.x, anim.endPos.z, anim.landingColor || '#c29b61');
        this.activeAnimations.splice(i, 1);
        if (anim.onComplete) anim.onComplete();
      }
    }

    // Impact flash decay
    if (this.impactFlashLight && this.impactFlashLight.intensity > 0) {
      const decayRate = 28 * Math.pow(WIZARD_SCALE, 1.5);
      this.impactFlashLight.intensity = Math.max(
        0,
        this.impactFlashLight.intensity - dt * decayRate
      );
    }

    // Stone shatter debris physics with board bounce and cylindrical piece collision
    const S = WIZARD_SCALE;
    for (let i = this.shatterDebris.length - 1; i >= 0; i--) {
      const d = this.shatterDebris[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.particlesGroup.remove(d.mesh);
        if (d.ownMat) d.mesh.material?.dispose();
        this.shatterDebris.splice(i, 1);
        continue;
      }

      d.vel.y -= 9.8 * S * dt;
      d.mesh.position.addScaledVector(d.vel, dt);

      if (d.mesh.position.y < 0.03 * S) {
        d.mesh.position.y = 0.03 * S;
        d.vel.y *= -0.35;
        d.vel.x *= 0.72;
        d.vel.z *= 0.72;
      }

      if (d.mesh.position.y < 0.48 * S) {
        const pieceRad = 0.165 * S;
        this.pieceMeshes.forEach((pMesh) => {
          if (!pMesh || !pMesh.parent) return;
          const dx = d.mesh.position.x - pMesh.position.x;
          const dz = d.mesh.position.z - pMesh.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < pieceRad && dist > 0.001) {
            const nx = dx / dist;
            const nz = dz / dist;
            d.mesh.position.x = pMesh.position.x + nx * pieceRad;
            d.mesh.position.z = pMesh.position.z + nz * pieceRad;
            const vn = d.vel.x * nx + d.vel.z * nz;
            if (vn < 0) {
              d.vel.x -= 1.55 * vn * nx;
              d.vel.z -= 1.55 * vn * nz;
            }
          }
        });
      }

      d.mesh.rotation.x += d.rotVel.x * dt;
      d.mesh.rotation.y += d.rotVel.y * dt;
      d.mesh.rotation.z += d.rotVel.z * dt;
      if (d.life < 0.5) {
        d.mesh.scale.setScalar(d.baseScale * Math.max(0.01, d.life * 2));
      }
    }

    // Cathedral braziers & flickering firelight OR active Grand Arena animations
    if (isCath) {
      const lMult = LIGHTING_MODES[this.lightingMode]?.cathedralLightMult ?? 1.0;
      wizardAssetStore.updateCathedralAtmosphere(
        elapsed,
        this.cathedralLightsBundle?.brazierLights,
        lMult
      );
    } else if (this._isGrandArenaActive()) {
      const lMult = LIGHTING_MODES[this.lightingMode]?.cathedralLightMult ?? 1.0;
      this.activeGrandArena.update(elapsed, dt, lMult);
    }

    // Landing shockwaves expansion
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.userData.life += dt;
      const p = Math.min(1, sw.userData.life / sw.userData.maxLife);
      sw.scale.setScalar(1 + p * 2.1);
      sw.material.opacity = (1 - p) * 0.38;
      if (p >= 1) {
        this.effectsGroup.remove(sw);
        if (sw.geometry !== this._sharedShockwaveGeo) {
          sw.geometry.dispose();
        }
        sw.material.dispose();
        this.shockwaves.splice(i, 1);
      }
    }

    // Animated move markers
    for (const marker of this.markersGroup.children) {
      if (marker.userData.spinFloat) {
        const { baseY, amp, phase } = marker.userData.spinFloat;
        marker.position.y = baseY + Math.sin(elapsed * 4.5 + phase) * amp;
        marker.rotation.y += dt * 2.4;
      } else if (marker.userData.pulse) {
        const s = 1 + Math.sin(elapsed * 6) * 0.08;
        marker.scale.set(s, s, 1);
      } else if (marker.userData.spinZ) {
        marker.rotation.z += dt * marker.userData.spinZ;
      } else if (marker.userData.padPulse) {
        const { base, phase } = marker.userData.padPulse;
        marker.material.opacity = base + Math.sin(elapsed * 4.2 + phase) * 0.09;
      } else if (marker.userData.ripple) {
        const t = (elapsed * 1.15 + marker.userData.ripple.phase) % 1;
        const s = 0.6 + t * 1.75;
        marker.scale.set(s, s, 1);
        marker.material.opacity = (1 - t) * 0.78;
      } else if (marker.userData.pathCurve) {
        const { curve, offset, speed } = marker.userData.pathCurve;
        const u = (elapsed * speed + offset) % 1;
        const pt = curve.getPoint(u);
        marker.position.copy(pt);
        marker.material.opacity = Math.sin(u * Math.PI) * 0.95;
      }
    }

    // Legacy capture/spark particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.userData.life += dt;
      p.userData.vel.y -= 9.2 * dt;
      p.position.addScaledVector(p.userData.vel, dt);
      p.rotation.x += dt * 6;
      p.rotation.y += dt * 5;
      const alpha = Math.max(0, 1 - p.userData.life / p.userData.maxLife);
      p.material.opacity = alpha;
      p.scale.setScalar(Math.max(0.01, alpha));
      if (p.userData.life >= p.userData.maxLife) {
        this.particlesGroup.remove(p);
        p.material?.dispose();
        this.particles.splice(i, 1);
      }
    }

    for (const pts of this.ambientGroup.children) {
      pts.rotation.y += dt * 0.04;
    }

    // Checkmate fallen king animation
    if (this.checkmateState.tween) {
      const done = this.checkmateState.tween(dt);
      if (done) {
        this.checkmateState.tween = null;
      }
    }

    if (!this.isAnimatingMove) {
      this.controls.update();
      if (isImmersion) {
        this._applyCameraBounds(
          this._prevCamPos,
          this.camera.position,
          this.controls.target,
          {
            isAnimatingMove: false,
            pieceMeshes: this.pieceMeshes,
            telemetry: this.wizardTelemetry,
          }
        );
        this.camera.lookAt(this.controls.target);
      }
    }

    // Shadow map sob demanda (só re-renderiza sombras quando algo se move)
    if (
      this.isAnimatingMove ||
      this.activeAnimations.length > 0 ||
      this.shatterDebris.length > 0 ||
      this.checkmateState.tween ||
      Boolean(this.dragState?.hasMoved)
    ) {
      this.renderer.shadowMap.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
