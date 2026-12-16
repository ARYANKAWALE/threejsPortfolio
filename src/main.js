import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import './style.css';
import { createSoundEngine } from './audio.js';
import {
  createArcadeController,
  createArcadeMarqueeTexture,
  createChessboardTexture,
  createClapperboardTexture,
  createDigitalClockController,
  createFloorTextures,
  createFrameTextures,
  createLaptopCodeTexture,
  createMonitorsController,
  createPegboardTexture,
  createPhoneScreenTexture,
  createResumeDocTexture,
  createRugTextures,
  createWhiteboardController,
  createWindowSkyController
} from './textures.js';

// ---------------------------------------------------------------------------
// DOM References
// ---------------------------------------------------------------------------
const canvas = document.getElementById('room-canvas');
const loadingOverlay = document.getElementById('loading-overlay');
const hoverPill = document.getElementById('hover-pill');
const statusToast = document.getElementById('status-toast');
const resetViewBtn = document.getElementById('reset-view-btn');
const navButtons = [...document.querySelectorAll('.nav-btn')];

const wbPanel = document.getElementById('whiteboard-panel');
const projectsPanel = document.getElementById('projects-panel');
const arcadePanel = document.getElementById('arcade-panel');
const aboutPanel = document.getElementById('about-panel');
const aboutCloseBtn = document.getElementById('about-close');

const wbColorBtns = [...document.querySelectorAll('.wb-color')];
const wbUndoBtn = document.getElementById('wb-undo');
const wbResetSketchBtn = document.getElementById('wb-reset-sketch');
const wbClearBtn = document.getElementById('wb-clear');
const wbSaveBtn = document.getElementById('wb-save');

const projTabBtns = [...document.querySelectorAll('.proj-tab')];
const focusMonScreenBtn = document.getElementById('focus-mon-screen');
const focusMonDeskBtn = document.getElementById('focus-mon-desk');

const arcadeStartBtn = document.getElementById('arcade-start-btn');
const arcadeSfxBtn = document.getElementById('arcade-sfx-btn');
const arcadeScoreEl = document.getElementById('arcade-score');
const dpadBtns = [...document.querySelectorAll('.dpad-btn')];

const copyLinkedinBtn = document.getElementById('copy-linkedin');
const copyGithubBtn = document.getElementById('copy-github');
const copyEmailBtn = document.getElementById('copy-email');
const contactForm = document.getElementById('contact-form');
const contactMsgInput = document.getElementById('contact-msg');
const audioDock = document.getElementById('audio-dock');
const bgmToggleBtn = document.getElementById('bgm-toggle-btn');
const bgmLabelEl = document.getElementById('bgm-label');
const sfxToggleBtn = document.getElementById('sfx-toggle-btn');
const sfxLabelEl = document.getElementById('sfx-label');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const themeLabelEl = document.getElementById('theme-label');
const hotspotsToggleBtn = document.getElementById('hotspots-toggle-btn');
const hotspotLayer = document.getElementById('hotspot-layer');
const infoModal = document.getElementById('info-modal');
const infoModalBadge = document.getElementById('info-modal-badge');
const infoModalTitle = document.getElementById('info-modal-title');
const infoModalSubtitle = document.getElementById('info-modal-subtitle');
const infoModalItems = document.getElementById('info-modal-items');
const infoModalActions = document.getElementById('info-modal-actions');
const infoModalCloseBtn = document.getElementById('info-modal-close');

// ---------------------------------------------------------------------------
// Toast Feedback Helper
// ---------------------------------------------------------------------------
let toastTimer = null;
function showToast(msg) {
  statusToast.textContent = msg;
  statusToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => statusToast.classList.add('hidden'), 2400);
}

// ---------------------------------------------------------------------------
// Renderer, Scene, Camera & OrbitControls
// ---------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = null;

const camera = new THREE.PerspectiveCamera(
  27,
  canvas.clientWidth / Math.max(1, canvas.clientHeight),
  0.12,
  80
);

const VIEW_PRESETS = {
  overview: {
    pos: new THREE.Vector3(-5.85, 6.18, 7.95),
    target: new THREE.Vector3(-0.06, 1.24, 0.06)
  },
  about: {
    pos: new THREE.Vector3(-2.1, 2.55, 2.45),
    target: new THREE.Vector3(-0.22, 1.25, -1.55)
  },
  projects: {
    pos: new THREE.Vector3(0.88, 1.50, -0.26),
    target: new THREE.Vector3(0.88, 1.05, -1.82)
  },
  arcade: {
    pos: new THREE.Vector3(-0.85, 1.44, 1.56),
    target: new THREE.Vector3(1.66, 1.20, 1.24)
  },
  whiteboard: {
    pos: new THREE.Vector3(-1.32, 1.42, -0.35),
    target: new THREE.Vector3(-1.32, 1.38, -2.02)
  }
};

camera.position.copy(VIEW_PRESETS.overview.pos);

const controls = new OrbitControls(camera, canvas);
controls.target.copy(VIEW_PRESETS.overview.target);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.enablePan = false;
controls.minDistance = 0.35;
controls.maxDistance = 15.0;
controls.minAzimuthAngle = -1.18; // Strictly front-left interior view (never behind right wall edge)
controls.maxAzimuthAngle = -0.16; // Strictly front-right interior view (never behind left wall edge)
controls.minPolarAngle = 0.25;
controls.maxPolarAngle = Math.PI * 0.44;
controls.update();

let isOrbitDragging = false;
controls.addEventListener('start', () => { isOrbitDragging = true; });
controls.addEventListener('end', () => { isOrbitDragging = false; });

// ---------------------------------------------------------------------------
// Lighting Setup (Cozy Sunset Default, Night & Daylight Modes — Iris Xe tuned)
// ---------------------------------------------------------------------------
const hemiLight = new THREE.HemisphereLight(0xffebd6, 0x3b2f45, 0.78);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffc994, 1.65);
keyLight.position.set(4.8, 9.2, 4.2);
keyLight.target.position.set(0.0, 0.7, -0.3);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 2.0;
keyLight.shadow.camera.far = 18.0;
keyLight.shadow.camera.left = -3.2;
keyLight.shadow.camera.right = 3.2;
keyLight.shadow.camera.top = 3.2;
keyLight.shadow.camera.bottom = -3.2;
keyLight.shadow.bias = -0.0008;
keyLight.shadow.normalBias = 0.025;
scene.add(keyLight);
scene.add(keyLight.target);

const windowSun = new THREE.SpotLight(0xffa75e, 11.5, 13.5, Math.PI * 0.28, 0.75, 1.0);
windowSun.position.set(5.1, 3.4, 0.9);
windowSun.target.position.set(0.25, 0.95, -1.75);
windowSun.castShadow = false;
scene.add(windowSun);
scene.add(windowSun.target);

const fillLight = new THREE.DirectionalLight(0x8fa8e8, 0.34);
fillLight.position.set(-5.0, 4.0, 5.5);
scene.add(fillLight);

const rgbColors = [
  { hex: 0x6d5efc, name: 'Ambient Lavender' },
  { hex: 0x3b82f6, name: 'Cobalt Glow' },
  { hex: 0x14b8a6, name: 'Teal Mist' },
  { hex: 0xf472b6, name: 'Soft Blossom' },
  { hex: 0xf6c478, name: 'Warm Amber' }
];
let rgbIdx = 0;
const pcGlowLight = new THREE.PointLight(rgbColors[0].hex, 4.2, 2.8, 1.8);
pcGlowLight.position.set(1.36, 0.44, -1.68);
scene.add(pcGlowLight);

// Soft purple & blue ambient glow behind the desk monitor & oak acoustic slats
const deskBackGlow = new THREE.PointLight(0x6366f1, 1.65, 2.4, 1.8);
deskBackGlow.position.set(0.84, 1.15, -1.92);
scene.add(deskBackGlow);

// Warm under-shelf LED wash lighting down onto the vertical wooden acoustic panels
const shelfLedLight = new THREE.PointLight(0xffbd6b, 1.45, 2.6, 1.7);
shelfLedLight.position.set(1.04, 1.86, -1.80);
scene.add(shelfLedLight);

// Focused warm downward fill from the monitor light bar over keyboard/desk mat
const monitorBarLight = new THREE.PointLight(0xffe1b5, 0.95, 1.25, 1.8);
monitorBarLight.position.set(0.88, 1.30, -1.72);
scene.add(monitorBarLight);

const arcadeGlow = new THREE.PointLight(0x8b5cf6, 0.35, 1.1, 2.0);
arcadeGlow.position.set(1.25, 1.25, 1.24);
scene.add(arcadeGlow);

const lampLight = new THREE.SpotLight(0xffd292, 2.8, 2.5, Math.PI / 3.0, 0.68, 1.5);
lampLight.position.set(-0.25, 0.80, -1.84);
lampLight.target.position.set(-0.25, 0.56, -1.75);
scene.add(lampLight);
scene.add(lampLight.target);

const lampFill = new THREE.PointLight(0xffd292, 1.05, 1.45, 1.8);
lampFill.position.set(-0.25, 0.83, -1.84);
scene.add(lampFill);

const ps5GlowLight = new THREE.PointLight(0x4f7dff, 0.60, 0.9, 2.0);
ps5GlowLight.position.set(1.72, 0.96, -1.68);
scene.add(ps5GlowLight);

const plantBounceLight = new THREE.PointLight(0xffdfb8, 1.10, 2.2, 1.5);
plantBounceLight.position.set(1.40, 0.92, 0.36);
scene.add(plantBounceLight);

// Subtle rising coffee steam particles above yellow mug
const steamParticles = [];
const steamGroup = new THREE.Group();
steamGroup.position.set(0.31, 0.85, -1.44);
scene.add(steamGroup);
for (let i = 0; i < 6; i++) {
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.22,
    depthWrite: false
  });
  const sMesh = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), mat);
  sMesh.userData = { phase: i * 0.55, xOff: (i % 2 === 0 ? 1 : -1) * 0.008 };
  steamGroup.add(sMesh);
  steamParticles.push(sMesh);
}
let steamBoost = 1.0;

