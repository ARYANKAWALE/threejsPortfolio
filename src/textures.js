import * as THREE from 'three';

/**
 * Generates realistic Scandinavian light oak floor plank color & bump textures
 * with soft natural wood grain and delicate bevel seams.
 */
export function createFloorTextures() {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  const planks = 8;
  const plankH = size / planks;

  ctx.fillStyle = '#d9c09f';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#d4d4d4';
  bctx.fillRect(0, 0, size, size);

  const tones = ['#dec6a6', '#d6bc9a', '#e3ccb0', '#d4b895', '#dcc3a2', '#ceb18d'];

  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(0, y, size, plankH);

    // Soft Scandinavian light oak grain fibers
    for (let g = 0; g < 22; g++) {
      const gy = y + 4 + ((g * 19 + i * 23) % (plankH - 8));
      const alpha = 0.025 + ((g % 4) * 0.012);
      ctx.fillStyle = g % 2 === 0 ? `rgba(128, 94, 58, ${alpha})` : `rgba(255, 244, 226, ${alpha})`;
      ctx.fillRect(0, gy, size, 1.5);
    }

    // Subtle light bevel seam
    ctx.fillStyle = '#efe0ca';
    ctx.fillRect(0, y, size, 2.5);
    ctx.fillStyle = 'rgba(125, 92, 58, 0.24)';
    ctx.fillRect(0, y + 2.5, size, 2);

    bctx.fillStyle = '#626262';
    bctx.fillRect(0, y, size, 2.5);
    bctx.fillStyle = '#ececec';
    bctx.fillRect(0, y + 2.5, size, 2.5);

    const jointX = ((i * 347 + 190) % (size - 160)) + 80;
    ctx.fillStyle = 'rgba(235, 214, 184, 0.55)';
    ctx.fillRect(jointX, y + 3, 2, plankH - 3);
    bctx.fillStyle = '#808080';
    bctx.fillRect(jointX, y + 3, 2, plankH - 3);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.2, 3.2);
  map.flipY = false;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 2;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3.2, 3.2);
  bumpMap.flipY = false;

  return { map, bumpMap };
}

/**
 * Generates a large woven Scandinavian beige boucle rug texture.
 */
export function createRugTextures() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bctx = bump.getContext('2d');

  ctx.fillStyle = '#dad0bf';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#848484';
  bctx.fillRect(0, 0, size, size);

  // Subtle horizontal & vertical Scandinavian weave
  for (let y = 0; y < size; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(130, 114, 92, 0.08)' : 'rgba(255, 250, 240, 0.14)';
    ctx.fillRect(0, y, size, 2);
    bctx.fillStyle = y % 12 === 0 ? '#747474' : '#969696';
    bctx.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? 'rgba(120, 104, 84, 0.06)' : 'rgba(250, 245, 235, 0.10)';
    ctx.fillRect(x, 0, 2, size);
  }

  // Minimal inner trim border
  ctx.strokeStyle = 'rgba(148, 130, 106, 0.28)';
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 22, size - 44, size - 44);

  // Soft boucle speckles
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const bright = Math.random() > 0.45;
    ctx.fillStyle = bright ? 'rgba(248, 244, 236, 0.22)' : 'rgba(110, 95, 76, 0.11)';
    ctx.fillRect(x, y, 2, 2);
    bctx.fillStyle = bright ? '#b2b2b2' : '#646464';
    bctx.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.flipY = false;
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.flipY = false;
  return { map, bumpMap };
}

/**
 * Generates crisp 8x8 wooden chessboard surface texture.
 */
export function createChessboardTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2d1c12';
  ctx.fillRect(0, 0, size, size);

  const pad = 16;
  const cell = (size - pad * 2) / 8;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#e5cba8' : '#5c3822';
      ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Interactive Panoramic Window Skyline controller supporting Cozy Sunset (default),
 * Crisp Daylight, and Cozy Night with animated drifting clouds & glowing city towers.
 */
export function createWindowSkyController() {
  const w = 384;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Offscreen cached static sky + skyline foreground so animated cloud frames avoid re-building gradients/windows
  const bgCache = document.createElement('canvas');
  bgCache.width = w;
  bgCache.height = h;
  const bctx = bgCache.getContext('2d');

  const fgCache = document.createElement('canvas');
  fgCache.width = w;
  fgCache.height = h;
  const fctx = fgCache.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;

  let currentMode = 'sunset';
  let cloudOffset = 0;
  let redrawAcc = 0;

  const buildings = [
    [0, 34, 126, 0],
    [32, 29, 154, 1],
    [60, 37, 112, 2],
    [96, 31, 178, 0],
    [126, 26, 135, 1],
    [151, 40, 192, 2],
    [190, 29, 144, 0],
    [217, 35, 168, 1],
    [250, 28, 120, 2],
    [277, 38, 184, 0],
    [314, 31, 148, 1],
    [344, 42, 130, 2]
  ];

  const clouds = [
    { x: 54, y: 92, s: 0.65, speed: 9 },
    { x: 204, y: 68, s: 0.52, speed: 6 },
    { x: 312, y: 128, s: 0.72, speed: 11 }
  ];

  function rebuildStaticSky(mode = currentMode) {
    currentMode = mode;
    const grad = bctx.createLinearGradient(0, 0, 0, h);
    if (mode === 'sunset') {
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.28, '#4c2a6b');
      grad.addColorStop(0.56, '#c2596d');
      grad.addColorStop(0.80, '#f59e56');
      grad.addColorStop(1, '#ffd480');
    } else if (mode === 'night') {
      grad.addColorStop(0, '#050819');
      grad.addColorStop(0.5, '#0b1433');
      grad.addColorStop(1, '#192252');
    } else {
      grad.addColorStop(0, '#3874cb');
      grad.addColorStop(0.55, '#68a2ea');
      grad.addColorStop(1, '#b6d9f9');
    }
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, w, h);

    if (mode === 'sunset') {
      const sunGlow = bctx.createRadialGradient(138, 216, 8, 138, 216, 138);
      sunGlow.addColorStop(0, 'rgba(255, 246, 196, 0.95)');
      sunGlow.addColorStop(0.22, 'rgba(255, 198, 112, 0.55)');
      sunGlow.addColorStop(0.6, 'rgba(245, 130, 92, 0.18)');
      sunGlow.addColorStop(1, 'rgba(245, 130, 92, 0)');
      bctx.fillStyle = sunGlow;
      bctx.fillRect(0, 72, w, h - 72);

      bctx.fillStyle = '#fff3c4';
      bctx.beginPath();
      bctx.arc(138, 216, 31, 0, Math.PI * 2);
      bctx.fill();
    } else if (mode === 'night') {
      const stars = [
        [48, 37], [102, 65], [174, 32], [258, 55], [324, 44],
        [72, 120], [204, 105], [291, 126], [126, 87], [351, 96],
        [39, 174], [231, 156], [312, 183], [162, 150]
      ];
      bctx.fillStyle = 'rgba(255, 250, 224, 0.88)';
      stars.forEach(([sx, sy], idx) => {
        bctx.beginPath();
        bctx.arc(sx, sy, idx % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        bctx.fill();
      });
      bctx.fillStyle = '#fef3c7';
      bctx.beginPath();
      bctx.arc(280, 79, 20, 0, Math.PI * 2);
      bctx.fill();
      bctx.fillStyle = '#09112b';
      bctx.beginPath();
      bctx.arc(289, 73, 17, 0, Math.PI * 2);
      bctx.fill();
    } else {
      const sun = bctx.createRadialGradient(288, 72, 6, 288, 72, 102);
      sun.addColorStop(0, 'rgba(255, 253, 224, 0.92)');
      sun.addColorStop(0.35, 'rgba(255, 240, 185, 0.32)');
      sun.addColorStop(1, 'rgba(255, 255, 255, 0)');
      bctx.fillStyle = sun;
      bctx.fillRect(156, 0, 228, 192);
    }

    // Foreground skyline cache (transparent sky upper half + crisp city buildings)
    fctx.clearRect(0, 0, w, h);
    fctx.fillStyle =
      mode === 'sunset'
        ? 'rgba(70, 38, 86, 0.65)'
        : mode === 'night'
          ? 'rgba(14, 18, 44, 0.85)'
          : 'rgba(72, 108, 152, 0.45)';
    for (let i = 0; i < 14; i++) {
      const bx = i * 29;
      const bh = 108 + ((i * 41) % 78);
      fctx.fillRect(bx, h - bh - 33, 25, bh + 33);
    }

    buildings.forEach(([bx, bw, bh, styleIdx], bi) => {
      const by = h - bh;
      fctx.fillStyle = mode === 'sunset' ? '#1e1635' : mode === 'night' ? '#080b1c' : '#2c3d59';
      fctx.fillRect(bx, by, bw, bh);
      if (styleIdx === 2) {
        fctx.fillRect(bx + bw * 0.46, by - 16, 2.5, 16);
      } else if (styleIdx === 1) {
        fctx.fillRect(bx + 5, by - 9, bw - 10, 9);
      }

      if (mode !== 'day') {
        const cols = Math.max(2, Math.floor((bw - 8) / 7));
        const rows = Math.floor((bh - 18) / 10);
        for (let r = 0; r < rows; r++) {
          for (let colIdx = 0; colIdx < cols; colIdx++) {
            const hash = (bi * 31 + r * 17 + colIdx * 13) % 7;
            if (hash < 3) {
              fctx.fillStyle =
                hash === 0
                  ? 'rgba(255, 214, 128, 0.88)'
                  : hash === 1
                    ? 'rgba(251, 191, 36, 0.62)'
                    : 'rgba(165, 243, 252, 0.55)';
              fctx.fillRect(bx + 4 + colIdx * 7, by + 9 + r * 10, 3.6, 5);
            }
          }
        }
      }
    });
  }

  function composeFrame() {
    ctx.drawImage(bgCache, 0, 0);
    ctx.fillStyle =
      currentMode === 'night'
        ? 'rgba(130, 148, 210, 0.16)'
        : currentMode === 'sunset'
          ? 'rgba(255, 218, 190, 0.42)'
          : 'rgba(255, 255, 255, 0.78)';
    clouds.forEach((c) => {
      const cx = ((c.x + cloudOffset * (c.speed / 10)) % (w + 110)) - 55;
      const cy = c.y;
      const sc = c.s;
      ctx.beginPath();
      ctx.arc(cx, cy, 26 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 28 * sc, cy - 10 * sc, 32 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 60 * sc, cy - 2 * sc, 24 * sc, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.drawImage(fgCache, 0, 0);
    texture.needsUpdate = true;
  }

  function render(mode = currentMode) {
    rebuildStaticSky(mode);
    composeFrame();
  }

  function update(dt) {
    cloudOffset += dt * 10;
    redrawAcc += dt;
    if (redrawAcc >= 0.16) {
      redrawAcc = 0;
      composeFrame();
    }
  }

  render('sunset');
  return { texture, render, update, getMode: () => currentMode };
}

/**
 * Generates the three wall picture frame textures:
 * LinkedIn ('in'), GitHub (Octocat), and Contact Phone icon.
 */
export function createFrameTextures() {
  function makeMat(drawIcon) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f3f2ef';
    ctx.fillRect(0, 0, size, size);

    // Subtle inner mat border
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, size - 40, size - 40);

    drawIcon(ctx, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  // 1. LinkedIn badge
  const linkedin = makeMat((ctx, s) => {
    const pad = 110;
    const box = s - pad * 2;
    const r = 34;

    // Slight drop shadow for 3D plaque look
    ctx.fillStyle = 'rgba(20, 45, 80, 0.16)';
    roundRect(ctx, pad - 6, pad + 12, box, box, r);
    ctx.fill();

    const grad = ctx.createLinearGradient(pad, pad, pad + box, pad + box);
    grad.addColorStop(0, '#4ea3df');
    grad.addColorStop(1, '#2672b5');
    ctx.fillStyle = grad;
    roundRect(ctx, pad, pad, box, box, r);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 175px Montserrat, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('in', s / 2, s / 2 + 12);
  });

  // 2. GitHub Octocat silhouette inside circle
  const github = makeMat((ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const R = 152;

    ctx.fillStyle = '#1b1f23';
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // White Octocat head & shoulders cutout
    ctx.fillStyle = '#f3f2ef';
    // Head
    ctx.beginPath();
    ctx.ellipse(cx, cy - 8, 82, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    // Left & right cat ears
    ctx.beginPath();
    ctx.moveTo(cx - 70, cy - 42);
    ctx.lineTo(cx - 64, cy - 92);
    ctx.lineTo(cx - 24, cy - 64);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 70, cy - 42);
    ctx.lineTo(cx + 64, cy - 92);
    ctx.lineTo(cx + 24, cy - 64);
    ctx.closePath();
    ctx.fill();

    // Body connecting to bottom of circle
    ctx.beginPath();
    ctx.roundRect(cx - 40, cy + 44, 80, 112, 26);
    ctx.fill();

    // Tail curve
    ctx.strokeStyle = '#f3f2ef';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 38, cy + 106);
    ctx.bezierCurveTo(cx - 90, cy + 108, cx - 86, cy + 72, cx - 108, cy + 68);
    ctx.stroke();
  });

  // 3. Classic Rotary Telephone icon (bottom-right frame)
  const phone = makeMat((ctx, s) => {
    const cx = s / 2;
    const cy = s / 2 + 12;
    ctx.fillStyle = '#1f2328';

    // Handset arch across top
    ctx.beginPath();
    ctx.moveTo(cx - 120, cy - 58);
    ctx.quadraticCurveTo(cx, cy - 130, cx + 120, cy - 58);
    ctx.lineTo(cx + 125, cy - 18);
    ctx.arc(cx + 100, cy - 22, 28, 0, Math.PI, false);
    ctx.lineTo(cx + 68, cy - 42);
    ctx.quadraticCurveTo(cx, cy - 72, cx - 68, cy - 42);
    ctx.lineTo(cx - 72, cy - 22);
    ctx.arc(cx - 100, cy - 22, 28, 0, Math.PI, false);
    ctx.closePath();
    ctx.fill();

    // Cradle stems
    ctx.fillRect(cx - 55, cy - 48, 22, 34);
    ctx.fillRect(cx + 33, cy - 48, 22, 34);

    // Phone trapezoid body
    ctx.beginPath();
    ctx.moveTo(cx - 76, cy - 16);
    ctx.lineTo(cx + 76, cy - 16);
    ctx.lineTo(cx + 112, cy + 92);
    ctx.lineTo(cx - 112, cy + 92);
    ctx.closePath();
    ctx.fill();

    // Dial ring
    ctx.fillStyle = '#f3f2ef';
    ctx.beginPath();
    ctx.arc(cx, cy + 40, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1f2328';
    ctx.beginPath();
    ctx.arc(cx, cy + 40, 14, 0, Math.PI * 2);
    ctx.fill();
  });

  return { linkedin, github, phone };
}

/**
 * Creates the interactive Whiteboard CanvasTexture pre-populated with
 * the exact hand-drawn "Welcome!" & isometric room diagram sketch.
 */
export function createWhiteboardController() {
  const width = 1024;
  const height = 704;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  function drawDefaultSketch() {
    ctx.fillStyle = '#fafbfd';
    ctx.fillRect(0, 0, width, height);

    const sheen = ctx.createRadialGradient(width * 0.35, height * 0.3, 40, width * 0.5, height * 0.5, width * 0.78);
    sheen.addColorStop(0, 'rgba(255,255,255,1)');
    sheen.addColorStop(1, 'rgba(235,241,248,0.96)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);

    // Subtle dry-erase dot grid
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    for (let gx = 48; gx < width - 32; gx += 44) {
      for (let gy = 48; gy < height - 32; gy += 44) {
        ctx.fillRect(gx, gy, 3, 3);
      }
    }

    // Header: SKILLS & TECH STACK
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 44px Inter, Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SKILLS & TECH STACK', 58, 92);

    ctx.fillStyle = '#6366f1';
    ctx.fillRect(58, 110, 210, 5);
    ctx.fillStyle = '#475569';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText('ARYAN KAWALE · FULL-STACK & AI DEVELOPER', 286, 120);

    // Tech stack categories rendered as clean dry-erase whiteboard cards
    const groups = [
      ['FRONTEND & UI', 'React.js · Three.js · Tailwind · HTML5/CSS3', '#2563eb', 162],
      ['BACKEND & DB', 'Node.js · Express.js · MongoDB · JWT Auth · SQL', '#0f766e', 292],
      ['AI, DSA & 3D', 'Python (DSA) · Gemini AI · Blender 5 · Git', '#7c3aed', 422]
    ];
    groups.forEach(([title, items, accent, y]) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      roundRect(ctx, 56, y, 560, 108, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.fillRect(56, y + 18, 8, 72);
      ctx.font = '800 21px "JetBrains Mono", monospace';
      ctx.fillText(title, 84, y + 42);
      ctx.fillStyle = '#1e293b';
      ctx.font = '600 22px Inter, Montserrat, sans-serif';
      ctx.fillText(items, 84, y + 80);
    });

    // Right side miniature isometric studio diagram
    ctx.save();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const cx = width * 0.78;
    const cy = height * 0.56;
    const rX = 112;
    const rY = 56;
    const h = 116;

    const topC = [cx, cy - h - rY];
    const leftTop = [cx - rX, cy - h];
    const rightTop = [cx + rX, cy - h];
    const backBot = [cx, cy - rY];
    const leftBot = [cx - rX, cy];
    const rightBot = [cx + rX, cy];
    const frontBot = [cx, cy + rY];

    ctx.beginPath();
    ctx.moveTo(...leftBot);
    ctx.lineTo(...leftTop);
    ctx.lineTo(...topC);
    ctx.lineTo(...backBot);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(...backBot);
    ctx.lineTo(...topC);
    ctx.lineTo(...rightTop);
    ctx.lineTo(...rightBot);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(...leftBot);
    ctx.lineTo(...frontBot);
    ctx.lineTo(...rightBot);
    ctx.stroke();

    ctx.fillStyle = '#0f766e';
    ctx.font = 'italic 700 24px "Segoe Print", "Comic Sans MS", cursive';
    ctx.textAlign = 'center';
    ctx.fillText('Build in Public!', cx, cy + 112);
    ctx.restore();

    // Drawable whiteboard hint
    ctx.fillStyle = '#64748b';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Tip: Click markers below to sketch freely', 58, 646);

    texture.needsUpdate = true;
  }

  const history = [];
  function pushSnapshot() {
    if (history.length > 25) history.shift();
    history.push(ctx.getImageData(0, 0, width, height));
  }

  function undo() {
    const snap = history.pop();
    if (snap) {
      ctx.putImageData(snap, 0, 0);
      texture.needsUpdate = true;
      return true;
    }
    return false;
  }

  function clearBoard() {
    pushSnapshot();
    ctx.fillStyle = '#fcfdff';
    ctx.fillRect(0, 0, width, height);
    texture.needsUpdate = true;
  }

  function savePng() {
    const link = document.createElement('a');
    link.download = 'whiteboard-sketch.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  let lastPt = null;
  function drawStroke(uv, color, isStart) {
    if (isStart) pushSnapshot();
    const x = uv.x * width;
    const y = uv.y * height;
    const radius = color === '#ffffff' ? 22 : 6;

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = radius * 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isStart || !lastPt) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    lastPt = { x, y };
    texture.needsUpdate = true;
  }

  function endStroke() {
    lastPt = null;
  }

  drawDefaultSketch();
  return { texture, drawDefaultSketch, clearBoard, drawStroke, endStroke, undo, savePng };
}

/**
 * Creates an interactive Windows 10 Blue Desktop OS texture on the workstation monitor
 * with authentic Windows Hero blue wallpaper, actual vector desktop app icons,
 * multi-app interactive windows (About Me, Resume, Projects, VS Code, Terminal,
 * Browser, Lo-Fi Music, Recycle Bin), Start Menu, and interactive Taskbar.
 */
export function createMonitorsController(getAudioState = () => ({ bgmOn: true, sfxOn: true })) {
  const w = 2048;
  const h = 1050;
  const dpr = 1; // 2048x1050 crisp desktop resolution (4x lighter GPU VRAM & upload)

  const canvas = document.createElement('canvas');
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  let lastClockKey = '';
  function getLocalClockStrings() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString([], { year: 'numeric', month: '2-digit', day: '2-digit' });
    return { timeStr, dateStr, key: `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}:${now.getMinutes()}` };
  }

  const apps = [
    { id: 'about', label: 'About Me', title: 'About Me — Aryan Kawale' },
    { id: 'resume', label: 'Resume.pdf', title: 'Aryan_Kawale_Resume.pdf' },
    { id: 'projects', label: 'Projects', title: 'Projects — Aryan Kawale' },
    { id: 'vscode', label: 'VS Code', title: 'Visual Studio Code — DevDash' },
    { id: 'terminal', label: 'Terminal', title: 'PowerShell — C:\\Users\\Aryan' },
    { id: 'browser', label: 'Chrome', title: 'Chrome — aryankawale.me' },
    { id: 'music', label: 'Lo-Fi Music', title: 'Music Player — Chill Lo-Fi Beats' },
    { id: 'recycle', label: 'Recycle Bin', title: 'Recycle Bin' }
  ];

  const projects = [
    {
      num: '01',
      title: 'DEVDASH',
      subtitle: 'UNIFIED DEVELOPER ACTIVITY DASHBOARD',
      stack: 'React.js · Node.js · Express · MongoDB · JWT · Gemini AI · GitHub/LeetCode API',
      desc: 'Full-stack MERN dashboard consolidating GitHub contributions, repo metrics & LeetCode progress into 52-week heatmaps with JWT/bcrypt auth, caching & Gemini insights.',
      metrics: [
        ['AUTH & DB', 'JWT + bcrypt · Mongo'],
        ['ANALYTICS', '52-Wk Activity Map'],
        ['AI INSIGHTS', 'Gemini API + Render']
      ],
      highlights: [
        '• 52-week unified GitHub contribution & LeetCode activity heatmaps',
        '• Secure JWT + bcrypt authentication with cached API analytics',
        '• Automated Gemini AI developer insights deployed on Render'
      ]
    },
    {
      num: '02',
      title: 'AICHATAPP',
      subtitle: 'REAL-TIME AI CHAT & IMAGE PLATFORM',
      stack: 'React.js · Node.js · Express · MongoDB · Gemini API · ImageKit · Razorpay',
      desc: 'AI-powered full-stack chat app with persistent conversation threads, context-aware Gemini AI responses, ImageKit dynamic image generation & Razorpay subscriptions.',
      metrics: [
        ['CHAT AI', 'Gemini Context API'],
        ['GENERATION', 'ImageKit Pipeline'],
        ['BILLING', 'Razorpay Premium']
      ],
      highlights: [
        '• Context-aware Gemini AI conversations with persistent chat history',
        '• Real-time ImageKit dynamic image generation & media library',
        '• Integrated Razorpay subscription checkout & user tier controls'
      ]
    },
    {
      num: '03',
      title: 'QUICKLOG',
      subtitle: 'FULL-STACK FITNESS & NUTRITION TRACKER',
      stack: 'MongoDB · Express.js · React.js · Node.js · JWT · Tailwind CSS',
      desc: 'MERN fitness tracker managing workouts, meals, macros, hydration & progress insights with protected JWT routes, REST CRUD schemas, one-tap templates & dark mode.',
      metrics: [
        ['SUITES', 'Workout · Nutrition'],
        ['TRACKING', 'Macros & Hydration'],
        ['INTERFACE', 'Mobile-First Dark']
      ],
      highlights: [
        '• Unified tracking for workouts, meals, macros & daily hydration',
        '• Protected JWT accounts with MongoDB REST CRUD analytics',
        '• Mobile-first dark UI featuring one-tap workout log templates'
      ]
    }
  ];

  let hitRegions = [];
  function registerHitRect(rx, ry, rw, rh, action) {
    hitRegions.push({
      u0: rx / w,
      v0: ry / h,
      u1: (rx + rw) / w,
      v1: (ry + rh) / h,
      ...action
    });
  }

  let activeIdx = 0;
  let viewMode = 'workspace'; // 'workspace' | 'showcase' inside Projects app
  let activeApp = 'projects'; // opens Projects cleanly by default on monitor
  let windowMaximized = false;
  let startOpen = false;
  let binEmptied = false;
  let wallPhase = 0;

  function drawWindowsWallpaper() {
    // Rich Windows-inspired navy/cobalt/violet animated wallpaper
    const bg = ctx.createLinearGradient(0, h, w, 0);
    bg.addColorStop(0, '#0078d7');
    bg.addColorStop(0.45, '#094396');
    bg.addColorStop(0.82, '#141e54');
    bg.addColorStop(1, '#080e2c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle animated volumetric bloom & aurora drift
    const pulseX = 1480 + Math.sin(wallPhase * 0.8) * 65;
    const pulseR = 900 + Math.cos(wallPhase * 1.1) * 75;
    const bloom = ctx.createRadialGradient(pulseX, 445, 30, pulseX, 445, pulseR);
    bloom.addColorStop(0, 'rgba(94, 215, 255, 0.56)');
    bloom.addColorStop(0.32, 'rgba(56, 189, 248, 0.28)');
    bloom.addColorStop(0.7, 'rgba(0, 95, 190, 0.08)');
    bloom.addColorStop(1, 'rgba(0, 20, 60, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);

    // Sweeping light rays radiating left-ward through the 4-pane hero window
    const rays = [
      [[1360, 270], [320, 60], [220, 390], [1360, 440], 'rgba(125, 211, 252, 0.14)'],
      [[1360, 460], [180, 420], [120, 760], [1360, 610], 'rgba(56, 189, 248, 0.12)'],
      [[1540, 220], [820, 0], [560, 180], [1540, 410], 'rgba(186, 230, 253, 0.10)'],
      [[1540, 460], [700, 960], [980, 960], [1540, 650], 'rgba(56, 189, 248, 0.08)']
    ];
    rays.forEach(([p0, p1, p2, p3, color]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.lineTo(p3[0], p3[1]);
      ctx.closePath();
      ctx.fill();
    });

    // Iconic 3D-perspective 4-pane translucent Windows Hero Flag (right of center)
    const fx = 1380;
    const fy = 450;
    const drawPane = (pts, alphaTop, alphaBot) => {
      const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
      g.addColorStop(0, `rgba(186, 235, 255, ${alphaTop})`);
      g.addColorStop(1, `rgba(56, 189, 248, ${alphaBot})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.lineTo(pts[3][0], pts[3][1]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(224, 247, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    };
    // Perspective trapezoid window panes tilted left-to-right flare
    drawPane([[fx - 135, fy - 120], [fx + 10, fy - 148], [fx + 10, fy - 10], [fx - 135, fy - 10]], 0.36, 0.22);
    drawPane([[fx + 26, fy - 151], [fx + 215, fy - 188], [fx + 215, fy - 10], [fx + 26, fy - 10]], 0.56, 0.30);
    drawPane([[fx - 135, fy + 10], [fx + 10, fy + 10], [fx + 10, fy + 148], [fx - 135, fy + 120]], 0.24, 0.14);
    drawPane([[fx + 26, fy + 10], [fx + 215, fy + 10], [fx + 215, fy + 188], [fx + 26, fy + 151]], 0.38, 0.18);
  }

  function drawAppGlyph(id, cx, cy, s) {
    ctx.save();
    const r = s * 0.5;
    if (id === 'about') {
      // Modern Glossy Blue Monitor / User Profile Icon
      ctx.fillStyle = '#0284c7';
      roundRect(ctx, cx - r * 0.88, cy - r * 0.78, s * 0.88, s * 0.68, s * 0.12);
      ctx.fill();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = Math.max(2, s * 0.045);
      ctx.stroke();
      // Profile head + shoulders inside monitor
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.24, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.32, r * 0.36, Math.PI, 0);
      ctx.fill();
      // Stand base
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(cx - r * 0.12, cy + r * 0.58, r * 0.24, r * 0.22);
      roundRect(ctx, cx - r * 0.42, cy + r * 0.76, r * 0.84, r * 0.12, 3);
      ctx.fill();
    } else if (id === 'resume') {
      // White Folded Paper Document + Crisp Red PDF Badge
      ctx.fillStyle = '#f8fafc';
      roundRect(ctx, cx - r * 0.72, cy - r * 0.88, r * 1.44, r * 1.76, s * 0.08);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      roundRect(ctx, cx - r * 0.82, cy - r * 0.52, r * 1.15, r * 0.48, s * 0.07);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.round(s * 0.23)}px Montserrat, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('PDF', cx - r * 0.24, cy - r * 0.20);
      ctx.fillStyle = '#64748b';
      for (let li = 0; li < 4; li++) {
        ctx.fillRect(cx - r * 0.48, cy + r * (0.14 + li * 0.18), r * (li === 3 ? 0.65 : 0.96), Math.max(2, s * 0.055));
      }
    } else if (id === 'projects') {
      // Classic Golden Windows Folder + Peeking Card
      ctx.fillStyle = '#d97706';
      roundRect(ctx, cx - r * 0.88, cy - r * 0.68, r * 0.78, r * 0.35, s * 0.07);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      roundRect(ctx, cx - r * 0.88, cy - r * 0.48, r * 1.76, r * 1.24, s * 0.09);
      ctx.fill();
      // Peeking cyan card inside folder
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - r * 0.65, cy - r * 0.36, r * 1.30, r * 0.28);
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, cx - r * 0.88, cy - r * 0.24, r * 1.76, r * 1.0, s * 0.09);
      ctx.fill();
    } else if (id === 'vscode') {
      // Iconic Blue VS Code Ribbon
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, cx - r * 0.84, cy - r * 0.84, r * 1.68, r * 1.68, s * 0.22);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = Math.max(3, s * 0.14);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.45, cy - r * 0.25);
      ctx.lineTo(cx + r * 0.42, cy + r * 0.45);
      ctx.lineTo(cx + r * 0.42, cy - r * 0.45);
      ctx.lineTo(cx - r * 0.45, cy + r * 0.25);
      ctx.stroke();
    } else if (id === 'terminal') {
      // Dark Windows Terminal with Glowing Emerald >_
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, cx - r * 0.86, cy - r * 0.74, r * 1.72, r * 1.48, s * 0.14);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = Math.max(2, s * 0.04);
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - r * 0.84, cy - r * 0.72, r * 1.68, r * 0.34);
      ctx.fillStyle = '#4ade80';
      ctx.font = `900 ${Math.round(s * 0.38)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('>_', cx, cy + r * 0.32);
    } else if (id === 'browser') {
      // Recognizable Tri-Color + Blue Sphere Chrome Icon
      const cr = r * 0.82;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, cr, -0.3, Math.PI * 0.6);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, cr, Math.PI * 0.6, Math.PI * 1.35);
      ctx.closePath();
      ctx.fillStyle = '#22c55e';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, cr * 0.46, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, cr * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = '#0284c7';
      ctx.fill();
    } else if (id === 'music') {
      // Sleek Blue-Violet Groove Music Player Badge + Crisp Double Beamed Eighth Note
      const mg = ctx.createLinearGradient(cx - r * 0.8, cy - r * 0.8, cx + r * 0.8, cy + r * 0.8);
      mg.addColorStop(0, '#6366f1');
      mg.addColorStop(1, '#06b6d4');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      // Two noteheads
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.26, cy + r * 0.30, r * 0.17, r * 0.13, -0.35, 0, Math.PI * 2);
      ctx.ellipse(cx + r * 0.20, cy + r * 0.20, r * 0.17, r * 0.13, -0.35, 0, Math.PI * 2);
      ctx.fill();
      // Stems + slanted top beam
      ctx.fillRect(cx - r * 0.15, cy - r * 0.32, r * 0.10, r * 0.62);
      ctx.fillRect(cx + r * 0.31, cy - r * 0.42, r * 0.10, r * 0.62);
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.15, cy - r * 0.32);
      ctx.lineTo(cx + r * 0.41, cy - r * 0.44);
      ctx.lineTo(cx + r * 0.41, cy - r * 0.28);
      ctx.lineTo(cx - r * 0.15, cy - r * 0.16);
      ctx.closePath();
      ctx.fill();
    } else if (id === 'recycle') {
      // Classic Translucent Silver/Blue Windows Recycle Bin
      ctx.fillStyle = 'rgba(226, 232, 240, 0.86)';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.62, cy - r * 0.56);
      ctx.lineTo(cx + r * 0.62, cy - r * 0.56);
      ctx.lineTo(cx + r * 0.46, cy + r * 0.78);
      ctx.lineTo(cx - r * 0.46, cy + r * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = Math.max(2, s * 0.05);
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      roundRect(ctx, cx - r * 0.70, cy - r * 0.74, r * 1.40, r * 0.22, 4);
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.font = `900 ${Math.round(s * 0.38)}px Montserrat, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('♻', cx, cy + r * 0.32);
    }
    ctx.restore();
  }

  function drawDesktopIcons() {
    apps.forEach((app, idx) => {
      const col = Math.floor(idx / 4);
      const row = idx % 4;
      const bx = 44 + col * 196;
      const by = 52 + row * 218;
      const bw = 172;
      const bh = 188;
      const isSelected = activeApp === app.id;

      if (isSelected) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        roundRect(ctx, bx, by, bw, bh, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.58)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      drawAppGlyph(app.id, bx + bw / 2, by + 68, 92);

      // Readable bold white label with crisp dark desktop drop shadow
      ctx.font = '800 26px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
      ctx.fillText(app.label, bx + bw / 2 + 2.5, by + 163);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(app.label, bx + bw / 2, by + 160);
      ctx.textAlign = 'left';

      registerHitRect(bx, by, bw, bh, { type: 'app', app: app.id });
    });
  }

  function drawAppWindow() {
    if (!activeApp) return;
    const appMeta = apps.find((a) => a.id === activeApp) || apps[0];

    const wx = windowMaximized ? 44 : 478;
    const wy = windowMaximized ? 34 : 68;
    const ww = windowMaximized ? w - 88 : 1344;
    const wh = windowMaximized ? h - 134 : 832;

    // Soft desktop window shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 10, 32, 0.58)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = activeApp === 'vscode' || activeApp === 'terminal' ? '#0f172a' : '#eef2f7';
    roundRect(ctx, wx, wy, ww, wh, 14);
    ctx.fill();
    ctx.restore();

    // Window subtle outer border
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, wx, wy, ww, wh, 14);
    ctx.stroke();

    // Authentic Windows 10 Caption Titlebar
    const isDarkApp = activeApp === 'vscode' || activeApp === 'terminal' || activeApp === 'music';
    ctx.fillStyle = isDarkApp ? '#1e293b' : '#ffffff';
    roundRect(ctx, wx, wy, ww, 68, 14);
    ctx.fill();
    ctx.fillRect(wx, wy + 34, ww, 34);

    ctx.fillStyle = isDarkApp ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)';
    ctx.fillRect(wx, wy + 66, ww, 2);

    drawAppGlyph(appMeta.id, wx + 40, wy + 34, 36);
    ctx.fillStyle = isDarkApp ? '#ffffff' : '#0f172a';
    ctx.font = '800 26px Montserrat, sans-serif';
    ctx.fillText(appMeta.title, wx + 78, wy + 43);

    // Top-right Windows Caption Buttons: Minimize (-), Maximize ([]), Close (X)
    const capW = 76;
    const capBtns = [
      { kind: 'min', action: { type: 'close' }, bg: isDarkApp ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)', fg: isDarkApp ? '#ffffff' : '#0f172a' },
      { kind: 'max', action: { type: 'maximize' }, bg: isDarkApp ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)', fg: isDarkApp ? '#ffffff' : '#0f172a' },
      { kind: 'close', action: { type: 'close' }, bg: '#dc2626', fg: '#ffffff' }
    ];
    capBtns.forEach((cb, ci) => {
      const btnX = wx + ww - (3 - ci) * capW;
      ctx.fillStyle = cb.bg;
      roundRect(ctx, btnX, wy + 5, capW - 6, 56, 10);
      ctx.fill();
      ctx.strokeStyle = cb.fg;
      ctx.fillStyle = cb.fg;
      ctx.lineWidth = 3;
      const midX = btnX + (capW - 6) / 2;
      const midY = wy + 33;
      if (cb.kind === 'min') {
        ctx.fillRect(midX - 11, midY + 4, 22, 3.5);
      } else if (cb.kind === 'max') {
        ctx.strokeRect(midX - 9, midY - 8, 18, 16);
      } else {
        ctx.font = '800 26px Montserrat, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✕', midX, midY + 9);
        ctx.textAlign = 'left';
      }
      registerHitRect(btnX, wy, capW, 68, cb.action);
    });

    // Window Inner Client Body
    const cx = wx + 36;
    const cy = wy + 90;
    const cw = ww - 72;
    const ch = wh - 114;

    if (activeApp === 'about') {
      drawAboutWindow(cx, cy, cw, ch);
    } else if (activeApp === 'resume') {
      drawResumeWindow(cx, cy, cw, ch);
    } else if (activeApp === 'projects') {
      drawProjectsWindow(cx, cy, cw, ch);
    } else if (activeApp === 'vscode') {
      drawVsCodeWindow(cx, cy, cw, ch);
    } else if (activeApp === 'terminal') {
      drawTerminalWindow(cx, cy, cw, ch);
    } else if (activeApp === 'browser') {
      drawBrowserWindow(cx, cy, cw, ch);
    } else if (activeApp === 'music') {
      drawMusicWindow(cx, cy, cw, ch);
    } else if (activeApp === 'recycle') {
      drawRecycleWindow(cx, cy, cw, ch);
    }
  }

  function drawAboutWindow(cx, cy, cw, ch) {
    // Hero banner header
    const grad = ctx.createLinearGradient(cx, cy, cx + cw, cy + 210);
    grad.addColorStop(0, '#0f2d52');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    roundRect(ctx, cx, cy, cw, 210, 16);
    ctx.fill();

    // Avatar badge
    ctx.fillStyle = '#f5be41';
    ctx.beginPath();
    ctx.arc(cx + 106, cy + 105, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 44px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AK', cx + 106, cy + 120);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 52px Montserrat, sans-serif';
    ctx.fillText('ARYAN KAWALE', cx + 206, cy + 94);
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 25px "JetBrains Mono", monospace';
    ctx.fillText('MERN Full-Stack & Python DSA Developer · Nagpur, India', cx + 206, cy + 144);

    // Bio + Quick Stats
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 27px Montserrat, sans-serif';
    drawWrappedText(
      ctx,
      'Full-Stack Developer specializing in MongoDB, Express, React & Node.js alongside Python-based DSA. Building scalable AI Chat & Analytics apps (DevDash, AiChatApp, QuickLog) while sharing progress in public.',
      cx + 12,
      cy + 266,
      cw - 24,
      40
    );

    const cards = [
      ['EDUCATION', 'BCCA · 8.27 CGPA'],
      ['CORE STACK', 'MERN + Python DSA'],
      ['PORTFOLIO SITE', 'aryankawale.me']
    ];
    const cardW = (cw - 48) / 3;
    cards.forEach(([k, v], i) => {
      const mx = cx + i * (cardW + 24);
      const my = cy + 394;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, mx, my, cardW, 118, 14);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#0369a1';
      ctx.font = '800 22px "JetBrains Mono", monospace';
      ctx.fillText(k, mx + 24, my + 42);
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 30px Montserrat, sans-serif';
      ctx.fillText(v, mx + 24, my + 88);
    });

    // Interactive CTA buttons inside About window
    const btnY = cy + ch - 96;
    const ctas = [
      { label: 'OPEN PROJECTS →', fill: '#0078d7', fg: '#ffffff', action: { type: 'app', app: 'projects' } },
      { label: 'VIEW RESUME.PDF', fill: '#0f172a', fg: '#f5be41', action: { type: 'app', app: 'resume' } },
      { label: 'COPY EMAIL', fill: '#ffffff', fg: '#0f172a', border: '#94a3b8', action: { type: 'copy_email' } }
    ];
    const bw = (cw - 48) / 3;
    ctas.forEach((b, i) => {
      const bx = cx + i * (bw + 24);
      ctx.fillStyle = b.fill;
      roundRect(ctx, bx, btnY, bw, 84, 14);
      ctx.fill();
      if (b.border) {
        ctx.strokeStyle = b.border;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.fillStyle = b.fg;
      ctx.font = '800 25px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, bx + bw / 2, btnY + 51);
      ctx.textAlign = 'left';
      registerHitRect(bx, btnY, bw, 84, b.action);
    });
  }

  function drawResumeWindow(cx, cy, cw, ch) {
    // PDF Toolbar strip
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, cx, cy, cw, 58, 10);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 23px "JetBrains Mono", monospace';
    ctx.fillText('ARYAN KAWALE · Nagpur · +91 9309289570 · aryankawale.me', cx + 22, cy + 37);

    const colW = (cw - 36) / 2;
    // Left column: Featured Projects & Extracurriculars
    ctx.fillStyle = '#0369a1';
    ctx.font = '900 27px Montserrat, sans-serif';
    ctx.fillText('MERN PROJECTS', cx + 8, cy + 106);

    const resumeProjects = [
      ['DevDash — Activity Dashboard', 'MERN · Gemini · GitHub/LeetCode APIs', '52-week GitHub & LeetCode heatmaps, JWT + bcrypt auth & Gemini AI insights on Render.'],
      ['AiChatApp & QuickLog', 'React · Node · MongoDB · ImageKit · Razorpay', 'Real-time AI chat + ImageKit gen + Razorpay tiers, and full-stack fitness tracker.']
    ];
    resumeProjects.forEach(([role, meta, desc], i) => {
      const jy = cy + 126 + i * 204;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, cx, jy, colW, 184, 12);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 26px Montserrat, sans-serif';
      ctx.fillText(role, cx + 22, jy + 40);
      ctx.fillStyle = '#0369a1';
      ctx.font = '700 21px "JetBrains Mono", monospace';
      ctx.fillText(meta, cx + 22, jy + 74);
      ctx.fillStyle = '#1e293b';
      ctx.font = '600 22px Montserrat, sans-serif';
      drawWrappedText(ctx, desc, cx + 22, jy + 112, colW - 44, 30);
    });

    // Right column: Technical Skills & Education
    const rx = cx + colW + 36;
    ctx.fillStyle = '#0369a1';
    ctx.font = '900 27px Montserrat, sans-serif';
    ctx.fillText('TECHNICAL SKILLS', rx + 8, cy + 106);

    const skills = [
      ['MERN (React, Node, Express, MongoDB)', 0.94],
      ['Python & Data Structures (DSA)', 0.92],
      ['JavaScript, Tailwind CSS, SQL, Java', 0.90],
      ['JWT Auth, Gemini API, Git, Postman', 0.88]
    ];
    skills.forEach(([sk, pct], si) => {
      const sy = cy + 130 + si * 70;
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 22px Montserrat, sans-serif';
      ctx.fillText(sk, rx + 8, sy + 20);
      ctx.fillStyle = '#cbd5e1';
      roundRect(ctx, rx + 8, sy + 32, colW - 24, 16, 8);
      ctx.fill();
      ctx.fillStyle = '#0078d7';
      roundRect(ctx, rx + 8, sy + 32, (colW - 24) * pct, 16, 8);
      ctx.fill();
    });

    ctx.fillStyle = '#0369a1';
    ctx.font = '900 27px Montserrat, sans-serif';
    ctx.fillText('EDUCATION & DSA', rx + 8, cy + 434);
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 25px Montserrat, sans-serif';
    ctx.fillText('BCCA (2024–2027) · CGPA: 8.27 / 10', rx + 8, cy + 474);
    ctx.fillStyle = '#1e293b';
    ctx.font = '600 21px Montserrat, sans-serif';
    ctx.fillText('G. H. Raisoni College of Engineering & Mgmt', rx + 8, cy + 506);
    ctx.fillStyle = '#0369a1';
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillText('LeetCode DSA · Building in Public', rx + 8, cy + 538);

    // Interactive bottom action
    const btnY = cy + ch - 82;
    ctx.fillStyle = '#0078d7';
    roundRect(ctx, cx, btnY, cw, 72, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXPLORE FEATURED PROJECTS →', cx + cw / 2, btnY + 45);
    ctx.textAlign = 'left';
    registerHitRect(cx, btnY, cw, 72, { type: 'app', app: 'projects' });
  }

  function drawProjectsWindow(cx, cy, cw, ch) {
    const p = projects[activeIdx] || projects[0];
    if (viewMode === 'showcase') {
      ctx.fillStyle = '#0e1116';
      roundRect(ctx, cx, cy, cw, ch - 102, 16);
      ctx.fill();
      ctx.fillStyle = '#f5be41';
      ctx.fillRect(cx, cy, cw, 8);

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.font = '900 66px Montserrat, sans-serif';
      ctx.fillText(p.title, cx + cw / 2, cy + 128);
      ctx.fillStyle = '#f5be41';
      ctx.font = '700 26px "JetBrains Mono", monospace';
      ctx.fillText(p.subtitle, cx + cw / 2, cy + 184);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 24px Montserrat, sans-serif';
      drawWrappedTextCentered(ctx, p.desc, cx + cw / 2, cy + 252, cw - 120, 34);

      const mW = (cw - 120) / 3;
      p.metrics.forEach(([mk, mv], mi) => {
        const mx = cx + 36 + mi * (mW + 24);
        const my = cy + 372;
        ctx.fillStyle = '#181d26';
        roundRect(ctx, mx, my, mW, 114, 14);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText(mk, mx + mW / 2, my + 42);
        ctx.fillStyle = '#f5be41';
        ctx.font = '800 26px Montserrat, sans-serif';
        ctx.fillText(mv, mx + mW / 2, my + 86);
      });
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = activeIdx === 0 ? '#eb8e83' : activeIdx === 1 ? '#13223b' : '#122b26';
      roundRect(ctx, cx, cy, cw, ch - 102, 16);
      ctx.fill();

      const darkTxt = activeIdx === 0;
      ctx.fillStyle = darkTxt ? '#231115' : '#f5be41';
      ctx.font = '900 54px Montserrat, sans-serif';
      ctx.fillText(`${p.num} · ${p.title}`, cx + 38, cy + 88);

      ctx.fillStyle = darkTxt ? '#3a1d22' : '#e2e8f0';
      ctx.font = '600 25px Montserrat, sans-serif';
      drawWrappedText(ctx, p.desc, cx + 38, cy + 144, cw - 76, 36);

      ctx.fillStyle = darkTxt ? 'rgba(30, 16, 20, 0.14)' : 'rgba(125, 211, 252, 0.14)';
      roundRect(ctx, cx + 38, cy + 244, cw - 76, 52, 10);
      ctx.fill();
      ctx.fillStyle = darkTxt ? '#1e1014' : '#7dd3fc';
      ctx.font = '700 23px "JetBrains Mono", monospace';
      ctx.fillText(p.stack, cx + 56, cy + 278);

      // Key project highlights card (replaces raw code snippet block)
      ctx.fillStyle = darkTxt ? 'rgba(255, 255, 255, 0.56)' : 'rgba(15, 23, 42, 0.72)';
      roundRect(ctx, cx + 38, cy + 314, cw - 76, 198, 14);
      ctx.fill();
      ctx.fillStyle = darkTxt ? '#7f1d1d' : '#f5be41';
      ctx.font = '800 18px "JetBrains Mono", monospace';
      ctx.fillText('KEY HIGHLIGHTS', cx + 62, cy + 348);
      ctx.fillStyle = darkTxt ? '#1e1014' : '#e2e8f0';
      ctx.font = '600 23px Montserrat, sans-serif';
      p.highlights.forEach((line, li) => {
        ctx.fillText(line, cx + 62, cy + 392 + li * 44);
      });
    }

    // Bottom interactive toolbar inside Projects window
    const btnY = cy + ch - 82;
    const tabW = 240;
    projects.forEach((proj, pi) => {
      const bx = cx + pi * (tabW + 16);
      const isAct = pi === activeIdx;
      ctx.fillStyle = isAct ? '#0078d7' : '#cbd5e1';
      roundRect(ctx, bx, btnY, tabW, 72, 12);
      ctx.fill();
      ctx.fillStyle = isAct ? '#ffffff' : '#1e293b';
      ctx.font = '800 22px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${proj.num} · ${proj.title.split(' ')[0]}`, bx + tabW / 2, btnY + 45);
      registerHitRect(bx, btnY, tabW, 72, { type: 'proj', index: pi });
    });

    const modeX = cx + 3 * (tabW + 16) + 20;
    const modeW = cw - (modeX - cx);
    ctx.fillStyle = '#0f172a';
    roundRect(ctx, modeX, btnY, modeW, 72, 12);
    ctx.fill();
    ctx.fillStyle = '#f5be41';
    ctx.font = '800 22px Montserrat, sans-serif';
    ctx.fillText(viewMode === 'workspace' ? 'SHOWCASE BANNER ⇄' : '← OVERVIEW VIEW ⇄', modeX + modeW / 2, btnY + 45);
    ctx.textAlign = 'left';
    registerHitRect(modeX, btnY, modeW, 72, { type: 'mode' });
  }

  function drawVsCodeWindow(cx, cy, cw, ch) {
    ctx.fillStyle = '#0d1321';
    roundRect(ctx, cx, cy, cw, ch, 12);
    ctx.fill();

    ctx.fillStyle = '#151f32';
    ctx.fillRect(cx + 12, cy + 16, 250, ch - 32);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('EXPLORER', cx + 32, cy + 52);
    ['▾ src/', '  main.js ●', '  textures.js', '  audio.js', '▾ blender/', '  build_room.py'].forEach((f, i) => {
      ctx.fillStyle = i === 1 ? '#f5be41' : '#cbd5e1';
      ctx.fillText(f, cx + 28, cy + 96 + i * 42);
    });

    const codeX = cx + 290;
    const lines = [
      ['// Isometric Room Windows OS Renderer', '#64748b'],
      ["import * as THREE from 'three';", '#c084fc'],
      ['const scene = new THREE.Scene();', '#38bdf8'],
      ['export function focusMonitor(mesh) {', '#f5be41'],
      ['  const frame = getPlaneWorldFrame(mesh);', '#e2e8f0'],
      ['  camera.lookAt(frame.center);', '#4ade80'],
      ['}', '#e2e8f0']
    ];
    ctx.font = '600 24px "JetBrains Mono", monospace';
    lines.forEach(([txt, col], li) => {
      ctx.fillStyle = col;
      ctx.fillText(txt, codeX, cy + 72 + li * 48);
    });

    const btnY = cy + ch - 82;
    ctx.fillStyle = '#0284c7';
    roundRect(ctx, codeX, btnY, cw - 306, 68, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VIEW COMPILED PROJECTS →', codeX + (cw - 306) / 2, btnY + 42);
    ctx.textAlign = 'left';
    registerHitRect(codeX, btnY, cw - 306, 68, { type: 'app', app: 'projects' });
  }

  function drawTerminalWindow(cx, cy, cw, ch) {
    ctx.fillStyle = '#020617';
    roundRect(ctx, cx, cy, cw, ch, 12);
    ctx.fill();

    const rows = [
      ['Windows PowerShell — C:\\Users\\Aryan\\Portfolio', '#94a3b8'],
      ['PS C:\\Users\\Aryan> npm run dev --aryankawale.me', '#e2e8f0'],
      ['✓ MERN Stack Online · MongoDB + Express + React + Node', '#4ade80'],
      ['✓ Projects: DevDash (AI) · AiChatApp (Gemini) · QuickLog', '#38bdf8'],
      ['✓ Python DSA + LeetCode · BCCA @ Raisoni (8.27 CGPA)', '#f5be41'],
      ['PS C:\\Users\\Aryan> _', '#e2e8f0']
    ];
    ctx.font = '600 23px "JetBrains Mono", monospace';
    rows.forEach(([txt, col], i) => {
      ctx.fillStyle = col;
      ctx.fillText(txt, cx + 28, cy + 62 + i * 52);
    });

    const cmds = [
      ['open about', 'about'],
      ['open resume', 'resume'],
      ['open projects', 'projects']
    ];
    const bw = (cw - 80) / 3;
    const btnY = cy + ch - 84;
    cmds.forEach(([lbl, target], i) => {
      const bx = cx + 24 + i * (bw + 16);
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, bx, btnY, bw, 64, 10);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.font = '700 21px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`> ${lbl}`, bx + bw / 2, btnY + 40);
      ctx.textAlign = 'left';
      registerHitRect(bx, btnY, bw, 64, { type: 'app', app: target });
    });
  }

  function drawBrowserWindow(cx, cy, cw, ch) {
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, cx, cy, cw, 58, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, cx + 16, cy + 10, cw - 32, 38, 18);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.font = '600 21px "JetBrains Mono", monospace';
    ctx.fillText('https://aryankawale.me · github.com/ARYANKAWALE', cx + 40, cy + 36);

    projects.forEach((p, i) => {
      const y = cy + 84 + i * 166;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, cx, y, cw, 144, 12);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#0369a1';
      ctx.font = '800 27px Montserrat, sans-serif';
      ctx.fillText(`${p.num} · ${p.title}`, cx + 26, y + 48);
      ctx.fillStyle = '#1e293b';
      ctx.font = '600 22px Montserrat, sans-serif';
      ctx.fillText(p.subtitle, cx + 26, y + 86);
      ctx.fillStyle = '#0078d7';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText('Click card to launch in Projects →', cx + 26, y + 120);

      registerHitRect(cx, y, cw, 144, { type: 'proj', index: i });
    });
  }

  function drawMusicWindow(cx, cy, cw, ch) {
    const audio = getAudioState();
    ctx.fillStyle = '#0f172a';
    roundRect(ctx, cx, cy, cw, ch, 14);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    roundRect(ctx, cx + 36, cy + 44, 210, 210, 18);
    ctx.fill();
    drawAppGlyph('music', cx + 141, cy + 149, 138);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 40px Montserrat, sans-serif';
    ctx.fillText('Chill Lo-Fi Beats (Default BGM)', cx + 286, cy + 108);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText(audio.bgmOn ? '● PLAYING — RADIO & ROOM BGM' : '○ PAUSED — CLICK PLAY BELOW', cx + 286, cy + 156);

    // Equalizer bar visualization
    for (let b = 0; b < 28; b++) {
      const bh = audio.bgmOn ? 24 + ((b * 37) % 86) : 14;
      ctx.fillStyle = b % 2 === 0 ? '#38bdf8' : '#818cf8';
      roundRect(ctx, cx + 286 + b * 28, cy + 280 - bh, 18, bh, 5);
      ctx.fill();
    }

    const btnY = cy + ch - 96;
    ctx.fillStyle = audio.bgmOn ? '#dc2626' : '#2563eb';
    roundRect(ctx, cx + 36, btnY, cw - 72, 76, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(audio.bgmOn ? '❚❚  PAUSE DEFAULT BGM' : '▶  PLAY DEFAULT BGM', cx + cw / 2, btnY + 47);
    ctx.textAlign = 'left';
    registerHitRect(cx + 36, btnY, cw - 72, 76, { type: 'music_toggle' });
  }

  function drawRecycleWindow(cx, cy, cw, ch) {
    const items = binEmptied
      ? []
      : [
          ['default_cube_v1.blend', '4.2 MB', 'Blender Startup Cube'],
          ['broken_drawer_slide.js', '1.8 MB', 'Replaced with Desk Lamp'],
          ['lowpoly_pot_v1.obj', '6.4 MB', 'Replaced with Monstera GLB'],
          ['loud_arcade_loop.wav', '1.8 MB', 'Replaced with Calm Ambient']
        ];

    if (items.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = '700 30px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('This folder is empty.', cx + cw / 2, cy + ch / 2 - 20);
      ctx.textAlign = 'left';
      return;
    }

    items.forEach(([fname, sz, note], i) => {
      const y = cy + 16 + i * 108;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, cx, y, cw, 88, 10);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 23px "JetBrains Mono", monospace';
      ctx.fillText(fname, cx + 24, y + 40);
      ctx.fillStyle = '#64748b';
      ctx.font = '600 19px Montserrat, sans-serif';
      ctx.fillText(note, cx + 24, y + 70);
      ctx.textAlign = 'right';
      ctx.fillText(sz, cx + cw - 24, y + 52);
      ctx.textAlign = 'left';
    });

    const btnY = cy + ch - 82;
    ctx.fillStyle = '#dc2626';
    roundRect(ctx, cx, btnY, cw, 68, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 23px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY RECYCLE BIN', cx + cw / 2, btnY + 42);
    ctx.textAlign = 'left';
    registerHitRect(cx, btnY, cw, 68, { type: 'empty_bin' });
  }

  function drawStartMenu() {
    if (!startOpen) return;
    const sx = 14;
    const sy = 258;
    const sw = 472;
    const sh = 696;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
    roundRect(ctx, sx, sy, sw, sh, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f5be41';
    ctx.font = '800 22px Montserrat, sans-serif';
    ctx.fillText('INSTALLED APPS', sx + 28, sy + 48);

    apps.forEach((app, i) => {
      const iy = sy + 74 + i * 74;
      ctx.fillStyle = activeApp === app.id ? 'rgba(0, 120, 215, 0.35)' : 'rgba(255, 255, 255, 0.04)';
      roundRect(ctx, sx + 18, iy, sw - 36, 62, 10);
      ctx.fill();
      drawAppGlyph(app.id, sx + 56, iy + 31, 38);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px Montserrat, sans-serif';
      ctx.fillText(app.label, sx + 96, iy + 39);
      registerHitRect(sx + 18, iy, sw - 36, 62, { type: 'app', app: app.id });
    });
  }

  function drawTaskbar() {
    const ty = 964;
    const th = h - ty;
    ctx.fillStyle = 'rgba(12, 19, 32, 0.94)';
    ctx.fillRect(0, ty, w, th);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fillRect(0, ty, w, 2);

    // Windows 10 Start Button (far left)
    ctx.fillStyle = startOpen ? 'rgba(0, 120, 215, 0.4)' : 'transparent';
    ctx.fillRect(0, ty, 94, th);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(30, ty + 24, 15, 15);
    ctx.fillRect(49, ty + 24, 15, 15);
    ctx.fillRect(30, ty + 43, 15, 15);
    ctx.fillRect(49, ty + 43, 15, 15);
    registerHitRect(0, ty, 94, th, { type: 'start' });

    // Search bar pill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    roundRect(ctx, 108, ty + 15, 286, 56, 8);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.font = '600 21px Montserrat, sans-serif';
    ctx.fillText('⌕  Search apps...', 128, ty + 50);
    registerHitRect(108, ty + 15, 286, 56, { type: 'app', app: 'projects' });

    // Pinned taskbar app icons
    apps.forEach((app, idx) => {
      const ix = 418 + idx * 96;
      const isOpen = activeApp === app.id;
      if (isOpen) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(ix, ty + 2, 84, th - 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(ix + 10, h - 6, 64, 6);
      }
      drawAppGlyph(app.id, ix + 42, ty + 42, 46);
      registerHitRect(ix, ty, 84, th, { type: 'app', app: app.id });
    });

    // Right system tray: Desk Exit + Live Local Time & Date
    const deskX = w - 420;
    ctx.fillStyle = '#0f2d52';
    roundRect(ctx, deskX, ty + 14, 146, 58, 10);
    ctx.fill();
    ctx.fillStyle = '#f5be41';
    ctx.font = '800 22px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DESK', deskX + 73, ty + 51);
    registerHitRect(deskX, ty + 14, 146, 58, { type: 'desk' });

    const clockInfo = getLocalClockStrings();
    lastClockKey = clockInfo.key;
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 25px "JetBrains Mono", monospace';
    ctx.fillText(clockInfo.timeStr, w - 134, ty + 38);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillText(clockInfo.dateStr, w - 134, ty + 68);
    ctx.textAlign = 'left';
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hitRegions = [];
    drawWindowsWallpaper();
    drawDesktopIcons();
    drawAppWindow();
    drawStartMenu();
    drawTaskbar();
    tex.needsUpdate = true;
  }

  function tickClock() {
    const info = getLocalClockStrings();
    if (info.key !== lastClockKey) {
      render();
    }
  }

  function renderProject(index = activeIdx, mode = viewMode) {
    activeIdx = index;
    viewMode = mode;
    activeApp = 'projects';
    startOpen = false;
    render();
  }

  function openApp(appId) {
    activeApp = appId;
    startOpen = false;
    render();
  }

  function handleScreenClick(uv) {
    if (!uv) return null;
    for (let i = hitRegions.length - 1; i >= 0; i--) {
      const r = hitRegions[i];
      if (uv.x >= r.u0 && uv.x <= r.u1 && uv.y >= r.v0 && uv.y <= r.v1) {
        return r;
      }
    }
    return null;
  }

  render();
  return {
    tex,
    render,
    tickClock,
    renderProject,
    openApp,
    closeWindow: () => {
      activeApp = null;
      startOpen = false;
      render();
    },
    toggleMaximize: () => {
      windowMaximized = !windowMaximized;
      render();
    },
    toggleStart: () => {
      startOpen = !startOpen;
      render();
    },
    toggleMode: () => {
      viewMode = viewMode === 'workspace' ? 'showcase' : 'workspace';
      activeApp = 'projects';
      render();
    },
    emptyBin: () => {
      binEmptied = true;
      render();
    },
    handleScreenClick,
    getActiveIndex: () => activeIdx,
    getActiveApp: () => activeApp
  };
}