// ---------------------------------------------------------------------------
// Interactive Controllers & Textures
// ---------------------------------------------------------------------------
const sound = createSoundEngine();
const whiteboardCtrl = createWhiteboardController();
const monitorsCtrl = createMonitorsController(() => ({
  bgmOn: sound.isBgmActive(),
  sfxOn: sound.isSfxEnabled()
}));
const arcadeCtrl = createArcadeController(
  (score) => {
    arcadeScoreEl.textContent = `SCORE: ${String(score).padStart(4, '0')}`;
  },
  {
    onEat: () => sound.playEat(),
    onGameOver: () => sound.playGameOver(),
    onTurn: () => sound.playBeep()
  }
);
const skyCtrl = createWindowSkyController();
const marqueeTex = createArcadeMarqueeTexture();
const floorTex = createFloorTextures();
const rugTex = createRugTextures();
const frameTex = createFrameTextures();
const chessTex = createChessboardTexture();
const clapperTex = createClapperboardTexture();
const laptopCodeTex = createLaptopCodeTexture();
const pegTex = createPegboardTexture();
const clockCtrl = createDigitalClockController();
const phoneTex = createPhoneScreenTexture();
const resumeDocTex = createResumeDocTexture();

// ---------------------------------------------------------------------------
// Load Blender GLB & Bind Textures + Interactive Meshes
// ---------------------------------------------------------------------------
let activeSection = 'overview';
let isTransitioning = false;
const targetCamPos = VIEW_PRESETS.overview.pos.clone();
const targetLookAt = VIEW_PRESETS.overview.target.clone();

let whiteboardMesh = null;
let monitorScreenMesh = null;
let chairRoot = null;
let chairHomePos = null;
const chairTargetPos = new THREE.Vector3();
let chairTargetYaw = null;

let clapperArmMesh = null;
let clapperArmBaseRotZ = 0;
let clapTimer = 0;

let beanbagMesh = null;
let beanbagBounce = 0;

const rgbStripMeshes = [];
const pcFanMeshes = [];
const ps5LedMeshes = [];
let lampOn = true;
const lampMaterials = [];
const kbMaterials = [];
let keyboardGroup = null;
let keyboardBaseY = 0;
let kbPressTimer = 0;
let dualsenseGroup = null;
let dualsenseBasePos = null;
let dualsenseBaseRotY = 0;
let dualsenseRumbleTimer = 0;
let radioGroup = null;
const radioMaterials = [];
let radioBounceTimer = 0;
let radioVibeAlpha = 0;
const radioZGroup = new THREE.Group();
radioZGroup.name = 'RadioZParticles';
radioZGroup.visible = false;
scene.add(radioZGroup);

function createRadioZTexture(glyph, fillColor) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.font = '900 84px Montserrat, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(11, 20, 38, 0.85)';
  ctx.strokeText(glyph, 64, 66);
  ctx.fillStyle = fillColor;
  ctx.fillText(glyph, 64, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const radioZSpecs = [
  ['z', '#fde68a'],
  ['z', '#f5be41'],
  ['Z', '#fffbeb'],
  ['z', '#fcd34d'],
  ['Z', '#f5be41']
];
const radioZSprites = radioZSpecs.map(([glyph, col], idx) => {
  const mat = new THREE.SpriteMaterial({
    map: createRadioZTexture(glyph, col),
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.userData = {
    phase: idx / radioZSpecs.length,
    driftDir: idx % 2 === 0 ? 1 : -1,
    baseSize: glyph === 'Z' ? 0.088 : 0.068
  };
  radioZGroup.add(sprite);
  return sprite;
});
let pendingGlbs = 12; // room + monstera + table_lamp + ps5 + dualsense + custom_keyboard + monitor + laptop + office_chair + radio + coffee_cup + rhyzome_plant
const monsteraSwayParts = [];
let monsteraSwayTimer = 0;
let shelfPlantMesh = null;
let shelfPlantBaseRotX = 0;
let shelfPlantBaseRotZ = 0;
let shelfPlantSwayTimer = 0;

function createCanvasPlaneGeo(w, h) {
  const geo = new THREE.PlaneGeometry(w, h);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  return geo;
}

function placeGroundedModel(wrapper, targetX, supportTopY, targetZ) {
  wrapper.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(wrapper);
  const cx = (box.min.x + box.max.x) * 0.5;
  const cz = (box.min.z + box.max.z) * 0.5;
  wrapper.position.set(
    wrapper.position.x + (targetX - cx),
    wrapper.position.y + (supportTopY - box.min.y),
    wrapper.position.z + (targetZ - cz)
  );
  wrapper.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(wrapper);
}

function markGlbSettled() {
  pendingGlbs -= 1;
  if (pendingGlbs <= 0) {
    loadingOverlay.classList.add('fade-out');
  }
}

function enableGlbShadows(rootObj) {
  rootObj.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mat = obj.material;
    if (mat) {
      if (mat.alphaTest > 0 && mat.map) {
        obj.customDepthMaterial = new THREE.MeshDepthMaterial({
          depthPacking: THREE.RGBADepthPacking,
          map: mat.map,
          alphaTest: mat.alphaTest,
          side: mat.side
        });
      }
      if ('aoMapIntensity' in mat && mat.aoMap) {
        mat.aoMapIntensity = 0.85;
      }
      mat.needsUpdate = true;
    }
  });
}

function loadPropGlb(url, onReady) {
  loader.load(
    url,
    (gltf) => {
      onReady(gltf.scene, gltf);
      markGlbSettled();
    },
    undefined,
    (err) => {
      console.error(`Failed to load ${url}:`, err);
      markGlbSettled();
    }
  );
}
const shelfBookPairs = new Map();
const chessPieces = [];
let chessMoveStep = 0;
let arcadeStickMeshes = [];
let arcadeStickDir = { x: 0, z: 0 };
let arcadeStickTimer = 0;

const interactiveMeshes = [];
const hoverLabels = new Map();

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/');
const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);
loader.load(
  '/models/room.glb?v=6',
  (gltf) => {
    const root = gltf.scene;

    root.traverse((obj) => {
      if (!obj.isMesh) return;

      const skipShadow =
        obj.name === 'FloorTop' ||
        obj.name === 'FloorSlab' ||
        obj.name === 'WindowSky' ||
        obj.name === 'WhiteboardSurface' ||
        obj.name === 'ArcadeScreen' ||
        obj.name === 'ArcadeMarqueeFace' ||
        obj.name === 'DrawerCabOakTop' ||
        obj.name === 'DeskMainTop' ||
        obj.name === 'DeskReturnTop' ||
        obj.name === 'WallShelf' ||
        obj.name === 'WallShelfUpper' ||
        obj.name === 'WinHandleLever' ||
        obj.name === 'DeskUnderGlowBar' ||
        obj.name.startsWith('ShelfLedStrip') ||
        obj.name.startsWith('ShelfFig') ||
        obj.name.startsWith('ChessPiece') ||
        obj.name.startsWith('Cable') ||
        obj.name.startsWith('Peg');
      obj.castShadow = !skipShadow;
      obj.receiveShadow = obj.name !== 'WindowSky';

      switch (obj.name) {
        case 'FloorTop':
          obj.material = new THREE.MeshStandardMaterial({
            map: floorTex.map,
            bumpMap: floorTex.bumpMap,
            bumpScale: 0.006,
            roughness: 0.50,
            metalness: 0.04
          });
          break;

        case 'RoundRug':
          obj.material = new THREE.MeshStandardMaterial({
            map: rugTex.map,
            bumpMap: rugTex.bumpMap,
            bumpScale: 0.010,
            roughness: 0.94,
            metalness: 0.0
          });
          break;

        case 'WindowSky':
          obj.material = new THREE.MeshBasicMaterial({ map: skyCtrl.texture });
          registerInteractive(obj, 'Panoramic Window · Cycle Lighting Mode', cycleTimeOfDay);
          break;

        case 'PegboardSurface':
          obj.material = new THREE.MeshStandardMaterial({ map: pegTex, roughness: 0.72, metalness: 0.05 });
          registerInteractive(obj, 'Pegboard · Skills & Gear', () => switchSection('whiteboard'));
          break;

        case 'DeskClockFace':
          obj.material = new THREE.MeshBasicMaterial({ map: clockCtrl.texture });
          registerInteractive(obj, 'Real-Time Digital Clock', () => {
            sound.playClick();
            showToast(`Local Time: ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
          });
          break;

        case 'DeskPhoneScreen':
          obj.material = new THREE.MeshBasicMaterial({ map: phoneTex });
          registerInteractive(obj, 'Smartphone · Contact Me', openContactModal);
          break;

        case 'DeskPhoneBody':
        case 'PhoneDock':
          registerInteractive(obj, 'Smartphone · Contact Me', openContactModal);
          break;

        case 'ResumeDocFace':
          obj.material = new THREE.MeshStandardMaterial({ map: resumeDocTex, roughness: 0.42 });
          registerInteractive(obj, 'Resume · Download PDF', openResumeModal);
          break;

        case 'ResumeDocBody':
          registerInteractive(obj, 'Resume · Download PDF', openResumeModal);
          break;

        case 'WhiteboardSurface':
          whiteboardMesh = obj;
          obj.material = new THREE.MeshStandardMaterial({
            map: whiteboardCtrl.texture,
            roughness: 0.25,
            metalness: 0.02,
            emissive: 0xffffff,
            emissiveMap: whiteboardCtrl.texture,
            emissiveIntensity: 0.10
          });
          registerInteractive(obj, 'Whiteboard · Skills & Tech Stack', () => switchSection('whiteboard'));
          break;

        case 'ArcadeMarqueeFace':
          obj.material = new THREE.MeshBasicMaterial({ map: marqueeTex });
          registerInteractive(obj, 'Arcade Machine · Play Snake', () => switchSection('arcade'));
          break;

        case 'ArcadeScreen':
          obj.material = new THREE.MeshBasicMaterial({ map: arcadeCtrl.texture });
          registerInteractive(obj, 'Arcade Machine · Play Snake', () => {
            if (activeSection === 'arcade') arcadeCtrl.startGame();
            else switchSection('arcade');
          });
          break;

        case 'ArcadeLowerBody':
        case 'ArcadeControlDeck':
        case 'ArcadeSide_Front':
        case 'ArcadeCoinDoor':
        case 'ArcadeCoinSlotL':
        case 'ArcadeCoinSlotR':
        case 'ArcadeCRTBezel_Top':
        case 'ArcadeCRTBezel_Bot':
        case 'ArcadeCRTBezel_L':
        case 'ArcadeCRTBezel_R':
          registerInteractive(obj, 'Arcade Machine', () => switchSection('arcade'));
          break;

        case 'FrameArt_LinkedIn':
          obj.material = new THREE.MeshStandardMaterial({ map: frameTex.linkedin, roughness: 0.45 });
          registerInteractive(obj, 'LinkedIn · About Me', () => switchSection('about'));
          break;

        case 'FrameArt_GitHub':
          obj.material = new THREE.MeshStandardMaterial({ map: frameTex.github, roughness: 0.45 });
          registerInteractive(obj, 'GitHub · @ARYANKAWALE', openGithubModal);
          break;

        case 'ChessBoardTop':
          obj.material = new THREE.MeshStandardMaterial({ map: chessTex, roughness: 0.45 });
          registerInteractive(obj, 'Chessboard · Play Next Move', stepChessMove);
          break;

        case 'ClapperFace':
          obj.material = new THREE.MeshStandardMaterial({ map: clapperTex, roughness: 0.5 });
          registerInteractive(obj, 'Clapperboard · Action!', triggerClapper);
          break;

        case 'ClapperBody':
        case 'ClapperArm':
          if (obj.name === 'ClapperArm') {
            clapperArmMesh = obj;
            clapperArmBaseRotZ = obj.rotation.z;
          }
          registerInteractive(obj, 'Clapperboard · Action!', triggerClapper);
          break;

        case 'HeadphoneBand':
        case 'HeadphoneCupL':
        case 'HeadphoneCupR':
          registerInteractive(obj, 'Headphones · Toggle Lo-Fi Audio', toggleHeadphonesAudio);
          break;

        case 'PCTowerGlowStrip':
        case 'DeskUnderGlowBar':
        case 'PCTowerGPU':
          rgbStripMeshes.push(obj);
          registerInteractive(obj, 'Toggle PC RGB Color', togglePcRgb);
          break;

        case 'PCTowerFan_0':
        case 'PCTowerFan_1':
          rgbStripMeshes.push(obj);
          pcFanMeshes.push(obj);
          registerInteractive(obj, 'Toggle PC RGB Color', togglePcRgb);
          break;

        case 'PCTower':
        case 'PCTowerInner':
          registerInteractive(obj, 'Toggle PC RGB Color', togglePcRgb);
          break;

        case 'CreamLoungeChair':
          beanbagMesh = obj;
          obj.userData.baseScaleY = obj.scale.y;
          registerInteractive(obj, 'Cream Lounge Chair', () => {
            beanbagBounce = 1.0;
            sound.playSoftThump();
            showToast('Cozy Scandinavian Lounge');
          });
          break;

        case 'LoungeChairBack':
        case 'LoungeCushion':
          registerInteractive(obj, 'Cream Lounge Chair', () => {
            beanbagBounce = 1.0;
            sound.playSoftThump();
          });
          break;

        default:
          if (obj.name.startsWith('ArcadeBall') || obj.name.startsWith('ArcadeStickShaft')) {
            if (obj.name.startsWith('ArcadeBall')) {
              obj.userData.basePos = obj.position.clone();
              arcadeStickMeshes.push(obj);
            }
            registerInteractive(obj, 'Arcade Joystick · Play Snake', () => {
              if (activeSection === 'arcade') {
                arcadeCtrl.startGame();
                sound.playArcadeStart();
              } else switchSection('arcade');
            });
          } else if (obj.name.startsWith('ArcadeBtn')) {
            registerInteractive(obj, 'Arcade Button · Play Snake', () => {
              if (activeSection === 'arcade') {
                arcadeCtrl.startGame();
                sound.playArcadeStart();
              } else switchSection('arcade');
            });
          } else if (obj.name.startsWith('ShelfCase_')) {
            const idx = obj.name.split('_')[1];
            obj.userData.baseZ = obj.position.z;
            obj.userData.pulled = false;
            if (!shelfBookPairs.has(idx)) shelfBookPairs.set(idx, []);
            shelfBookPairs.get(idx).push(obj);
            registerInteractive(obj, 'Books · View Education', () => {
              toggleShelfBook(idx);
              openEducationModal();
            });
          } else if (obj.name.startsWith('UpperShelfBook_')) {
            registerInteractive(obj, 'Books · View Education', openEducationModal);
          } else if (obj.name.startsWith('ShelfCasePages_')) {
            const idx = obj.name.split('_')[1];
            obj.userData.baseZ = obj.position.z;
            if (!shelfBookPairs.has(idx)) shelfBookPairs.set(idx, []);
            shelfBookPairs.get(idx).push(obj);
          } else if (obj.name.startsWith('ChessPiece')) {
            obj.userData.basePos = obj.position.clone();
            chessPieces.push(obj);
            registerInteractive(obj, 'Chessboard · Play Next Move', stepChessMove);
          }
          break;
      }
    });

    scene.add(root);
    markGlbSettled();
  },
  undefined,
  (err) => {
    console.error('Failed to load room.glb:', err);
    loadingOverlay.querySelector('span').textContent = 'Error loading 3D room model';
  }
);

loadPropGlb('/models/monstera_plant.glb', (plantRoot) => {
  const monsteraGroup = new THREE.Group();
  monsteraGroup.name = 'MonsteraMidCenturyGroup';

  const plantScale = 0.70;
  plantRoot.scale.setScalar(plantScale);
  plantRoot.rotation.y = Math.PI * 0.75;
  monsteraGroup.add(plantRoot);
  monsteraGroup.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(monsteraGroup);
  const targetX = Math.min(1.64, 2.08 - box.max.x);
  monsteraGroup.position.set(targetX, -box.min.y, 0.24);

  enableGlbShadows(plantRoot);
  plantRoot.traverse((obj) => {
    if (obj.name === 'Leaves' || obj.name === 'root_HP_1') {
      monsteraSwayParts.push({
        obj,
        baseRotX: obj.rotation.x,
        baseRotZ: obj.rotation.z,
        phase: obj.name === 'Leaves' ? 0 : 0.45
      });
    }
    if (!obj.isMesh) return;

    if (obj.name.includes('Leaves') || obj.name.includes('root_HP')) {
      // Avoid dark card-on-card self-shadowing while preserving cast leaf shadows onto pot/floor
      obj.receiveShadow = false;
      const mat = obj.material;
      if (mat) {
        mat.aoMapIntensity = 0.20;
        mat.color.setRGB(1.45, 1.75, 1.35);
        mat.roughness = Math.max(mat.roughness ?? 0.5, 0.55);
        if (mat.map) {
          mat.emissive.setHex(0x4a8f40);
          mat.emissiveMap = mat.map;
          mat.emissiveIntensity = 0.52;
        }
        mat.needsUpdate = true;
      }
    }

    registerInteractive(obj, 'Monstera Plant · Gentle Breeze', swayMonstera);
  });
  scene.add(monsteraGroup);
});

loadPropGlb('/models/table_lamp.glb', (lampRoot) => {
  const lampGroup = new THREE.Group();
  lampGroup.name = 'TableLampGroup';
  lampGroup.add(lampRoot);
  lampGroup.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(lampGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  lampRoot.scale.setScalar(0.35 / rawSize.y);
  placeGroundedModel(lampGroup, -0.25, 0.56, -1.84);

  enableGlbShadows(lampRoot);
  lampRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.material && !lampMaterials.includes(obj.material)) {
      lampMaterials.push(obj.material);
    }
    registerInteractive(obj, 'Desk Lamp · Turn On / Off', toggleLamp);
  });

  applyLampState();
  scene.add(lampGroup);
});

loadPropGlb('/models/ps5.glb', (ps5Root) => {
  const ps5Group = new THREE.Group();
  ps5Group.name = 'PS5ConsoleGroup';
  ps5Root.rotation.y = -THREE.MathUtils.degToRad(32);
  ps5Group.add(ps5Root);
  placeGroundedModel(ps5Group, 1.78, 0.74, -1.76);

  enableGlbShadows(ps5Root);
  ps5Root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.material?.name?.includes('light_blue')) {
      ps5LedMeshes.push(obj);
    }
    registerInteractive(obj, 'PS5 Slim · Gaming & YouTube', () => {
      cyclePs5State();
      openGamingModal();
    });
  });

  applyPs5State();
  scene.add(ps5Group);
});

loadPropGlb('/models/ps5_dualsense.glb', (padRoot) => {
  const padGroup = new THREE.Group();
  padGroup.name = 'DualSenseGroup';
  padRoot.rotation.x = Math.PI / 2;
  padGroup.add(padRoot);
  padGroup.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(padGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  padRoot.scale.setScalar(0.17 / rawSize.x);
  padGroup.rotation.y = Math.PI - 0.38;
  placeGroundedModel(padGroup, 1.74, 0.74, -1.50);

  dualsenseGroup = padGroup;
  dualsenseBasePos = padGroup.position.clone();
  dualsenseBaseRotY = padGroup.rotation.y;

  enableGlbShadows(padRoot);
  padRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.material?.name === '1011') {
      ps5LedMeshes.push(obj);
    }
    registerInteractive(obj, 'DualSense · Gaming & YouTube', () => {
      triggerDualSense();
      openGamingModal();
    });
  });

  applyPs5State();
  scene.add(padGroup);
});

loadPropGlb('/models/custom_keyboard.glb', (kbRoot) => {
  const kbGroup = new THREE.Group();
  kbGroup.name = 'CustomKeyboardGroup';
  kbGroup.add(kbRoot);
  kbGroup.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(kbGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  kbRoot.scale.setScalar(0.35 / rawSize.x);
  placeGroundedModel(kbGroup, 0.84, 0.745, -1.52);

  keyboardGroup = kbGroup;
  keyboardBaseY = kbGroup.position.y;

  enableGlbShadows(kbRoot);
  kbRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.material && !kbMaterials.includes(obj.material)) {
      kbMaterials.push(obj.material);
    }
    registerInteractive(obj, 'Mechanical Keyboard · Keypress & RGB Mode', triggerKeyboard);
  });

  applyKeyboardRgb();
  scene.add(kbGroup);
});

loadPropGlb('/models/monitor.glb', (monRoot) => {
  const monitorGroup = new THREE.Group();
  monitorGroup.name = 'WorkstationMonitorGroup';

  // Rotate from +X front to +Z front, hide low-res raw UV plane & mount pixel-exact interactive display
  enableGlbShadows(monRoot);
  monRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.name.includes('layar') || obj.material?.name === 'layar') {
      obj.visible = false;
    } else {
      registerInteractive(obj, 'Workstation Monitor · Focus Fullscreen', () => focusMonitor());
    }
  });

  const screenGeo = createCanvasPlaneGeo(812, 416);
  const screenMat = new THREE.MeshBasicMaterial({ map: monitorsCtrl.tex });
  monitorScreenMesh = new THREE.Mesh(screenGeo, screenMat);
  monitorScreenMesh.name = 'WorkstationMonitorScreen';
  monitorScreenMesh.position.set(101.2, 281.53, -25.11);
  monitorScreenMesh.rotation.y = Math.PI / 2;
  monitorScreenMesh.castShadow = false;
  monitorScreenMesh.receiveShadow = false;
  monRoot.add(monitorScreenMesh);

  registerInteractive(monitorScreenMesh, 'Workstation Monitor · Windows OS Desktop', (hit) => {
    if (activeSection === 'monitor' && hit?.uv) {
      const res = monitorsCtrl.handleScreenClick(hit.uv);
      if (!res) return;
      sound.playClick();
      switch (res.type) {
        case 'app':
          monitorsCtrl.openApp(res.app);
          break;
        case 'proj':
          selectProject(res.index);
          break;
        case 'mode':
          monitorsCtrl.toggleMode();
          break;
        case 'close':
          monitorsCtrl.closeWindow();
          break;
        case 'maximize':
          monitorsCtrl.toggleMaximize();
          break;
        case 'start':
          monitorsCtrl.toggleStart();
          break;
        case 'music_toggle': {
          const on = sound.toggleBgm();
          syncAudioUI();
          showToast(on ? 'Lo-Fi Music: Playing' : 'Lo-Fi Music: Paused');
          break;
        }
        case 'copy_email':
          navigator.clipboard?.writeText?.('aryankawale163@gmail.com').catch(() => {});
          showToast('Copied Email: aryankawale163@gmail.com');
          break;
        case 'empty_bin':
          monitorsCtrl.emptyBin();
          showToast('Recycle Bin emptied!');
          break;
        case 'desk':
          switchSection('projects');
          break;
      }
      return;
    }
    sound.playClick();
    focusMonitor();
  });

  monRoot.rotation.y = -Math.PI / 2;
  monitorGroup.add(monRoot);
  monitorGroup.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(monitorGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  monRoot.scale.setScalar(0.78 / rawSize.x);
  placeGroundedModel(monitorGroup, 0.88, 0.74, -1.84);
  scene.add(monitorGroup);
});

loadPropGlb('/models/laptop.glb', (lapRoot) => {
  const laptopGroup = new THREE.Group();
  laptopGroup.name = 'DevLaptopGroup';

  enableGlbShadows(lapRoot);
  lapRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.material?.name === 'display') {
      obj.visible = false;
    } else {
      registerInteractive(obj, 'Laptop · Open GitHub Profile', openGithubModal);
    }
  });

  const screenGeo = createCanvasPlaneGeo(0.790, 0.448);
  const screenMat = new THREE.MeshBasicMaterial({ map: laptopCodeTex });
  const lapScreenMesh = new THREE.Mesh(screenGeo, screenMat);
  lapScreenMesh.name = 'LaptopCodeScreen';
  lapScreenMesh.position.set(0.50085, 0.33225, 0.8435);
  lapScreenMesh.rotation.set(Math.atan2(0.1166, 0.4351), Math.PI, 0, 'XYZ');
  lapScreenMesh.castShadow = false;
  lapScreenMesh.receiveShadow = false;
  lapRoot.add(lapScreenMesh);
  registerInteractive(lapScreenMesh, 'Laptop · Open GitHub Profile', openGithubModal);

  laptopGroup.add(lapRoot);
  laptopGroup.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(laptopGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  lapRoot.scale.setScalar(0.33 / rawSize.x);
  laptopGroup.rotation.y = Math.PI - 0.62;
  placeGroundedModel(laptopGroup, 1.80, 0.63, -1.03);
  scene.add(laptopGroup);
});

loadPropGlb('/models/office_chair.glb', (chairGlbRoot) => {
  const chairGroup = new THREE.Group();
  chairGroup.name = 'OfficeChairGroup';
  chairGroup.add(chairGlbRoot);
  chairGroup.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(chairGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  chairGlbRoot.scale.setScalar(1.00 / rawSize.y);
  chairGroup.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(chairGroup);
  chairGroup.position.set(1.04, -box.min.y, -1.02);
  chairGroup.rotation.y = Math.PI - 0.36;

  enableGlbShadows(chairGlbRoot);
  chairGlbRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    registerInteractive(obj, 'Spin Chair', spinChair);
  });

  chairRoot = chairGroup;
  chairHomePos = chairGroup.position.clone();
  chairTargetPos.copy(chairHomePos);
  chairTargetYaw = chairGroup.rotation.y;
  scene.add(chairGroup);
});

loadPropGlb('/models/radio.glb', (radioRoot) => {
  const rGroup = new THREE.Group();
  rGroup.name = 'VintageRadioGroup';
  // Raw front (+X) -> rotate -90° around Y to face +Z toward desk front, then angle slightly left toward viewer
  radioRoot.rotation.y = -Math.PI / 2;
  rGroup.add(radioRoot);
  rGroup.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(rGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  radioRoot.scale.setScalar(0.27 / rawSize.x);
  rGroup.rotation.y = -0.36;
  const radioBox = placeGroundedModel(rGroup, 0.28, 0.74, -1.82);
  radioZGroup.position.set(
    (radioBox.min.x + radioBox.max.x) * 0.5,
    radioBox.max.y + 0.015,
    (radioBox.min.z + radioBox.max.z) * 0.5
  );

  enableGlbShadows(radioRoot);
  radioRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.material && !radioMaterials.includes(obj.material)) {
      radioMaterials.push(obj.material);
    }
    registerInteractive(obj, 'Vintage Radio · Toggle Default BGM', toggleRadioMusic);
  });

  radioGroup = rGroup;
  syncAudioUI();
  scene.add(rGroup);
});

loadPropGlb('/models/coffee_cup.glb', (cupRoot) => {
  const coffeeGroup = new THREE.Group();
  coffeeGroup.name = 'CoffeeCupGroup';
  cupRoot.rotation.y = -0.45;
  coffeeGroup.add(cupRoot);
  coffeeGroup.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(coffeeGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  cupRoot.scale.setScalar(0.105 / rawSize.y);
  const cupBox = placeGroundedModel(coffeeGroup, 0.31, 0.74, -1.44);

  steamGroup.position.set(
    (cupBox.min.x + cupBox.max.x) * 0.5,
    cupBox.max.y + 0.008,
    (cupBox.min.z + cupBox.max.z) * 0.5
  );

  cupRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    const oldMat = obj.material;
    if (oldMat && oldMat.isMeshBasicMaterial) {
      obj.material = new THREE.MeshStandardMaterial({
        map: oldMat.map || null,
        color: new THREE.Color(0.95, 0.95, 0.95),
        roughness: 0.30,
        metalness: 0.04,
        side: oldMat.side
      });
    }
    registerInteractive(obj, 'Hot Coffee · Refill Steam', () => {
      steamBoost = 2.2;
      sound.playClick();
      showToast('Coffee warmed up!');
    });
  });
  enableGlbShadows(cupRoot);
  scene.add(coffeeGroup);
});

loadPropGlb('/models/rhyzome_plant.glb', (shelfPlantRoot) => {
  const spGroup = new THREE.Group();
  spGroup.name = 'ShelfPlantGroup';
  spGroup.add(shelfPlantRoot);
  spGroup.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(spGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  shelfPlantRoot.scale.setScalar(0.36 / rawSize.y);
  spGroup.updateMatrixWorld(true);

  // Ground using full model bottom, but center X/Z on the concrete pot so overhanging leaves don't push the pot into the wall
  const fullBox = new THREE.Box3().setFromObject(spGroup);
  let potObj = null;
  shelfPlantRoot.traverse((obj) => {
    if (obj.isMesh && obj.name.includes('pot')) potObj = obj;
  });
  const potBox = potObj ? new THREE.Box3().setFromObject(potObj) : fullBox;
  const potCx = (potBox.min.x + potBox.max.x) * 0.5;
  const potCz = (potBox.min.z + potBox.max.z) * 0.5;
  spGroup.position.set(0.22 - potCx, 2.001 - fullBox.min.y, -1.87 - potCz);

  enableGlbShadows(shelfPlantRoot);
  shelfPlantRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.name.includes('plant')) {
      obj.receiveShadow = false;
      const mat = obj.material;
      if (mat) {
        mat.aoMapIntensity = 0.20;
        mat.color.setRGB(1.18, 1.28, 1.12);
        mat.roughness = Math.max(mat.roughness ?? 0.45, 0.52);
        if (mat.map) {
          mat.emissive.setHex(0x3a6f30);
          mat.emissiveMap = mat.map;
          mat.emissiveIntensity = 0.26;
        }
        mat.needsUpdate = true;
      }
      shelfPlantMesh = obj;
      shelfPlantBaseRotX = obj.rotation.x;
      shelfPlantBaseRotZ = obj.rotation.z;
    }
    registerInteractive(obj, 'Bookshelf Plant · Gentle Breeze', swayShelfPlant);
  });

  scene.add(spGroup);
});

function registerInteractive(mesh, label, action) {
  mesh.userData.onClick = action;
  interactiveMeshes.push(mesh);
  hoverLabels.set(mesh, label);
}

// ---------------------------------------------------------------------------
// Interactive Room Behaviors
// ---------------------------------------------------------------------------
let currentProjIdx = 0;
function selectProject(idx) {
  currentProjIdx = idx;
  monitorsCtrl.renderProject(idx);
  projTabBtns.forEach((btn, i) => btn.classList.toggle('active', i === idx));
}

function syncAudioUI() {
  const bgmOn = sound.isBgmActive();
  const sfxOn = sound.isSfxEnabled();

  bgmLabelEl.textContent = bgmOn ? 'BGM: ON' : 'BGM: OFF';
  bgmToggleBtn.classList.toggle('active', bgmOn);
  sfxLabelEl.textContent = sfxOn ? 'SFX: ON' : 'SFX: OFF';
  sfxToggleBtn.classList.toggle('active', sfxOn);
  arcadeSfxBtn.textContent = sfxOn ? 'SFX: ON' : 'SFX: OFF';

  radioMaterials.forEach((mat) => {
    if ('emissiveIntensity' in mat) {
      mat.emissiveIntensity = bgmOn ? 1.9 : 0.06;
    }
  });
  if (monitorsCtrl.getActiveApp() === 'music') {
    monitorsCtrl.render();
  }
}

// Start default room BGM on first trusted gesture
function unlockFirstAudio(e) {
  if (e?.target?.closest?.('#audio-dock')) return;
  if (sound.isBgmActive() && sound.isContextRunning()) return;
  if (sound.startBgm(false)) {
    syncAudioUI();
  }
}
window.addEventListener('pointerup', unlockFirstAudio, { passive: true });
window.addEventListener('click', unlockFirstAudio, { passive: true });
window.addEventListener('keydown', unlockFirstAudio, { passive: true });
window.__roomAudioDebug = () => sound.getAudioDiagnostics();

bgmToggleBtn.addEventListener('click', () => {
  bgmToggleBtn.blur();
  const on = sound.toggleBgm();
  syncAudioUI();
  sound.playClick();
  showToast(on ? 'Background Music: ON' : 'Background Music: OFF');
});

sfxToggleBtn.addEventListener('click', () => {
  sfxToggleBtn.blur();
  const next = !sound.isSfxEnabled();
  sound.setSfxEnabled(next);
  syncAudioUI();
  if (next) sound.playClick();
  showToast(next ? 'Sound SFX: ON' : 'Sound SFX: OFF');
});

function togglePcRgb() {
  rgbIdx = (rgbIdx + 1) % rgbColors.length;
  const theme = rgbColors[rgbIdx];
  pcGlowLight.color.setHex(theme.hex);
  rgbStripMeshes.forEach((m) => {
    if (m.material && m.material.emissive) {
      m.material.color.setHex(theme.hex);
      m.material.emissive.setHex(theme.hex);
    }
  });
  sound.playPowerChime();
  showToast(`PC RGB: ${theme.name}`);
}

const ps5States = [
  { hex: 0x266dff, emissive: 3.2, light: 0.75, label: 'PS5: Active (Blue)' },
  { hex: 0xeef6ff, emissive: 3.4, light: 0.90, label: 'PS5: Running Game (White)' },
  { hex: 0xf59e0b, emissive: 2.8, light: 0.60, label: 'PS5: Rest Mode (Amber)' },
  { hex: 0x0b1020, emissive: 0.0, light: 0.0, label: 'PS5: Standby (OFF)' }
];
let ps5Idx = 0;
function applyPs5State() {
  const st = ps5States[ps5Idx];
  ps5GlowLight.color.setHex(st.hex);
  ps5GlowLight.intensity = st.light;
  ps5LedMeshes.forEach((m) => {
    if (!m.material) return;
    if (m.material.name !== '1011') m.material.color.setHex(st.hex);
    if (m.material.emissive) {
      m.material.emissive.setHex(st.hex);
      m.material.emissiveIntensity = st.emissive;
    }
  });
}

function cyclePs5State(customToast) {
  ps5Idx = (ps5Idx + 1) % ps5States.length;
  applyPs5State();
  sound.playPowerChime();
  showToast(typeof customToast === 'string' ? customToast : ps5States[ps5Idx].label);
}

function triggerDualSense() {
  dualsenseRumbleTimer = 0.45;
  cyclePs5State();
  showToast(`DualSense Sync · ${ps5States[ps5Idx].label}`);
}

const kbRgbModes = [
  { name: 'Prism RGB', tint: 0xffffff, intensity: 2.4 },
  { name: 'Cyber Cyan', tint: 0x38bdf8, intensity: 2.6 },
  { name: 'Sakura Pink', tint: 0xf472b6, intensity: 2.6 },
  { name: 'Stealth OFF', tint: 0x000000, intensity: 0.0 }
];
let kbRgbIdx = 0;
function applyKeyboardRgb() {
  const mode = kbRgbModes[kbRgbIdx];
  kbMaterials.forEach((mat) => {
    if (mat.emissive) mat.emissive.setHex(mode.tint);
    mat.emissiveIntensity = mode.intensity;
  });
}

function triggerKeyboard() {
  kbPressTimer = 0.24;
  kbRgbIdx = (kbRgbIdx + 1) % kbRgbModes.length;
  applyKeyboardRgb();
  sound.playMarkerTick();
  setTimeout(() => {
    if (sound.isSfxEnabled()) sound.playClick();
  }, 55);
  showToast(`Keyboard · ${kbRgbModes[kbRgbIdx].name}`);
}

const timeModes = ['sunset', 'night', 'day'];
let timeIdx = 0;

function applyAtmosphere(mode) {
  document.body.setAttribute('data-theme', mode);
  themeLabelEl.textContent = mode === 'night' ? 'Night' : mode === 'day' ? 'Day' : 'Sunset';
  skyCtrl.render(mode);
  clockCtrl.tick(mode);

  if (mode === 'sunset') {
    keyLight.color.setHex(0xffc994);
    keyLight.intensity = 1.65;
    windowSun.color.setHex(0xffa75e);
    windowSun.intensity = 11.5;
    hemiLight.intensity = 0.78;
    pcGlowLight.intensity = 4.2;
    deskBackGlow.intensity = 1.65;
    shelfLedLight.intensity = 1.45;
    monitorBarLight.intensity = 0.95;
    plantBounceLight.color.setHex(0xffdfb8);
    plantBounceLight.intensity = 1.10;
  } else if (mode === 'night') {
    keyLight.color.setHex(0x6c86d6);
    keyLight.intensity = 0.48;
    windowSun.color.setHex(0x637be8);
    windowSun.intensity = 2.8;
    hemiLight.intensity = 0.40;
    pcGlowLight.intensity = 6.2;
    deskBackGlow.intensity = 2.25;
    shelfLedLight.intensity = 1.85;
    monitorBarLight.intensity = 1.25;
    plantBounceLight.color.setHex(0x88b89a);
    plantBounceLight.intensity = 0.42;
  } else {
    keyLight.color.setHex(0xfff5e6);
    keyLight.intensity = 2.05;
    windowSun.color.setHex(0xfff1da);
    windowSun.intensity = 9.0;
    hemiLight.intensity = 0.95;
    pcGlowLight.intensity = 2.8;
    deskBackGlow.intensity = 0.95;
    shelfLedLight.intensity = 0.85;
    monitorBarLight.intensity = 0.65;
    plantBounceLight.color.setHex(0xeef6e6);
    plantBounceLight.intensity = 1.35;
  }
  applyLampState();
}

function cycleTimeOfDay() {
  timeIdx = (timeIdx + 1) % timeModes.length;
  const mode = timeModes[timeIdx];
  applyAtmosphere(mode);
  sound.playChime(mode);
  showToast(`Atmosphere: ${mode === 'night' ? 'Cozy Night' : mode === 'day' ? 'Bright Day' : 'Golden Sunset'}`);
}

// Context-Aware Interactive Modal (GitHub, Education, Gaming, Contact, Resume)
function closeInfoModal() {
  infoModal.classList.add('hidden');
}

function openInfoModal({ badge, title, subtitle, items = [], actions = [] }) {
  aboutPanel.classList.add('hidden');
  infoModalBadge.textContent = badge;
  infoModalTitle.textContent = title;
  infoModalSubtitle.textContent = subtitle;
  infoModalItems.innerHTML = '';
  infoModalActions.innerHTML = '';

  items.forEach(([heading, detail]) => {
    const card = document.createElement('div');
    card.className = 'modal-item-card';
    const h = document.createElement('strong');
    h.textContent = heading;
    const s = document.createElement('span');
    s.textContent = detail;
    card.append(h, s);
    infoModalItems.appendChild(card);
  });

  actions.forEach((act) => {
    if (act.href) {
      const a = document.createElement('a');
      a.className = `badge-btn ${act.accent ? 'accent-link' : ''}`;
      a.href = act.href;
      a.textContent = act.label;
      if (act.download) a.download = act.download;
      else {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      infoModalActions.appendChild(a);
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `badge-btn ${act.accent ? 'accent-link' : ''}`;
      btn.textContent = act.label;
      btn.addEventListener('click', act.onClick);
      infoModalActions.appendChild(btn);
    }
  });

  infoModal.classList.remove('hidden');
  sound.playClick();
}

function openGithubModal() {
  openInfoModal({
    badge: 'GITHUB',
    title: 'Aryan Kawale (@ARYANKAWALE)',
    subtitle: 'Open-source MERN full-stack builds, Python DSA problem-solving, and interactive 3D experiments.',
    items: [
      ['DevDash', 'Unified GitHub & LeetCode 52-week dashboard with Gemini insights'],
      ['AiChatApp', 'MERN AI chat platform with ImageKit & Razorpay billing'],
      ['QuickLog', 'Fitness, nutrition, macro & hydration full-stack tracker']
    ],
    actions: [
      { label: 'Visit GitHub ↗', href: 'https://github.com/ARYANKAWALE', accent: true },
      {
        label: 'Copy Handle',
        onClick: () => {
          navigator.clipboard?.writeText('https://github.com/ARYANKAWALE').catch(() => {});
          showToast('Copied github.com/ARYANKAWALE');
        }
      }
    ]
  });
}

function openEducationModal() {
  openInfoModal({
    badge: 'EDUCATION',
    title: 'BCCA · G. H. Raisoni College',
    subtitle: 'Bachelor of Computer Applications (2024 – 2027) · Nagpur, India · CGPA: 8.27 / 10',
    items: [
      ['Core Curriculum', 'Data Structures & Algorithms (Python), DBMS, SQL, Web Technologies'],
      ['Building in Public', 'Shipping production MERN apps & Blender + Three.js experiences']
    ],
    actions: [
      { label: 'Open Resume PDF ↓', href: '/Aryan_Kawale_Resume.pdf', download: 'Aryan_Kawale_Resume.pdf', accent: true },
      { label: 'View Projects →', onClick: () => { closeInfoModal(); switchSection('projects'); } }
    ]
  });
}

function openGamingModal() {
  openInfoModal({
    badge: 'GAMING & YOUTUBE',
    title: 'PS5 Slim · Gaming & Content',
    subtitle: 'Unwinding with cinematic story-driven PlayStation titles, competitive tactical play, and creator videos.',
    items: [
      ['PlayStation 5 Slim', 'Favorite Genres: Action RPGs, Co-op Tactical Shooters & Isometric Indies'],
      ['YouTube Channel', 'DevLogs, MERN build breakdowns, & cozy gaming clips']
    ],
    actions: [
      { label: 'Visit YouTube Channel ↗', href: 'https://www.youtube.com/@aryankawale', accent: true },
      { label: 'Play Room Arcade', onClick: () => { closeInfoModal(); switchSection('arcade'); } }
    ]
  });
}

function openContactModal() {
  openInfoModal({
    badge: 'CONTACT ME',
    title: 'Get in Touch with Aryan',
    subtitle: 'Available for full-stack MERN internships, freelance web apps, and creative 3D developer collaborations.',
    items: [
      ['Email', 'aryankawale163@gmail.com'],
      ['Phone / WhatsApp', '+91 9309289570 · Nagpur, India']
    ],
    actions: [
      { label: 'Email Aryan ↗', href: 'mailto:aryankawale163@gmail.com', accent: true },
      {
        label: 'Copy Email',
        onClick: () => {
          navigator.clipboard?.writeText('aryankawale163@gmail.com').catch(() => {});
          showToast('Copied aryankawale163@gmail.com');
        }
      },
      { label: 'LinkedIn ↗', href: 'https://linkedin.com/in/aryan-kawale-19la919266/' }
    ]
  });
}

function openResumeModal() {
  openInfoModal({
    badge: 'RESUME.PDF',
    title: 'Aryan Kawale — Curriculum Vitae',
    subtitle: 'MERN Full-Stack & Python DSA Developer · BCCA (8.27 CGPA) · DevDash, AiChatApp & QuickLog.',
    items: [
      ['Direct PDF Download', 'Download the full formatted resume PDF (Aryan_Kawale_Resume.pdf)'],
      ['Interactive View', 'Also readable inside the Windows Resume.pdf desktop window']
    ],
    actions: [
      { label: 'Download Resume PDF ↓', href: '/Aryan_Kawale_Resume.pdf', download: 'Aryan_Kawale_Resume.pdf', accent: true },
      { label: 'Preview in Monitor', onClick: () => { closeInfoModal(); monitorsCtrl.openApp('resume'); focusMonitor(); } }
    ]
  });
}

infoModalCloseBtn.addEventListener('click', closeInfoModal);
themeToggleBtn.addEventListener('click', () => {
  themeToggleBtn.blur();
  cycleTimeOfDay();
});

let hotspotsEnabled = false;
let hoveredAnchorPos = null;
const hotspotSpecs = [
  { match: 'Monitor', pos: new THREE.Vector3(0.88, 1.16, -1.78), label: 'Monitor · Open Projects', action: () => focusMonitor() },
  { match: 'Laptop', pos: new THREE.Vector3(1.80, 0.84, -1.03), label: 'Laptop · GitHub (@ARYANKAWALE)', action: openGithubModal },
  { match: 'Whiteboard', pos: new THREE.Vector3(-1.36, 1.40, -1.96), label: 'Whiteboard · Skills & Tech Stack', action: () => switchSection('whiteboard') },
  { match: 'Books', pos: new THREE.Vector3(0.75, 2.12, -1.86), label: 'Books · Education (BCCA)', action: openEducationModal },
  { match: 'PS5', pos: new THREE.Vector3(1.78, 0.94, -1.74), label: 'PS5 Slim · Gaming & YouTube', action: openGamingModal },
  { match: 'Arcade', pos: new THREE.Vector3(1.66, 1.24, 1.24), label: 'Arcade · Play Snake Quest', action: () => switchSection('arcade') },
  { match: 'Smartphone', pos: new THREE.Vector3(1.38, 0.83, -1.48), label: 'Smartphone · Contact Me', action: openContactModal },
  { match: 'Resume', pos: new THREE.Vector3(1.76, 0.65, -0.56), label: 'Resume · Download PDF', action: openResumeModal },
  { match: 'Desk Lamp', pos: new THREE.Vector3(-0.25, 0.80, -1.84), label: 'Desk Lamp · Turn On / Off', action: toggleLamp }
];

const hotspotDots = hotspotSpecs.map((spec) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'hotspot-dot';
  dot.style.display = 'none';
  dot.setAttribute('aria-label', spec.label);
  dot.addEventListener('mouseenter', (e) => {
    hoverPill.textContent = spec.label;
    hoverPill.style.left = `${e.clientX}px`;
    hoverPill.style.top = `${e.clientY}px`;
    hoverPill.classList.remove('hidden');
  });
  dot.addEventListener('mouseleave', () => hoverPill.classList.add('hidden'));
  dot.addEventListener('click', (e) => {
    e.stopPropagation();
    hoverPill.classList.add('hidden');
    spec.action();
  });
  hotspotLayer.appendChild(dot);
  return { dot, pos: spec.pos };
});

const hoverHotspotDot = document.createElement('span');
hoverHotspotDot.id = 'hover-hotspot-dot';
hoverHotspotDot.className = 'hotspot-dot hover-only';
hoverHotspotDot.style.display = 'none';
hotspotLayer.appendChild(hoverHotspotDot);

hotspotsToggleBtn.addEventListener('click', () => {
  hotspotsToggleBtn.blur();
  hotspotsEnabled = !hotspotsEnabled;
  hotspotsToggleBtn.classList.toggle('active', hotspotsEnabled);
  sound.playClick();
  showToast(hotspotsEnabled ? 'All Hotspots: Visible' : 'Hotspots: Hover Only');
});

const tmpProjVec = new THREE.Vector3();
function projectToLayer(pos, el, w, h) {
  tmpProjVec.copy(pos).project(camera);
  if (tmpProjVec.z > 1) {
    el.style.display = 'none';
    return;
  }
  el.style.display = 'block';
  el.style.left = `${(tmpProjVec.x * 0.5 + 0.5) * w}px`;
  el.style.top = `${(-tmpProjVec.y * 0.5 + 0.5) * h}px`;
}

function updateHotspotsProjection() {
  const modalHidden = infoModal.classList.contains('hidden');
  const layerVisible = activeSection !== 'monitor' && !isTransitioning && modalHidden;
  hotspotLayer.classList.toggle('hidden', !layerVisible);
  if (!layerVisible) return;

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const showAll = hotspotsEnabled && activeSection === 'overview';

  hotspotDots.forEach(({ dot, pos }) => {
    if (!showAll) {
      dot.style.display = 'none';
      return;
    }
    projectToLayer(pos, dot, w, h);
  });

  if (!showAll && hoveredAnchorPos) {
    projectToLayer(hoveredAnchorPos, hoverHotspotDot, w, h);
  } else {
    hoverHotspotDot.style.display = 'none';
  }
}

applyAtmosphere('sunset');

function toggleHeadphonesAudio() {
  const on = sound.toggleBgm();
  syncAudioUI();
  sound.playClick();
  showToast(on ? 'Headphones: Room BGM ON' : 'Headphones: Music OFF');
}

function toggleRadioMusic() {
  radioBounceTimer = 0.26;
  const on = sound.toggleBgm();
  syncAudioUI();
  sound.playClick();
  showToast(on ? 'Radio: Room BGM ON' : 'Radio: Music OFF');
}

function triggerClapper() {
  clapTimer = 0.35;
  sound.playClap();
  showToast('Scene 04 · Take 01 — Action!');
}

function applyLampState() {
  const mode = timeModes[timeIdx];
  const spotInt = mode === 'night' ? 3.8 : mode === 'sunset' ? 2.8 : 2.2;
  const fillInt = mode === 'night' ? 1.45 : mode === 'sunset' ? 1.1 : 0.85;
  const emisInt = mode === 'night' ? 2.2 : 1.5;
  lampLight.intensity = lampOn ? spotInt : 0;
  lampFill.intensity = lampOn ? fillInt : 0;
  lampMaterials.forEach((mat) => {
    mat.emissiveIntensity = lampOn ? emisInt : 0;
  });
}

function toggleLamp() {
  lampOn = !lampOn;
  applyLampState();
  sound.playClick();
  showToast(lampOn ? 'Desk Lamp: ON' : 'Desk Lamp: OFF');
}

function swayMonstera() {
  monsteraSwayTimer = 1.4;
  sound.playBook();
  showToast('Monstera Deliciosa · Fresh Window Breeze');
}

function swayShelfPlant() {
  shelfPlantSwayTimer = 1.3;
  sound.playBook();
  showToast('Bookshelf Plant · Gentle Leaf Breeze');
}

function toggleShelfBook(idx) {
  const parts = shelfBookPairs.get(idx);
  if (!parts || parts.length === 0) return;
  const pulled = !parts[0].userData.pulled;
  parts.forEach((p) => {
    p.userData.pulled = pulled;
    p.userData.targetZ = p.userData.baseZ + (pulled ? 0.08 : 0.0);
  });
  sound.playBook();
  showToast(pulled ? `Pulled Book / Case #${Number(idx) + 1}` : `Shelved Book / Case #${Number(idx) + 1}`);
}

function stepChessMove() {
  chessMoveStep = (chessMoveStep + 1) % 4;
  sound.playChessMove();
  const labels = ['Chess: Starting Position', 'Chess: 1. e4', 'Chess: 1... e5', 'Chess: 2. Nf3'];
  showToast(labels[chessMoveStep]);
}

function spinChair() {
  if (chairRoot && chairTargetYaw !== null) {
    chairTargetYaw += Math.PI * 0.4;
    sound.playSwivel();
  }
}

function getPlaneWorldFrame(mesh) {
  mesh.updateWorldMatrix(true, false);
  const posAttr = mesh.geometry.attributes.position;
  const normAttr = mesh.geometry.attributes.normal;
  const normal = new THREE.Vector3()
    .fromBufferAttribute(normAttr, 0)
    .transformDirection(mesh.matrixWorld)
    .normalize();
  if (normal.z < 0) normal.negate();

  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(worldUp, normal).normalize();
  const up = new THREE.Vector3().crossVectors(normal, right).normalize();

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const center = new THREE.Vector3();
  const p = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i++) {
    p.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
    center.add(p);
    const px = p.dot(right);
    const py = p.dot(up);
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  center.divideScalar(posAttr.count);
  return {
    center,
    normal,
    screenW: maxX - minX,
    screenH: maxY - minY
  };
}

function updateMonitorPanelUI() {
  const inProjectZone = activeSection === 'projects' || activeSection === 'monitor';
  projectsPanel.classList.toggle('hidden', !inProjectZone);
  focusMonScreenBtn.classList.toggle('active', activeSection === 'monitor');
  focusMonDeskBtn.classList.toggle('active', activeSection === 'projects');
}

function updateChairSlide() {
  if (!chairHomePos) return;
  if (activeSection === 'monitor') {
    chairTargetPos.set(chairHomePos.x - 0.35, chairHomePos.y, chairHomePos.z + 0.65);
  } else {
    chairTargetPos.copy(chairHomePos);
  }
}

function applyOrbitConstraints(section, unrestricted = false) {
  if (unrestricted) {
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = 0.05;
    controls.maxPolarAngle = Math.PI * 0.6;
    controls.minDistance = 0.1;
    controls.maxDistance = 20.0;
    return;
  }
  if (section === 'whiteboard' || section === 'monitor' || section === 'projects') {
    controls.minAzimuthAngle = -0.42;
    controls.maxAzimuthAngle = 0.14;
    controls.minDistance = section === 'monitor' ? 0.25 : 0.45;
    controls.maxDistance = 3.0;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = Math.PI * 0.52;
  } else if (section === 'arcade') {
    controls.minAzimuthAngle = -1.52;
    controls.maxAzimuthAngle = -1.10;
    controls.minDistance = 0.8;
    controls.maxDistance = 3.4;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = Math.PI * 0.50;
  } else {
    // Overview & About Me: keep strictly in front interior cone so neither wall back/edge is ever exposed
    controls.minAzimuthAngle = -1.18;
    controls.maxAzimuthAngle = -0.16;
    controls.minDistance = 2.5;
    controls.maxDistance = 15.0;
    controls.minPolarAngle = 0.30;
    controls.maxPolarAngle = Math.PI * 0.42;
  }
}

function focusMonitor() {
  if (!monitorScreenMesh) {
    switchSection('projects');
    return;
  }

  const { center, normal, screenW, screenH } = getPlaneWorldFrame(monitorScreenMesh);

  const fovRad = THREE.MathUtils.degToRad(camera.fov);
  const tanHalf = Math.tan(fovRad * 0.5);
  const fillRatio = 0.985;
  const distH = (screenH * 0.5) / (tanHalf * fillRatio);
  const distW = (screenW * 0.5) / (tanHalf * camera.aspect * fillRatio);
  const dist = Math.max(distH, distW);

  activeSection = 'monitor';
  closeInfoModal();
  targetLookAt.copy(center);
  targetCamPos.copy(center).addScaledVector(normal, dist);
  isTransitioning = true;
  hoverPill.classList.add('hidden');
  applyOrbitConstraints(activeSection, true);
  sound.playWhoosh();

  navButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.target === 'projects'));
  resetViewBtn.classList.remove('hidden');
  wbPanel.classList.add('hidden');
  arcadePanel.classList.add('hidden');
  aboutPanel.classList.add('hidden');
  updateMonitorPanelUI();
  updateChairSlide();
}

function switchSection(section) {
  if (activeSection === section && section !== 'overview') {
    section = 'overview';
  }
  activeSection = section;
  closeInfoModal();
  const preset = VIEW_PRESETS[section] || VIEW_PRESETS.overview;
  targetCamPos.copy(preset.pos);
  targetLookAt.copy(preset.target);
  isTransitioning = true;
  hoverPill.classList.add('hidden');
  applyOrbitConstraints(section, true);
  sound.playWhoosh();

  navButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.target === section));
  resetViewBtn.classList.toggle('hidden', section === 'overview');
  wbPanel.classList.toggle('hidden', section !== 'whiteboard');
  arcadePanel.classList.toggle('hidden', section !== 'arcade');
  aboutPanel.classList.toggle('hidden', section !== 'about');
  updateMonitorPanelUI();
  updateChairSlide();
}

// ---------------------------------------------------------------------------
// DOM Button Listeners
// ---------------------------------------------------------------------------
navButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.blur();
    sound.playClick();
    switchSection(btn.dataset.target);
  });
});
resetViewBtn.addEventListener('click', () => {
  resetViewBtn.blur();
  sound.playClick();
  switchSection('overview');
});
aboutCloseBtn.addEventListener('click', () => switchSection('overview'));