/**
 * Creates a crisp static IDE display texture showing readable JavaScript code on the turned-on laptop.
 */
export function createLaptopCodeTexture() {
  const w = 2048;
  const h = 1152;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep VS Code-style dark glowing IDE background
  ctx.fillStyle = '#0d1321';
  ctx.fillRect(0, 0, w, h);

  // Subtle top bar + file tab
  ctx.fillStyle = '#151f32';
  ctx.fillRect(0, 0, w, 74);
  ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(46 + i * 38, 37, 11, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#0d1321';
  roundRect(ctx, 210, 12, 430, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#f5be41';
  ctx.font = '800 28px "JetBrains Mono", monospace';
  ctx.fillText('JS  sceneController.js ●', 240, 52);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText('textures.js', 690, 52);
  ctx.fillText('audioEngine.js', 930, 52);

  // Left Explorer Sidebar
  ctx.fillStyle = '#11192a';
  ctx.fillRect(0, 74, 340, h - 130);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('EXPLORER', 30, 126);
  const files = [
    ['▾ src/', '#cbd5e1'],
    ['  main.js', '#f5be41'],
    ['  textures.js', '#38bdf8'],
    ['  audio.js', '#a78bfa'],
    ['  shaders.js', '#4ade80'],
    ['▾ public/models/', '#cbd5e1'],
    ['  room.glb', '#94a3b8'],
    ['  monitor.glb', '#94a3b8'],
    ['  laptop.glb', '#94a3b8']
  ];
  files.forEach(([fname, col], i) => {
    if (i === 1) {
      ctx.fillStyle = 'rgba(245, 190, 65, 0.14)';
      ctx.fillRect(14, 152 + i * 54, 312, 44);
    }
    ctx.fillStyle = col;
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText(fname, 28, 182 + i * 54);
  });

  // JavaScript Code Canvas (high contrast tokens, large crisp font visible from isometric distance)
  const codeLines = [
    [['import ', '#c084fc'], ['* as ', '#e2e8f0'], ['THREE ', '#f5be41'], ['from ', '#c084fc'], ["'three';", '#4ade80']],
    [['import ', '#c084fc'], ['{ GLTFLoader } ', '#e2e8f0'], ['from ', '#c084fc'], ["'three/addons/loaders/GLTFLoader.js';", '#4ade80']],
    [],
    [['export async function ', '#c084fc'], ['initIsometricRoom', '#38bdf8'], ['(canvas) {', '#e2e8f0']],
    [['  const ', '#c084fc'], ['scene ', '#f8fafc'], ['= ', '#38bdf8'], ['new ', '#c084fc'], ['THREE.Scene();', '#f5be41']],
    [['  const ', '#c084fc'], ['renderer ', '#f8fafc'], ['= ', '#38bdf8'], ['new ', '#c084fc'], ['THREE.WebGLRenderer({ canvas });', '#f5be41']],
    [],
    [['  const ', '#c084fc'], ['models ', '#f8fafc'], ['= await ', '#c084fc'], ['loadSceneAssets([', '#38bdf8']],
    [['    ', '#e2e8f0'], ["'/models/room.glb',", '#4ade80'], [" '/models/monitor.glb'", '#4ade80']],
    [['  ]);', '#e2e8f0']],
    [],
    [['  function ', '#c084fc'], ['animate', '#38bdf8'], ['(dt) {', '#e2e8f0']],
    [['    controls.', '#f8fafc'], ['update();', '#38bdf8']],
    [['    arcade.', '#f8fafc'], ['tick(dt);', '#38bdf8'], [' // 60 FPS WebGL Loop', '#64748b']],
    [['    renderer.', '#f8fafc'], ['render(scene, camera);', '#38bdf8']],
    [['  }', '#e2e8f0']],
    [['  return ', '#c084fc'], ['animate();', '#f5be41']],
    [['}', '#e2e8f0']]
  ];

  const codeStartX = 430;
  const lineStartY = 148;
  const lineH = 51;
  ctx.font = '600 32px "JetBrains Mono", monospace';
  codeLines.forEach((tokens, li) => {
    const y = lineStartY + li * lineH;
    // Line number gutter
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'right';
    ctx.fillText(String(li + 1), 404, y);
    ctx.textAlign = 'left';

    let cx = codeStartX;
    tokens.forEach(([txt, color]) => {
      ctx.fillStyle = color;
      ctx.fillText(txt, cx, y);
      cx += ctx.measureText(txt).width;
    });
  });

  // Right Mini Preview Accent Panel (glowing JS badge)
  ctx.fillStyle = '#172338';
  roundRect(ctx, w - 210, 118, 170, 82, 16);
  ctx.fill();
  ctx.fillStyle = '#f5be41';
  ctx.font = '900 38px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('{ JS }', w - 125, 172);
  ctx.textAlign = 'left';

  // Bottom VS Code blue status bar
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, h - 56, w, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('⎇ main*   JavaScript   Ln 17, Col 22   Spaces: 2   UTF-8   ✓ Prettier', 32, h - 19);

  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Creates a glowing Retro Arcade header marquee texture.
 */
export function createArcadeMarqueeTexture() {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Modern-retro matte charcoal marquee with subtle lavender-indigo neon accent
  ctx.fillStyle = '#111420';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(139, 92, 246, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 42px Inter, Montserrat, sans-serif';
  ctx.fillText('SNAKE QUEST', w / 2, 86);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('MINI ARCADE · PRESS PLAY', w / 2, 124);

  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates an animated & playable Retro Arcade CRT CanvasTexture (Snake game + idle screen).
 */
export function createArcadeController(onScoreChange, sfx = null) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  let mode = 'idle'; // 'idle' | 'playing' | 'gameover'
  const cols = 16;
  const rows = 14;
  const padX = 24;
  const topY = 58;
  const cell = (size - padX * 2) / cols; // 29px
  const arenaH = rows * cell;

  let snake = [
    { x: 6, y: 7 },
    { x: 5, y: 7 },
    { x: 4, y: 7 }
  ];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 11, y: 7 };
  let score = 0;
  let highScore = 9850;
  let stepAcc = 0;
  let animAcc = 0;
  let eatFlash = 0;

  function spawnFood() {
    let fx, fy;
    let tries = 0;
    do {
      fx = Math.floor(Math.random() * cols);
      fy = Math.floor(Math.random() * rows);
      tries++;
    } while (snake.some((s) => s.x === fx && s.y === fy) && tries < 80);
    food = { x: fx, y: fy };
  }

  function startGame(initialDir = null) {
    mode = 'playing';
    snake = [
      { x: 6, y: 7 },
      { x: 5, y: 7 },
      { x: 4, y: 7 }
    ];
    const d = initialDir && !(initialDir.x === -1 && initialDir.y === 0) ? initialDir : { x: 1, y: 0 };
    dir = { ...d };
    nextDir = { ...d };
    score = 0;
    stepAcc = 0;
    eatFlash = 0;
    spawnFood();
    onScoreChange?.(score);
    draw();
  }

  function setDirection(dx, dy) {
    if (mode !== 'playing') {
      startGame({ x: dx, y: dy });
      sfx?.onTurn?.();
      return;
    }
    if (dx === -dir.x && dy === -dir.y) return;
    if (nextDir.x !== dx || nextDir.y !== dy) sfx?.onTurn?.();
    nextDir = { x: dx, y: dy };
  }

  function drawScanlines() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    for (let y = 0; y < size; y += 6) {
      ctx.fillRect(0, y, size, 2);
    }
    const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.3, size / 2, size / 2, size * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, size, size);
  }

  function draw() {
    ctx.fillStyle = '#061109';
    ctx.fillRect(0, 0, size, size);

    // Top HUD bar (always cleanly visible)
    ctx.fillStyle = '#0a1f10';
    ctx.fillRect(0, 0, size, 48);
    ctx.fillStyle = '#53ea70';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(`SCORE ${String(score).padStart(4, '0')}`, 24, 32);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f5be41';
    ctx.fillText(`HI ${String(highScore).padStart(5, '0')}`, size - 24, 32);
    ctx.textAlign = 'left';

    // Neon Playfield Border
    ctx.strokeStyle = eatFlash > 0 ? '#a7ffc0' : '#26803c';
    ctx.lineWidth = 3;
    ctx.strokeRect(padX - 2, topY - 2, cols * cell + 4, arenaH + 4);

    if (mode === 'idle') {
      ctx.fillStyle = '#53ea70';
      ctx.textAlign = 'center';
      ctx.font = '800 34px "JetBrains Mono", monospace';
      ctx.fillText('SNAKE QUEST', size / 2, 152);

      ctx.fillStyle = '#3bc656';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('> 1P  CLASSIC ARCADE', size / 2, 220);
      ctx.fillText('  ARROWS / WASD / D-PAD', size / 2, 260);

      if (Math.floor(animAcc * 2) % 2 === 0) {
        ctx.fillStyle = '#9effb0';
        ctx.font = '800 22px "JetBrains Mono", monospace';
        ctx.fillText('PRESS SPACE OR CLICK TO PLAY', size / 2, 370);
      }
      ctx.textAlign = 'left';
    } else {
      // Subtle grid lines
      ctx.strokeStyle = '#0c2413';
      ctx.lineWidth = 1;
      for (let c = 1; c < cols; c++) {
        ctx.beginPath();
        ctx.moveTo(padX + c * cell, topY);
        ctx.lineTo(padX + c * cell, topY + arenaH);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        ctx.beginPath();
        ctx.moveTo(padX, topY + r * cell);
        ctx.lineTo(padX + cols * cell, topY + r * cell);
        ctx.stroke();
      }

      // Pulsing Apple Food
      const pulse = 1 + Math.sin(animAcc * 8) * 0.12;
      const fx = padX + (food.x + 0.5) * cell;
      const fy = topY + (food.y + 0.5) * cell;
      ctx.fillStyle = '#ff5e5e';
      ctx.beginPath();
      ctx.arc(fx, fy, (cell * 0.36) * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffc1c1';
      ctx.beginPath();
      ctx.arc(fx - 3, fy - 3, cell * 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Snake Segments + Eyes on Head
      snake.forEach((seg, idx) => {
        const sx = padX + seg.x * cell;
        const sy = topY + seg.y * cell;
        ctx.fillStyle = idx === 0 ? '#a9ffba' : idx % 2 === 0 ? '#45d962' : '#35bd50';
        roundRect(ctx, sx + 2, sy + 2, cell - 4, cell - 4, 5);
        ctx.fill();

        if (idx === 0) {
          ctx.fillStyle = '#061109';
          const ex1 = sx + cell * 0.5 + dir.x * 4 - dir.y * 5;
          const ey1 = sy + cell * 0.5 + dir.y * 4 + dir.x * 5;
          const ex2 = sx + cell * 0.5 + dir.x * 4 + dir.y * 5;
          const ey2 = sy + cell * 0.5 + dir.y * 4 - dir.x * 5;
          ctx.fillRect(ex1 - 2, ey1 - 2, 4, 4);
          ctx.fillRect(ex2 - 2, ey2 - 2, 4, 4);
        }
      });

      if (mode === 'gameover') {
        ctx.fillStyle = 'rgba(4, 12, 6, 0.84)';
        ctx.fillRect(58, 178, size - 116, 174);
        ctx.strokeStyle = '#53ea70';
        ctx.lineWidth = 3;
        ctx.strokeRect(58, 178, size - 116, 174);

        ctx.fillStyle = '#ff7b7b';
        ctx.textAlign = 'center';
        ctx.font = '800 36px "JetBrains Mono", monospace';
        ctx.fillText('GAME OVER', size / 2, 240);

        ctx.fillStyle = '#f5be41';
        ctx.font = '700 20px "JetBrains Mono", monospace';
        ctx.fillText(`FINAL SCORE: ${score}`, size / 2, 280);

        ctx.fillStyle = '#7bf592';
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText('SPACE / CLICK TO RETRY', size / 2, 322);
        ctx.textAlign = 'left';
      }
    }

    drawScanlines();
    texture.needsUpdate = true;
  }

  function update(dt) {
    animAcc += dt;
    if (eatFlash > 0) eatFlash = Math.max(0, eatFlash - dt);

    if (mode === 'idle') {
      if (Math.floor((animAcc - dt) * 2) !== Math.floor(animAcc * 2)) {
        draw();
      }
      return;
    }

    if (mode !== 'playing') return;

    stepAcc += dt;
    const stepInterval = Math.max(0.085, 0.145 - Math.floor(score / 400) * 0.01);
    if (stepAcc < stepInterval) {
      draw(); // Keep food pulse smooth
      return;
    }
    stepAcc = 0;

    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (
      head.x < 0 ||
      head.x >= cols ||
      head.y < 0 ||
      head.y >= rows ||
      snake.some((s) => s.x === head.x && s.y === head.y)
    ) {
      mode = 'gameover';
      sfx?.onGameOver?.();
      draw();
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 100;
      if (score > highScore) highScore = score;
      eatFlash = 0.25;
      sfx?.onEat?.();
      onScoreChange?.(score);
      spawnFood();
    } else {
      snake.pop();
    }
    draw();
  }

  draw();
  return { texture, startGame, setDirection, update, getMode: () => mode };
}

/**
 * Generates Cinema Clapperboard face texture.
 */
export function createClapperboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 256, 256);

  // Diagonal white stripes at top
  ctx.fillStyle = '#f1f5f9';
  for (let i = -1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 48, 0);
    ctx.lineTo(i * 48 + 24, 0);
    ctx.lineTo(i * 48 + 4, 48);
    ctx.lineTo(i * 48 - 20, 48);
    ctx.closePath();
    ctx.fill();
  }

  // Slate lines
  ctx.strokeStyle = '#d1d5db';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(16, 84);
  ctx.lineTo(240, 84);
  ctx.moveTo(16, 134);
  ctx.lineTo(240, 134);
  ctx.moveTo(16, 184);
  ctx.lineTo(240, 184);
  ctx.moveTo(128, 134);
  ctx.lineTo(128, 240);
  ctx.stroke();

  ctx.fillStyle = '#e5e7eb';
  ctx.font = '700 20px Montserrat, sans-serif';
  ctx.fillText('PROD.', 20, 76);
  ctx.fillText('SCENE', 20, 126);
  ctx.fillText('TAKE', 20, 176);
  ctx.fillText('CAM', 138, 176);

  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawWrappedTextCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'center';
  drawWrappedText(ctx, text, cx, y, maxWidth, lineHeight);
  ctx.textAlign = prevAlign;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Creates a crisp matte charcoal perforated Pegboard CanvasTexture.
 */
export function createPegboardTexture() {
  const w = 512;
  const h = 400;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1d222c';
  ctx.fillRect(0, 0, w, h);

  for (let y = 26; y < h - 18; y += 28) {
    for (let x = 26; x < w - 18; x += 28) {
      ctx.fillStyle = '#090c12';
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.arc(x, y + 1.2, 4.0, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Real-time Desk Digital Clock texture updating every second cleanly.
 */
export function createDigitalClockController() {
  const w = 512;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;

  let lastKey = '';
  function tick(modeLabel = 'SUNSET') {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = now.getSeconds();
    const key = `${hh}:${mm}:${ss}:${modeLabel}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#070910';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    const colon = ss % 2 === 0 ? ':' : ' ';
    ctx.fillStyle = '#fcd39d';
    ctx.font = '700 84px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${hh}${colon}${mm}`, 215, 114);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText(`:${String(ss).padStart(2, '0')}`, 388, 108);

    ctx.fillStyle = '#a5b4fc';
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText(modeLabel.toUpperCase(), 388, 146);

    const dayStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    ctx.fillStyle = '#64748b';
    ctx.font = '600 20px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(dayStr.toUpperCase(), 34, 158);

    texture.needsUpdate = true;
  }

  tick('SUNSET');
  return { texture, tick };
}

/**
 * Generates crisp Smartphone lock/contact screen texture.
 */
export function createPhoneScreenTexture() {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(0.5, '#312e81');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  roundRect(ctx, 22, 130, w - 44, 210, 24);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 28px Inter, sans-serif';
  ctx.fillText('CONTACT ME', w / 2, 198);

  ctx.fillStyle = '#c4b5fd';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('Aryan Kawale', w / 2, 244);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('Tap to Message', w / 2, 294);

  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates crisp miniature printed Resume PDF texture on the desk document.
 */
export function createResumeDocTexture() {
  const w = 512;
  const h = 660;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, 96);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px Inter, sans-serif';
  ctx.fillText('ARYAN KAWALE', 32, 48);
  ctx.fillStyle = '#93c5fd';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('RESUME.PDF · DOWNLOAD READY', 32, 76);

  ctx.fillStyle = '#334155';
  ctx.font = '700 18px Inter, sans-serif';
  ctx.fillText('EDUCATION · BCCA (8.27 CGPA)', 32, 152);
  ctx.fillText('MERN + PYTHON DSA PROJECTS', 32, 278);

  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(32, 174 + i * 20, 420 - i * 35, 10);
    ctx.fillRect(32, 300 + i * 20, 430 - i * 25, 10);
    ctx.fillRect(32, 424 + i * 20, 390 - i * 20, 10);
  }

  ctx.fillStyle = '#2563eb';
  roundRect(ctx, 32, 540, w - 64, 72, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CLICK TO DOWNLOAD PDF', w / 2, 584);

  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