// Whiteboard controls
let activeMarkerColor = '#1b263b';
wbColorBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeMarkerColor = btn.dataset.color;
    wbColorBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});
wbUndoBtn.addEventListener('click', () => whiteboardCtrl.undo());
wbResetSketchBtn.addEventListener('click', () => whiteboardCtrl.drawDefaultSketch());
wbClearBtn.addEventListener('click', () => whiteboardCtrl.clearBoard());
wbSaveBtn.addEventListener('click', () => {
  whiteboardCtrl.savePng();
  showToast('Saved whiteboard-sketch.png');
});

// Project tabs & monitor zoom triggers
projTabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.blur();
    sound.playClick();
    selectProject(Number(btn.dataset.proj));
  });
});
focusMonScreenBtn.addEventListener('click', () => {
  focusMonScreenBtn.blur();
  sound.playClick();
  focusMonitor();
});
focusMonDeskBtn.addEventListener('click', () => {
  focusMonDeskBtn.blur();
  sound.playClick();
  switchSection('projects');
});

// Arcade controls
arcadeStartBtn.addEventListener('click', () => {
  arcadeStartBtn.blur();
  arcadeCtrl.startGame();
  sound.playArcadeStart();
});
arcadeSfxBtn.addEventListener('click', () => {
  arcadeSfxBtn.blur();
  const next = !sound.isSfxEnabled();
  sound.setSfxEnabled(next);
  syncAudioUI();
  if (next) sound.playClick();
});
dpadBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.blur();
    if (activeSection !== 'arcade') switchSection('arcade');
    const dir = btn.dataset.dir;
    arcadeStickTimer = 0.22;
    if (dir === 'up') {
      arcadeStickDir = { x: 0.015, z: 0 };
      arcadeCtrl.setDirection(0, -1);
    } else if (dir === 'down') {
      arcadeStickDir = { x: -0.015, z: 0 };
      arcadeCtrl.setDirection(0, 1);
    } else if (dir === 'left') {
      arcadeStickDir = { x: 0, z: -0.015 };
      arcadeCtrl.setDirection(-1, 0);
    } else if (dir === 'right') {
      arcadeStickDir = { x: 0, z: 0.015 };
      arcadeCtrl.setDirection(1, 0);
    }
  });
});

// About Me social & contact form
copyLinkedinBtn.addEventListener('click', () => {
  navigator.clipboard?.writeText('https://linkedin.com/in/aryan-kawale-19la919266/').catch(() => {});
  showToast('Copied Aryan LinkedIn URL!');
});
copyGithubBtn.addEventListener('click', () => {
  navigator.clipboard?.writeText('https://github.com/ARYANKAWALE').catch(() => {});
  showToast('Copied github.com/ARYANKAWALE!');
});
copyEmailBtn.addEventListener('click', () => {
  navigator.clipboard?.writeText('aryankawale163@gmail.com').catch(() => {});
  showToast('Copied aryankawale163@gmail.com!');
});
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = contactMsgInput.value.trim();
  if (!val) return;
  contactMsgInput.value = '';
  sound.playClick();
  showToast('Note noted for Aryan Kawale!');
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (document.activeElement === contactMsgInput) return;

  if (e.key === 'Escape') {
    if (!infoModal.classList.contains('hidden')) {
      closeInfoModal();
      return;
    }
    if (activeSection !== 'overview') {
      switchSection('overview');
      return;
    }
  }
  if (activeSection === 'arcade') {
    if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault();
      arcadeCtrl.startGame();
      sound.playArcadeStart();
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      arcadeStickTimer = 0.22;
      arcadeStickDir = { x: 0.015, z: 0 };
      arcadeCtrl.setDirection(0, -1);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      arcadeStickTimer = 0.22;
      arcadeStickDir = { x: -0.015, z: 0 };
      arcadeCtrl.setDirection(0, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      arcadeStickTimer = 0.22;
      arcadeStickDir = { x: 0, z: -0.015 };
      arcadeCtrl.setDirection(-1, 0);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      arcadeStickTimer = 0.22;
      arcadeStickDir = { x: 0, z: 0.015 };
      arcadeCtrl.setDirection(1, 0);
    }
  }
});

// ---------------------------------------------------------------------------
// Pointer Raycasting
// ---------------------------------------------------------------------------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let isDrawingWB = false;
let pointerDownPos = { x: 0, y: 0 };

function updatePointer(e) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

canvas.addEventListener('pointerdown', (e) => {
  if (isTransitioning) {
    isTransitioning = false;
    applyOrbitConstraints(activeSection, false);
  }
  pointerDownPos = { x: e.clientX, y: e.clientY };
  updatePointer(e);

  if (activeSection === 'whiteboard' && whiteboardMesh) {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(whiteboardMesh, false);
    if (hits.length > 0 && hits[0].uv) {
      isDrawingWB = true;
      controls.enabled = false;
      sound.playMarkerTick();
      whiteboardCtrl.drawStroke(hits[0].uv, activeMarkerColor, true);
    }
  }
});

let lastHoverEvent = null;
let hoverRafScheduled = false;
function processHoverRaycast() {
  hoverRafScheduled = false;
  if (!lastHoverEvent || isTransitioning || isOrbitDragging) {
    hoveredAnchorPos = null;
    hoverPill.classList.add('hidden');
    return;
  }
  const e = lastHoverEvent;
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes, false);
  if (hits.length > 0) {
    const hitMesh = hits[0].object;
    if (activeSection === 'monitor' && hitMesh === monitorScreenMesh) {
      const btnHit = monitorsCtrl.handleScreenClick(hits[0].uv);
      canvas.style.cursor = btnHit ? 'pointer' : 'default';
      hoveredAnchorPos = null;
      hoverPill.classList.add('hidden');
      return;
    }
    canvas.style.cursor = activeSection === 'whiteboard' && hitMesh === whiteboardMesh ? 'crosshair' : 'pointer';
    const label = hoverLabels.get(hitMesh) || '';
    const matched = hotspotSpecs.find((s) => label.includes(s.match));
    hoveredAnchorPos = matched ? matched.pos : hits[0].point.clone();
    hoverPill.textContent = label;
    hoverPill.style.left = `${e.clientX}px`;
    hoverPill.style.top = `${e.clientY}px`;
    hoverPill.classList.remove('hidden');
  } else {
    canvas.style.cursor = 'grab';
    hoveredAnchorPos = null;
    hoverPill.classList.add('hidden');
  }
}

canvas.addEventListener('pointermove', (e) => {
  if (isDrawingWB && whiteboardMesh) {
    updatePointer(e);
    hoveredAnchorPos = null;
    hoverPill.classList.add('hidden');
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(whiteboardMesh, false);
    if (hits.length > 0 && hits[0].uv) {
      whiteboardCtrl.drawStroke(hits[0].uv, activeMarkerColor, false);
    }
    return;
  }
  lastHoverEvent = e;
  if (!hoverRafScheduled) {
    hoverRafScheduled = true;
    requestAnimationFrame(processHoverRaycast);
  }
});

canvas.addEventListener('pointerleave', () => {
  lastHoverEvent = null;
  hoveredAnchorPos = null;
  hoverPill.classList.add('hidden');
});

window.addEventListener('pointerup', (e) => {
  if (isDrawingWB) {
    isDrawingWB = false;
    controls.enabled = true;
    whiteboardCtrl.endStroke();
    return;
  }

  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist < 6 && e.target === canvas) {
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      const fn = hits[0].object.userData.onClick;
      if (fn) fn(hits[0]);
    }
  }
});

// ---------------------------------------------------------------------------
// Resize & Animation Loop
// ---------------------------------------------------------------------------
function onResize() {
  const w = canvas.clientWidth;
  const h = Math.max(1, canvas.clientHeight);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  if (activeSection === 'monitor') focusMonitor();
}
window.addEventListener('resize', onResize);

const clock = new THREE.Clock();
let elapsed = 0;
let diagAcc = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);
  elapsed += dt;
  diagAcc += dt;

  // Moving sunset clouds update cleanly using cached offscreen layers
  if (!isTransitioning && activeSection !== 'monitor') {
    skyCtrl.update(dt);
  }

  if (diagAcc > 0.20) {
    diagAcc = 0;
    const mode = timeModes[timeIdx];
    clockCtrl.tick(mode);
    monitorsCtrl.tickClock();
    const d = sound.getAudioDiagnostics();
    audioDock.dataset.audioState = d.state;
    if (d.peakDelta > 0 || !d.bgmEnabled) {
      audioDock.dataset.peak = String(d.peakDelta);
    }
    audioDock.dataset.steps = String(d.stepCount);
  }
  updateHotspotsProjection();

  if (isTransitioning) {
    const lerpAmt = 1 - Math.exp(-8.0 * dt);
    camera.position.lerp(targetCamPos, lerpAmt);
    controls.target.lerp(targetLookAt, lerpAmt);
    camera.lookAt(controls.target);
    if (
      camera.position.distanceTo(targetCamPos) < 0.008 &&
      controls.target.distanceTo(targetLookAt) < 0.008
    ) {
      camera.position.copy(targetCamPos);
      controls.target.copy(targetLookAt);
      isTransitioning = false;
      applyOrbitConstraints(activeSection, false);
      controls.update();
    }
  }

  const k = 1 - Math.exp(-8 * dt);

  // Chair swivel & smooth slide when focusing monitors
  if (chairRoot && chairTargetYaw !== null) {
    chairRoot.rotation.y += (chairTargetYaw - chairRoot.rotation.y) * k;
    chairRoot.position.lerp(chairTargetPos, k);
  }

  // PC fans continuous gentle spin
  pcFanMeshes.forEach((fan) => {
    fan.rotation.z += dt * 4.5;
  });

  // Shelf book pull animations
  shelfBookPairs.forEach((parts) => {
    parts.forEach((p) => {
      if (p.userData.targetZ !== undefined) {
        p.position.z += (p.userData.targetZ - p.position.z) * k;
      }
    });
  });

  // Clapperboard arm snap
  if (clapperArmMesh) {
    if (clapTimer > 0) {
      clapTimer = Math.max(0, clapTimer - dt);
      clapperArmMesh.rotation.z = clapperArmBaseRotZ - Math.sin((clapTimer / 0.35) * Math.PI) * 0.32;
    } else {
      clapperArmMesh.rotation.z += (clapperArmBaseRotZ - clapperArmMesh.rotation.z) * k;
    }
  }

  // Beanbag bounce
  if (beanbagMesh && beanbagBounce > 0) {
    beanbagBounce = Math.max(0, beanbagBounce - dt * 2.2);
    const sq = 1 - Math.sin(beanbagBounce * Math.PI * 3) * 0.12 * beanbagBounce;
    beanbagMesh.scale.y = (beanbagMesh.userData.baseScaleY || 1) * sq;
  }

  // Chess piece step animation
  if (chessPieces.length >= 6) {
    const moveTargets = [
      { idx: 0, dx: 0, dz: 0 },
      { idx: 0, dx: 0.04, dz: 0.04 },
      { idx: 3, dx: -0.04, dz: -0.04 },
      { idx: 6, dx: 0.03, dz: 0.05 }
    ];
    chessPieces.forEach((piece, pi) => {
      const m = moveTargets[chessMoveStep];
      const offX = chessMoveStep > 0 && pi === m.idx ? m.dx : 0;
      const offZ = chessMoveStep > 0 && pi === m.idx ? m.dz : 0;
      piece.position.x += (piece.userData.basePos.x + offX - piece.position.x) * k;
      piece.position.z += (piece.userData.basePos.z + offZ - piece.position.z) * k;
    });
  }

  // Coffee steam wisps
  steamBoost += (1.0 - steamBoost) * dt * 0.6;
  steamParticles.forEach((s) => {
    const t = ((elapsed * 0.65 + s.userData.phase) % 1.0);
    s.position.y = t * 0.16;
    s.position.x = s.userData.xOff + Math.sin(elapsed * 2.2 + s.userData.phase) * 0.01;
    s.scale.setScalar((0.7 + t * 0.9) * steamBoost);
    s.material.opacity = Math.sin(t * Math.PI) * 0.22 * steamBoost;
  });

  // Physical 3D arcade joystick movement feedback
  if (arcadeStickTimer > 0) arcadeStickTimer = Math.max(0, arcadeStickTimer - dt);
  arcadeStickMeshes.forEach((ball) => {
    const tx = ball.userData.basePos.x + (arcadeStickTimer > 0 ? arcadeStickDir.x : 0);
    const tz = ball.userData.basePos.z + (arcadeStickTimer > 0 ? arcadeStickDir.z : 0);
    ball.position.x += (tx - ball.position.x) * k * 1.5;
    ball.position.z += (tz - ball.position.z) * k * 1.5;
  });

  // Gentle Monstera & shelf plant foliage breeze sway (ambient + click rustle)
  if (monsteraSwayTimer > 0) monsteraSwayTimer = Math.max(0, monsteraSwayTimer - dt);
  if (monsteraSwayParts.length > 0) {
    const gust = monsteraSwayTimer > 0 ? (monsteraSwayTimer / 1.4) * 0.038 : 0;
    monsteraSwayParts.forEach((p) => {
      const idle = Math.sin(elapsed * 1.35 + p.phase) * 0.005;
      const swayX = idle + Math.sin(elapsed * 9.5 + p.phase) * gust;
      const swayZ = Math.cos(elapsed * 1.1 + p.phase) * 0.004 + Math.cos(elapsed * 8.0 + p.phase) * gust * 0.85;
      p.obj.rotation.x = p.baseRotX + swayX;
      p.obj.rotation.z = p.baseRotZ + swayZ;
    });
  }

  if (shelfPlantSwayTimer > 0) shelfPlantSwayTimer = Math.max(0, shelfPlantSwayTimer - dt);
  if (shelfPlantMesh) {
    const sGust = shelfPlantSwayTimer > 0 ? (shelfPlantSwayTimer / 1.3) * 0.042 : 0;
    const sIdle = Math.sin(elapsed * 1.55 + 0.9) * 0.006;
    shelfPlantMesh.rotation.x = shelfPlantBaseRotX + sIdle + Math.sin(elapsed * 10.2) * sGust;
    shelfPlantMesh.rotation.z = shelfPlantBaseRotZ + Math.cos(elapsed * 1.25 + 0.4) * 0.005 + Math.cos(elapsed * 8.4) * sGust * 0.8;
  }

  // DualSense haptic rumble feedback
  if (dualsenseGroup && dualsenseBasePos) {
    if (dualsenseRumbleTimer > 0) {
      dualsenseRumbleTimer = Math.max(0, dualsenseRumbleTimer - dt);
      const amp = dualsenseRumbleTimer / 0.45;
      dualsenseGroup.position.x = dualsenseBasePos.x + Math.sin(elapsed * 55) * 0.0022 * amp;
      dualsenseGroup.position.z = dualsenseBasePos.z + Math.cos(elapsed * 48) * 0.0022 * amp;
      dualsenseGroup.rotation.y = dualsenseBaseRotY + Math.sin(elapsed * 42) * 0.025 * amp;
    } else {
      dualsenseGroup.position.copy(dualsenseBasePos);
      dualsenseGroup.rotation.y = dualsenseBaseRotY;
    }
  }

  // Custom mechanical keyboard press spring
  if (keyboardGroup) {
    if (kbPressTimer > 0) {
      kbPressTimer = Math.max(0, kbPressTimer - dt);
      const dip = Math.sin((kbPressTimer / 0.24) * Math.PI) * 0.004;
      keyboardGroup.position.y = keyboardBaseY - dip;
    } else {
      keyboardGroup.position.y = keyboardBaseY;
    }
  }

  // Vintage Radio click bounce, speaker rhythm, and rising z...z...z... sprites when BGM active
  const musicPlaying = sound.isBgmActive();
  if (radioGroup) {
    if (radioBounceTimer > 0) radioBounceTimer = Math.max(0, radioBounceTimer - dt);
    const clickPulse = radioBounceTimer > 0 ? Math.sin((radioBounceTimer / 0.26) * Math.PI) * 0.045 : 0;
    const rhythm = musicPlaying ? Math.sin(elapsed * 8.4) * 0.006 : 0;
    const scY = 1 + rhythm + clickPulse;
    radioGroup.scale.set(1 + rhythm * 0.6, scY, 1 + rhythm * 0.6);
  }

  radioVibeAlpha += ((musicPlaying ? 1 : 0) - radioVibeAlpha) * Math.min(1, dt * 5.0);
  if (radioVibeAlpha > 0.015) {
    radioZGroup.visible = true;
    radioZSprites.forEach((sp, i) => {
      const t = (elapsed * 0.44 + sp.userData.phase) % 1.0;
      const sway = Math.sin(elapsed * 2.6 + i * 1.4) * 0.032 * sp.userData.driftDir;
      sp.position.set(
        sway + t * 0.045 * sp.userData.driftDir,
        t * 0.44,
        Math.cos(elapsed * 1.9 + i) * 0.022 + 0.03 * t
      );
      const sz = sp.userData.baseSize * (0.68 + t * 0.62);
      sp.scale.set(sz, sz, 1);
      sp.material.rotation = Math.sin(elapsed * 2.2 + i * 1.1) * 0.22;
      sp.material.opacity = Math.sin(t * Math.PI) * 0.96 * radioVibeAlpha;
    });
  } else {
    radioZGroup.visible = false;
  }
  audioDock.dataset.radioZ = radioZGroup.visible ? 'visible' : 'hidden';

  arcadeCtrl.update(dt);

  if (!isTransitioning) {
    controls.enableDamping = true;
    controls.update();
    // Hard boundary clamp when user orbits manually so camera never enters behind either wall
    if (camera.position.x > 1.85) camera.position.x = 1.85;
    if (camera.position.z < -1.80) camera.position.z = -1.80;
  }

  renderer.render(scene, camera);
}

animate();
