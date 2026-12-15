// Three hand-painted postcard scenes. Each scene is drawn from a parameter
// object P; the right-hand picture uses P with a handful of values changed,
// and those changed spots are exactly the differences to find. All scatter
// decoration comes from fixed seeds so both pictures match everywhere else.
import { rng, INK, rr, circ, ell, poly, line, grad, cloud, bird, tree, speckles, cat, glow, grain, vignette } from './art.js';

export const PW = 600, PH = 500;

/* ------------------------------------------------------------------ harbor */
const harborWaves = (() => { const r = rng(11), o = []; for (let i = 0; i < 90; i++) o.push([r() * 600, 338 + r() * 118, 8 + r() * 22, r()]); return o; })();
const harborSparkle = speckles(12, 60, 470, 405, 90, 62, ['rgba(255,214,150,0.8)', 'rgba(255,240,200,0.9)'], 1, 2.4);

function house(c, x, y, w, h, wall, roof, litSeed, darkWindow) {
  c.fillStyle = wall; c.fillRect(x, y, w, h);
  c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, y, w, h);
  poly(c, [[x - 6, y + 2], [x + w / 2, y - 30], [x + w + 6, y + 2]], roof, INK);
  c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(x + w - 9, y, 9, h);
  const r = rng(litSeed);
  for (let row = 0; row < 2; row++) for (let col = 0; col < 2; col++) {
    const wx = x + 10 + col * (w - 34), wy = y + 14 + row * 34;
    const lit = r() > 0.42 && !(darkWindow && row === 0 && col === 1);
    c.fillStyle = lit ? '#ffd98a' : '#3d4a6b'; rr(c, wx, wy, 15, 20, 3); c.fill();
    c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
    line(c, wx + 7.5, wy, wx + 7.5, wy + 20, INK, 1.2);
    if (lit) glow(c, wx + 7, wy + 10, 17, 'rgba(255,200,110,0.30)');
  }
  c.fillStyle = '#5b3a4a'; rr(c, x + w / 2 - 8, y + h - 30, 16, 30, 6); c.fill(); c.strokeStyle = INK; c.stroke();
  circ(c, x + w / 2 + 4, y + h - 15, 2, '#ffd166');
}

function sailboat(c, x, y, s, hull, sail, stripe) {
  ell(c, x, y + 26 * s, 52 * s, 7 * s, 'rgba(20,40,80,0.35)');
  line(c, x, y - 78 * s, x, y + 14 * s, '#5b4030', 4 * s);
  poly(c, [[x + 4 * s, y - 74 * s], [x + 4 * s, y + 8 * s], [x + 44 * s, y + 8 * s]], sail, INK);
  poly(c, [[x - 4 * s, y - 66 * s], [x - 4 * s, y + 8 * s], [x - 34 * s, y + 8 * s]], '#fdf6e3', INK);
  poly(c, [[x + 4 * s, y - 40 * s], [x + 4 * s, y - 18 * s], [x + 28 * s, y - 18 * s], [x + 16 * s, y - 40 * s]], stripe);
  poly(c, [[x, y - 80 * s], [x + 20 * s, y - 74 * s], [x, y - 67 * s]], '#e4572e', INK);
  poly(c, [[x - 48 * s, y + 10 * s], [x + 50 * s, y + 10 * s], [x + 36 * s, y + 28 * s], [x - 34 * s, y + 28 * s]], hull, INK);
  line(c, x - 44 * s, y + 17 * s, x + 46 * s, y + 17 * s, 'rgba(255,255,255,0.55)', 3 * s);
  for (let i = -2; i <= 2; i++) circ(c, x + i * 17 * s, y + 21 * s, 3.4 * s, '#ffe9a8', INK);
}

function drawHarbor(c, P, t) {
  grad(c, 0, 0, PW, 335, [[0, '#7fb2e5'], [0.45, '#c9d9f2'], [0.78, '#f7cfa0'], [1, '#f9b98a']]);
  glow(c, 472, 88, 95, 'rgba(255,190,110,0.55)');
  circ(c, 472, 88, P.sunR, P.sun, 'rgba(230,140,60,0.6)');
  cloud(c, 120, 66, 0.95); cloud(c, 318, 44, 0.7); cloud(c, 520, 150, 0.62, '#fff3e0');
  cloud(c, 205, 122, 0.55, '#fdeeda');
  const birdAt = [[168, 62], [205, 48], [240, 70], [392, 58], [425, 42]];
  birdAt.slice(0, P.birds).forEach(([x, y], i) => bird(c, x, y + Math.sin(t / 700 + i) * 2, 0.9));
  poly(c, [[0, 318], [0, 262], [70, 238], [150, 272], [205, 318]], '#7d8fb8');
  poly(c, [[600, 318], [600, 252], [528, 232], [462, 276], [420, 318]], '#8d9cc0');
  poly(c, [[0, 318], [0, 288], [90, 268], [170, 318]], 'rgba(90,105,150,0.65)');
  poly(c, [[28, 342], [52, 306], [104, 306], [128, 342]], '#5d5a72', INK);
  poly(c, [[52, 322], [66, 300], [88, 322]], 'rgba(255,255,255,0.18)');
  for (let i = 0; i < 4; i++) {
    const y = 196 + i * 28, wTop = 17 + i * 2.4;
    poly(c, [[78 - wTop, y + 28], [78 - wTop + 2.4, y], [78 + wTop - 2.4, y], [78 + wTop, y + 28]],
      i % 2 ? '#fdf6e3' : P.lightStripe, INK);
  }
  c.fillStyle = '#3a3244'; c.fillRect(60, 182, 36, 15); c.strokeStyle = INK; c.strokeRect(60, 182, 36, 15);
  glow(c, 78, 172, 42, 'rgba(255,220,140,0.65)');
  circ(c, 78, 172, 10, '#ffe9a8', INK);
  poly(c, [[58, 164], [78, 144], [98, 164]], '#b23a48', INK);
  c.fillStyle = '#3d4a6b'; rr(c, 71, 238, 14, 18, 6); c.fill(); c.strokeStyle = INK; c.stroke();
  house(c, 150, 252, 66, 82, '#f2d5a7', '#b23a48', 21, false);
  house(c, 222, 238, 72, 96, '#f6e7c8', P.roofMid, 22, false);
  house(c, 300, 256, 62, 78, '#eec9b8', '#7a4a63', 23, false);
  house(c, 368, 244, 70, 90, '#dfe8d8', '#3f6d6a', 24, P.darkWindow);
  house(c, 444, 258, 64, 76, '#f2d5a7', '#b23a48', 25, false);
  house(c, 512, 248, 66, 86, '#e8d8f0', '#5b4a8a', 26, false);
  line(c, 140, 330, 140, 286, '#5b4030', 4); line(c, 586, 330, 586, 286, '#5b4030', 4);
  const flagCols = ['#e4572e', '#ffd166', '#2a9d8f', '#ef476f', '#118ab2'];
  for (let i = 0; i < 16; i++) {
    const x = 148 + i * 27.5, y = 288 + Math.sin((i / 15) * Math.PI) * 13;
    poly(c, [[x, y], [x + 15, y + 1], [x + 7, y + 15]], flagCols[i % 5]);
  }
  c.beginPath(); c.moveTo(140, 288); c.quadraticCurveTo(363, 318, 586, 288);
  c.strokeStyle = 'rgba(43,32,54,0.6)'; c.lineWidth = 1.6; c.stroke();
  grad(c, 0, 332, PW, 168, [[0, '#f2a97e'], [0.18, '#5e8fc4'], [0.6, '#3a6ea8'], [1, '#2c558c']]);
  for (const [x, y, w, ph] of harborWaves) {
    const bob = Math.sin(t / 900 + ph * 9) * 1.6;
    line(c, x, y + bob, x + w, y + bob, ph > 0.72 ? 'rgba(255,220,170,0.75)' : 'rgba(210,232,255,0.5)', 2.2);
  }
  for (const [x, y, r, col] of harborSparkle) circ(c, x, y, r, col);
  sailboat(c, 292, 392, 1.05, '#8a3b4a', '#fdf6e3', P.sailStripe);
  sailboat(c, 492, 368, 0.62, '#2a6d8f', '#ffe9c9', '#2a9d8f');
  ell(c, 158, 428, 46, 6, 'rgba(20,40,80,0.35)');
  poly(c, [[116, 404], [202, 404], [188, 426], [130, 426]], '#6d8f5a', INK);
  line(c, 122, 412, 196, 412, 'rgba(255,255,255,0.5)', 3);
  line(c, 196, 404, 196, 378, '#5b4030', 3);
  glow(c, 196, 372, 26, 'rgba(255,210,120,0.7)');
  circ(c, 196, 372, 6, '#ffe9a8', INK);
  line(c, 140, 400, 118, 382, '#8a6544', 4); ell(c, 114, 378, 9, 4, '#a87c50', -0.7);
  grad(c, 0, 452, PW, 48, [[0, '#9a6b48'], [1, '#75502f']]);
  for (let x = 0; x < PW; x += 46) line(c, x, 452, x - 8, 500, 'rgba(60,38,20,0.55)', 2.4);
  line(c, 0, 452, PW, 452, '#5b3d24', 4);
  const crate = (x, y, s) => {
    c.fillStyle = '#b07d4f'; c.fillRect(x, y, 40 * s, 34 * s);
    c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, y, 40 * s, 34 * s);
    line(c, x, y, x + 40 * s, y + 34 * s, 'rgba(90,58,30,0.7)', 2.4);
    line(c, x + 40 * s, y, x, y + 34 * s, 'rgba(90,58,30,0.7)', 2.4);
  };
  crate(34, 420, 1); crate(66, 428, 0.8); crate(46, 390, 0.72);
  const barrel = (x, y) => {
    poly(c, [[x, y], [x + 30, y], [x + 34, y + 20], [x + 30, y + 40], [x, y + 40], [x - 4, y + 20]], '#8a5a3a', INK);
    line(c, x - 3, y + 11, x + 33, y + 11, '#4a3a52', 3.4);
    line(c, x - 3, y + 29, x + 33, y + 29, '#4a3a52', 3.4);
  };
  barrel(120, 424); barrel(152, 430);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(400, 472 - i * 4, 26 - i * 5, 8 - i, 0, 0, Math.PI * 2); c.strokeStyle = '#c9a86a'; c.lineWidth = 3.4; c.stroke(); }
  poly(c, [[448, 452], [478, 452], [472, 480], [454, 480]], '#7d8fb8', INK);
  ell(c, 463, 452, 15, 4, '#aebfe0');
  line(c, 552, 470, 552, 386, '#33304a', 5);
  glow(c, 552, 376, 44, 'rgba(255,210,120,0.55)');
  poly(c, [[540, 388], [564, 388], [558, 362], [546, 362]], '#ffe9a8', INK);
  poly(c, [[537, 362], [567, 362], [552, 348]], '#33304a', INK);
  if (P.cat) cat(c, 512, 474, 1.05);
  grain(c, 99, PW, PH, 650, 0.045); vignette(c, PW, PH);
}

/* ------------------------------------------------------------------ market */
const cobbles = (() => { const r = rng(31), o = []; for (let i = 0; i < 130; i++) o.push([r() * 600, 408 + r() * 88, 12 + r() * 20, 4 + r() * 5]); return o; })();
const marketStars = speckles(32, 26, 300, 60, 290, 52, ['rgba(255,255,255,0.75)'], 0.8, 1.8);

function stall(c, x, y, w, awningA, awningB, goods) {
  line(c, x + 6, y + 108, x + 6, y + 34, '#6b4632', 6);
  line(c, x + w - 6, y + 108, x + w - 6, y + 34, '#6b4632', 6);
  c.fillStyle = '#8a5a3a'; c.fillRect(x - 4, y + 76, w + 8, 34);
  c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x - 4, y + 76, w + 8, 34);
  line(c, x - 4, y + 88, x + w + 4, y + 88, 'rgba(60,38,20,0.6)', 2);
  goods(c, x, y, w);
  const stripes = 7, sw = (w + 26) / stripes;
  for (let i = 0; i < stripes; i++) {
    c.fillStyle = i % 2 ? awningB : awningA;
    c.beginPath();
    c.moveTo(x - 13 + i * sw, y + 38); c.lineTo(x - 4 + i * sw, y);
    c.lineTo(x - 4 + (i + 1) * sw, y); c.lineTo(x - 13 + (i + 1) * sw, y + 38);
    c.arc(x - 13 + (i + 0.5) * sw, y + 38, sw / 2, 0, Math.PI);
    c.closePath(); c.fill(); c.strokeStyle = 'rgba(43,32,54,0.45)'; c.lineWidth = 1.4; c.stroke();
  }
}

function fruitPile(c, x, y, colA, colB, seed) {
  const r = rng(seed);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) {
    const fx = x + i * 17 + row * 8.5 + (r() - 0.5) * 3, fy = y - row * 13;
    circ(c, fx, fy, 9, (i + row) % 2 ? colA : colB, 'rgba(43,32,54,0.35)');
    circ(c, fx - 3, fy - 3, 2.6, 'rgba(255,255,255,0.55)');
  }
  ell(c, x + 42, y - 34, 7, 3.4, '#4a7c59', -0.5);
}

function drawMarket(c, P, t) {
  grad(c, 0, 0, PW, 300, [[0, '#2e3a6e'], [0.55, '#6a5a9e'], [0.85, '#e88ca0'], [1, '#f7b98a']]);
  for (const [x, y, r, col] of marketStars) circ(c, x, y, r, col);
  circ(c, 64, 58, 20, '#f6ecd2'); circ(c, 74, 52, 17, '#39457a');
  cloud(c, 470, 56, 0.66, 'rgba(250,225,235,0.9)', 'rgba(120,90,150,0.35)');
  cloud(c, 180, 92, 0.5, 'rgba(250,225,235,0.85)', 'rgba(120,90,150,0.3)');
  c.fillStyle = '#cbb7a0'; c.fillRect(262, 128, 76, 196);
  c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(262, 128, 76, 196);
  c.fillStyle = 'rgba(0,0,0,0.13)'; c.fillRect(322, 128, 16, 196);
  poly(c, [[252, 130], [300, 62], [348, 130]], '#5b4a8a', INK);
  line(c, 300, 62, 300, 40, '#33304a', 3);
  poly(c, [[300, 40], [322, 46], [300, 53]], '#ef476f', INK);
  circ(c, 300, 168, 30, '#fdf6e3', INK);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 300 + Math.cos(a) * 21, 168 + Math.sin(a) * 21, 300 + Math.cos(a) * 25, 168 + Math.sin(a) * 25, INK, 2);
  }
  const hourA = (P.clockHour / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (P.clockMin / 60) * Math.PI * 2 - Math.PI / 2;
  line(c, 300, 168, 300 + Math.cos(hourA) * 14, 168 + Math.sin(hourA) * 14, '#2b2036', 4.4);
  line(c, 300, 168, 300 + Math.cos(minA) * 21, 168 + Math.sin(minA) * 21, '#2b2036', 3);
  circ(c, 300, 168, 3.6, '#b23a48');
  c.fillStyle = '#ffd98a'; rr(c, 288, 224, 24, 38, 11); c.fill(); c.strokeStyle = INK; c.stroke();
  glow(c, 300, 243, 30, 'rgba(255,200,110,0.35)');
  const building = (x, w, wall, roof, seed) => {
    c.fillStyle = wall; c.fillRect(x, 168, w, 158); c.strokeStyle = INK; c.strokeRect(x, 168, w, 158);
    poly(c, [[x - 7, 170], [x + w / 2, 122], [x + w + 7, 170]], roof, INK);
    const r = rng(seed);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const wx = x + 14 + col * ((w - 40) / 2), wy = 188 + row * 44, lit = r() > 0.35;
      c.fillStyle = lit ? '#ffd98a' : '#3d4a6b'; rr(c, wx, wy, 17, 24, 3); c.fill();
      c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
      if (lit) glow(c, wx + 8, wy + 12, 18, 'rgba(255,200,110,0.28)');
      c.fillStyle = '#a63d50'; c.fillRect(wx - 2, wy + 24, 21, 6);
      circ(c, wx + 3, wy + 23, 3, '#ef476f'); circ(c, wx + 10, wy + 22, 3, '#ffd166'); circ(c, wx + 16, wy + 23, 3, '#ef476f');
    }
  };
  building(8, 150, '#e8c39a', '#8a3b4a', 41);
  building(442, 150, '#d8c8e8', '#3f5a7a', 42);
  building(160, 96, '#f0dcc0', '#7a4a63', 43);
  building(344, 94, '#f6e7c8', '#3f6d6a', 44);
  if (P.roofCat) cat(c, 516, 138, 0.95, '#2e2a3a', '#ffd166');
  const festoon = (x1, y1, x2, y2, sag, seed, deadAt) => {
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
    c.strokeStyle = 'rgba(30,24,48,0.8)'; c.lineWidth = 1.8; c.stroke();
    const cols = ['#ffd166', '#ef476f', '#7fe0d4', '#ffb35c'];
    for (let i = 1; i < 11; i++) {
      const u = i / 11;
      const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
      const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
      line(c, x, y, x, y + 7, 'rgba(30,24,48,0.8)', 1.6);
      if (i === deadAt) { circ(c, x, y + 12, 4.6, '#5a5470', INK); continue; }
      glow(c, x, y + 12, 15, 'rgba(255,210,130,0.5)');
      circ(c, x, y + 12, 4.6, cols[(i + seed) % 4], 'rgba(43,32,54,0.4)');
    }
  };
  festoon(16, 196, 262, 150, 66, 0, P.deadBulb);
  festoon(338, 150, 586, 196, 66, 2, -1);
  festoon(90, 250, 510, 250, 52, 1, -1);
  grad(c, 0, 326, PW, 174, [[0, '#8d7fa8'], [0.4, '#6f6196'], [1, '#4c4170']]);
  for (const [x, y, w, h] of cobbles) ell(c, x, y, w, h, 'rgba(255,235,220,0.10)');
  ell(c, 300, 452, 210, 34, 'rgba(255,190,140,0.14)');
  ell(c, 300, 440, 86, 20, '#5a5470');
  ell(c, 300, 434, 86, 20, '#9aa3c4');
  ell(c, 300, 433, 74, 15, '#7fc4d8');
  for (const [x, y, w] of [[252, 430, 26], [300, 438, 34], [340, 429, 22]]) line(c, x, y, x + w, y, 'rgba(255,255,255,0.65)', 2.4);
  c.fillStyle = '#8d94b8'; c.fillRect(292, 386, 16, 48); c.strokeStyle = INK; c.strokeRect(292, 386, 16, 48);
  ell(c, 300, 388, 34, 9, '#9aa3c4'); ell(c, 300, 386, 28, 7, '#7fc4d8');
  circ(c, 300, 372, 8, '#9aa3c4', INK);
  c.strokeStyle = 'rgba(190,235,250,0.85)'; c.lineWidth = 2.4; c.lineCap = 'round';
  for (const dx of [-26, -13, 0, 13, 26]) {
    c.beginPath(); c.moveTo(300, 368);
    c.quadraticCurveTo(300 + dx * 1.5, 352 + Math.abs(dx) * 0.4, 300 + dx * 2.1, 428);
    c.stroke();
  }
  for (let i = 0; i < 7; i++) circ(c, 246 + i * 18, 424 + (i % 2) * 5, 2.2, 'rgba(255,255,255,0.8)');
  stall(c, 26, 300, 150, P.awning, '#fdf6e3', (cc, x, y) => {
    fruitPile(cc, x + 16, y + 66, P.fruitA, P.fruitB, 51);
    fruitPile(cc, x + 92, y + 66, '#7a4a9e', '#9a6ac0', 52);
  });
  stall(c, 424, 300, 150, '#2a9d8f', '#fdf6e3', (cc, x, y) => {
    const jarCols = ['#ffb35c', '#e4572e', '#c94f7c', '#ffd166', '#a63d50'];
    jarCols.forEach((col, i) => {
      const jx = x + 14 + i * 27;
      rr(cc, jx, y + 38, 20, 34, 5); cc.fillStyle = col; cc.fill(); cc.strokeStyle = INK; cc.lineWidth = 1.6; cc.stroke();
      cc.fillStyle = '#8a5a3a'; cc.fillRect(jx + 2, y + 32, 16, 7);
      circ(cc, jx + 6, y + 48, 3, 'rgba(255,255,255,0.55)');
    });
  });
  line(c, 428, 262, 428, 282, '#33304a', 3);
  rr(c, 398, 282, 60, 34, 8); c.fillStyle = P.sign; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  circ(c, 428, 299, 10, '#fdf6e3', INK);
  poly(c, [[422, 304], [428, 292], [434, 304]], '#b23a48');
  const balloons = [[512, 196, '#ef476f'], [540, 182, P.balloon], [566, 200, '#ffd166'], [528, 216, '#2a9d8f'], [556, 228, '#118ab2']];
  for (const [x, y, col] of balloons) {
    c.beginPath(); c.moveTo(538, 292); c.quadraticCurveTo(x + 6, (y + 292) / 2, x, y + 20);
    c.strokeStyle = 'rgba(40,32,60,0.55)'; c.lineWidth = 1.3; c.stroke();
    ell(c, x, y, 17, 21, col); ell(c, x - 6, y - 8, 5, 8, 'rgba(255,255,255,0.5)');
    poly(c, [[x - 4, y + 20], [x + 4, y + 20], [x, y + 27]], col);
  }
  const pigeon = (x, y, s, flip) => {
    ell(c, x, y, 13 * s, 9 * s, '#8d94b8');
    circ(c, x + 11 * s * flip, y - 8 * s, 6 * s, '#6a7a9e');
    poly(c, [[x + 16 * s * flip, y - 8 * s], [x + 22 * s * flip, y - 6 * s], [x + 16 * s * flip, y - 4 * s]], '#ffb35c');
    poly(c, [[x - 12 * s * flip, y - 2 * s], [x - 24 * s * flip, y - 8 * s], [x - 22 * s * flip, y + 4 * s]], '#6a7a9e');
    ell(c, x - 2 * s, y - 3 * s, 8 * s, 5 * s, '#aab3d4', -0.3 * flip);
    circ(c, x + 12 * s * flip, y - 9 * s, 1.5 * s, '#2b2036');
    line(c, x - 3 * s, y + 8 * s, x - 3 * s, y + 13 * s, '#e4572e', 2);
    line(c, x + 4 * s, y + 8 * s, x + 4 * s, y + 13 * s, '#e4572e', 2);
  };
  pigeon(196, 452, 1, 1); pigeon(238, 470, 0.85, -1);
  if (P.pigeon) pigeon(402, 462, 0.95, -1);
  pigeon(448, 446, 0.8, 1);
  c.fillStyle = '#b07d4f'; c.fillRect(196, 428, 42, 34); c.strokeStyle = INK; c.strokeRect(196, 428, 42, 34);
  line(c, 196, 428, 238, 462, 'rgba(90,58,30,0.7)', 2.4); line(c, 238, 428, 196, 462, 'rgba(90,58,30,0.7)', 2.4);
  ell(c, 262, 456, 20, 16, '#c9a86a'); ell(c, 262, 442, 11, 7, '#b08d55');
  c.beginPath(); c.arc(84, 462, 24, 0, Math.PI * 2); c.strokeStyle = '#33304a'; c.lineWidth = 3.4; c.stroke();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; line(c, 84, 462, 84 + Math.cos(a) * 23, 462 + Math.sin(a) * 23, 'rgba(200,205,230,0.8)', 1.4); }
  circ(c, 84, 462, 4, '#33304a');
  grain(c, 98, PW, PH, 650, 0.045); vignette(c, PW, PH);
}

/* ------------------------------------------------------------------ garden */
const gardenStars = speckles(61, 90, 300, 105, 295, 100, ['#ffffff', '#ffe9a8', 'rgba(190,215,255,0.9)'], 0.7, 1.9);
const fireflies = speckles(62, 26, 300, 350, 280, 120, ['rgba(255,240,160,0.95)'], 1.4, 2.6);
const grassTufts = (() => { const r = rng(63), o = []; for (let i = 0; i < 110; i++) o.push([r() * 600, 330 + r() * 165, 5 + r() * 8]); return o; })();

function flowerBed(c, x, y, w, cols, seed) {
  ell(c, x + w / 2, y + 16, w / 2, 20, '#3d6b45');
  ell(c, x + w / 2, y + 12, w / 2 - 6, 16, '#4a7c59');
  const r = rng(seed);
  for (let i = 0; i < 34; i++) {
    const fx = x + 8 + r() * (w - 16), fy = y + r() * 24;
    line(c, fx, fy + 8, fx, fy + 2, '#35603f', 1.8);
    const col = cols[(r() * cols.length) | 0];
    for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; circ(c, fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, 3, col); }
    circ(c, fx, fy, 2.2, '#fff3b0');
  }
}

function lanternPost(c, x, y, s, glass) {
  line(c, x, y, x, y - 58 * s, '#2e2a3a', 4.4 * s);
  glow(c, x, y - 70 * s, 40 * s, 'rgba(255,210,130,0.5)');
  poly(c, [[x - 11 * s, y - 56 * s], [x + 11 * s, y - 56 * s], [x + 8 * s, y - 82 * s], [x - 8 * s, y - 82 * s]], glass, INK);
  poly(c, [[x - 14 * s, y - 82 * s], [x + 14 * s, y - 82 * s], [x, y - 96 * s]], '#2e2a3a', INK);
  circ(c, x, y - 98 * s, 3 * s, '#ffd166');
}

function drawGarden(c, P, t) {
  grad(c, 0, 0, PW, 320, [[0, '#1d2450'], [0.5, '#3a3f7d'], [0.82, '#7a5a9e'], [1, '#c97b8a']]);
  for (const [x, y, r, col] of gardenStars) circ(c, x, y, r, col);
  glow(c, 498, 76, 80, 'rgba(240,235,200,0.4)');
  circ(c, 498, 76, 30, '#f6ecd2', 'rgba(200,190,150,0.7)');
  if (P.crescent) circ(c, 514, 66, 26, '#2a3168');
  else { circ(c, 488, 68, 6, 'rgba(210,198,160,0.8)'); circ(c, 506, 86, 4.4, 'rgba(210,198,160,0.8)'); circ(c, 492, 88, 3.2, 'rgba(210,198,160,0.7)'); }
  cloud(c, 150, 60, 0.8, 'rgba(120,110,180,0.85)', 'rgba(50,45,100,0.5)');
  cloud(c, 360, 110, 0.55, 'rgba(140,120,190,0.8)', 'rgba(50,45,100,0.45)');
  poly(c, [[0, 322], [0, 262], [120, 232], [260, 262], [400, 238], [600, 272], [600, 322]], '#33503f');
  const r = rng(64);
  for (let i = 0; i < 22; i++) {
    const x = 8 + i * 27 + r() * 10, y = 268 + Math.sin(i * 1.7) * 12, s = 0.5 + r() * 0.4;
    poly(c, [[x - 13 * s, y], [x, y - 44 * s], [x + 13 * s, y]], '#274435');
    poly(c, [[x - 10 * s, y - 22 * s], [x, y - 58 * s], [x + 10 * s, y - 22 * s]], '#2f5240');
  }
  grad(c, 0, 318, PW, 182, [[0, '#4a7c59'], [0.5, '#3a6b4a'], [1, '#2c5439']]);
  for (const [x, y, h] of grassTufts) {
    line(c, x, y, x - 3, y - h, 'rgba(140,210,150,0.5)', 1.7);
    line(c, x + 3, y, x + 5, y - h * 0.8, 'rgba(120,190,135,0.45)', 1.7);
  }
  const pathStones = [[286, 492, 44], [296, 462, 36], [282, 436, 30], [298, 414, 25], [288, 396, 20], [300, 380, 16]];
  for (const [x, y, w] of pathStones) { ell(c, x, y, w, w * 0.34, '#b8b0a4'); ell(c, x - w * 0.2, y - 2, w * 0.6, w * 0.2, '#cfc8ba'); }
  tree(c, 108, 392, 1.5, ['#2f5240', '#3a6b4a', '#274435', '#457a55'],
    speckles(65, 46, 0, -86, 62, 44, ['rgba(160,225,170,0.5)', 'rgba(255,240,180,0.4)', '#ffd166'], 1.6, 3.2));
  line(c, 168, 300, 168, 356, '#c9a86a', 2.4); line(c, 196, 306, 196, 356, '#c9a86a', 2.4);
  c.fillStyle = '#8a5a3a'; c.fillRect(160, 356, 44, 7); c.strokeStyle = INK; c.strokeRect(160, 356, 44, 7);
  if (P.owl) {
    const x = 128, y = 238;
    ell(c, x, y, 15, 19, '#8a6544'); ell(c, x, y + 6, 10, 12, '#d9bd96');
    poly(c, [[x - 13, y - 14], [x - 9, y - 26], [x - 3, y - 16]], '#8a6544');
    poly(c, [[x + 13, y - 14], [x + 9, y - 26], [x + 3, y - 16]], '#8a6544');
    circ(c, x - 6, y - 8, 6, '#f6ecd2'); circ(c, x + 6, y - 8, 6, '#f6ecd2');
    circ(c, x - 6, y - 8, 3, '#2b2036'); circ(c, x + 6, y - 8, 3, '#2b2036');
    poly(c, [[x - 3, y - 2], [x + 3, y - 2], [x, y + 3]], '#ffb35c');
    ell(c, x - 14, y + 4, 5, 12, '#75502f', 0.3); ell(c, x + 14, y + 4, 5, 12, '#75502f', -0.3);
  }
  const gx = 472, gy = 392;
  ell(c, gx, gy + 8, 86, 13, 'rgba(10,30,20,0.35)');
  for (const dx of [-62, -21, 21, 62]) { c.fillStyle = '#e8ddc8'; c.fillRect(gx + dx - 4, gy - 96, 8, 96); c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(gx + dx - 4, gy - 96, 8, 96); }
  c.fillStyle = 'rgba(255,205,140,0.30)'; c.fillRect(gx - 58, gy - 96, 116, 96);
  for (let i = 0; i < 9; i++) line(c, gx - 58 + i * 14.5, gy - 34, gx - 58 + i * 14.5, gy, 'rgba(232,221,200,0.9)', 3);
  line(c, gx - 62, gy - 34, gx + 62, gy - 34, '#e8ddc8', 4);
  poly(c, [[gx - 80, gy - 96], [gx, gy - 152], [gx + 80, gy - 96]], P.gazeboRoof, INK);
  poly(c, [[gx - 80, gy - 96], [gx, gy - 152], [gx, gy - 96]], 'rgba(255,255,255,0.14)');
  line(c, gx, gy - 152, gx, gy - 168, '#e8ddc8', 3); circ(c, gx, gy - 172, 5, '#ffd166', INK);
  glow(c, gx, gy - 74, 46, 'rgba(255,205,130,0.55)');
  circ(c, gx, gy - 74, 9, '#ffe9a8', INK);
  ell(c, gx, gy - 26, 26, 7, '#fdf6e3'); line(c, gx, gy - 26, gx, gy - 2, '#8a6544', 4);
  circ(c, gx - 10, gy - 34, 5, '#ef476f'); circ(c, gx + 12, gy - 34, 5, '#2a9d8f');
  const hedge = (x, y, w) => {
    ell(c, x + w / 2, y, w / 2, 24, '#2f5240');
    for (const [dx, dy, r2, col] of speckles(x, 26, w / 2, -6, w / 2 - 8, 15, ['rgba(150,220,160,0.55)', '#ef476f', '#ffd166'], 1.6, 3))
      circ(c, x + dx, y + dy, r2, col);
  };
  hedge(196, 352, 130); hedge(20, 420, 110);
  circ(c, 356, 330, 26, '#35603f'); circ(c, 356, 306, 19, '#3f7050'); circ(c, 356, 286, 13, '#4a7c59');
  poly(c, [[340, 352], [372, 352], [366, 378], [346, 378]], '#b0653f', INK);
  ell(c, 408, 452, 118, 34, '#274b63');
  ell(c, 408, 448, 112, 30, '#35688c');
  ell(c, 408, 446, 96, 24, '#47809f');
  for (const [x, y, w] of [[340, 440, 30], [420, 460, 40], [452, 438, 24], [368, 464, 26]])
    line(c, x, y, x + w, y, 'rgba(220,245,255,0.6)', 2.4);
  ell(c, 470, 436, 22, 8, '#4a7c59'); circ(c, 470, 432, 6, '#ef9ec4'); circ(c, 470, 430, 3, '#ffd166');
  ell(c, 336, 458, 17, 6, '#4a7c59');
  const duck = (x, y, s, flip) => {
    ell(c, x, y, 17 * s, 10 * s, '#fdf6e3');
    poly(c, [[x - 15 * s * flip, y - 3 * s], [x - 26 * s * flip, y - 11 * s], [x - 13 * s * flip, y + 3 * s]], '#e8ddc8');
    ell(c, x - 2 * s, y - 3 * s, 10 * s, 6 * s, '#d8c8a8', -0.25 * flip);
    circ(c, x + 14 * s * flip, y - 12 * s, 8 * s, '#2a7d6a');
    poly(c, [[x + 20 * s * flip, y - 13 * s], [x + 31 * s * flip, y - 10 * s], [x + 20 * s * flip, y - 8 * s]], '#ffb35c');
    circ(c, x + 16 * s * flip, y - 14 * s, 1.8 * s, '#2b2036');
    ell(c, x, y + 11 * s, 20 * s, 3.4 * s, 'rgba(220,245,255,0.4)');
  };
  duck(392, 446, 1, 1); duck(448, 462, 0.8, -1);
  if (P.duck) duck(348, 464, 0.62, 1);
  const bx = 128, by = 452;
  ell(c, bx + 52, by + 34, 66, 9, 'rgba(10,30,20,0.35)');
  for (let i = 0; i < 3; i++) { c.fillStyle = '#7a5238'; c.fillRect(bx, by - 34 + i * 13, 104, 8); c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(bx, by - 34 + i * 13, 104, 8); }
  rr(c, bx + 8, by - 6, 40, 17, 6); c.fillStyle = P.cushion; c.fill(); c.strokeStyle = INK; c.stroke();
  rr(c, bx + 56, by - 6, 40, 17, 6); c.fillStyle = '#2a9d8f'; c.fill(); c.stroke();
  c.fillStyle = '#8a5a3a'; c.fillRect(bx - 2, by + 10, 108, 8); c.strokeRect(bx - 2, by + 10, 108, 8);
  line(c, bx + 6, by + 18, bx + 2, by + 36, '#33304a', 5); line(c, bx + 98, by + 18, bx + 102, by + 36, '#33304a', 5);
  flowerBed(c, 18, 356, 120, ['#ef476f', '#ffd166', '#ff8fab', '#ffffff'], 71);
  flowerBed(c, 452, 404, 138, P.bed, 72);
  lanternPost(c, 246, 428, 1, P.lantern);
  lanternPost(c, 330, 392, 0.8, '#ffe9a8');
  lanternPost(c, 566, 452, 1.05, '#ffe9a8');
  const mushroom = (x, y, s) => {
    c.fillStyle = '#f2e3c8'; c.fillRect(x - 4 * s, y - 12 * s, 8 * s, 12 * s);
    c.beginPath(); c.arc(x, y - 12 * s, 13 * s, Math.PI, 0); c.closePath();
    c.fillStyle = '#c94f4f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
    circ(c, x - 5 * s, y - 19 * s, 2.4 * s, '#fff'); circ(c, x + 4 * s, y - 22 * s, 2 * s, '#fff'); circ(c, x + 8 * s, y - 15 * s, 1.7 * s, '#fff');
  };
  mushroom(52, 486, 1); mushroom(80, 490, 0.7);
  if (P.mushroom) mushroom(108, 488, 0.85);
  rr(c, 150, 392, 30, 24, 5); c.fillStyle = '#5a8a9e'; c.fill(); c.strokeStyle = INK; c.stroke();
  line(c, 150, 398, 128, 386, '#5a8a9e', 6); circ(c, 126, 385, 6, '#7aa8bc', INK);
  c.beginPath(); c.arc(165, 392, 11, Math.PI, 0); c.strokeStyle = '#5a8a9e'; c.lineWidth = 4; c.stroke();
  fireflies.forEach(([x, y, r2], i) => {
    const fx = x + Math.sin(t / 1100 + i * 2.1) * 7, fy = y + Math.cos(t / 900 + i * 1.7) * 5;
    glow(c, fx, fy, 11, 'rgba(255,240,160,0.55)'); circ(c, fx, fy, r2, '#fff6b8');
  });
  grain(c, 97, PW, PH, 650, 0.045); vignette(c, PW, PH);
}

/* ------------------------------------------------------------------ levels */
export const LEVELS = [
  {
    id: 'harbor', name: 'Harbour at Dawn', place: 'Postcard No. 1 · the fishing harbour',
    draw: drawHarbor, time: 240,
    base: { sunR: 34, sun: '#ffd166', birds: 5, lightStripe: '#c94f4f', roofMid: '#c96f3f', darkWindow: false, sailStripe: '#e4572e', cat: true },
    diffs: [
      { x: 78, y: 224, r: 40, label: 'The lighthouse stripes changed colour', patch: { lightStripe: '#2a7d8f' } },
      { x: 472, y: 88, r: 44, label: 'The sun shrank and paled', patch: { sunR: 23, sun: '#f6e3b8' } },
      { x: 258, y: 222, r: 44, label: 'A harbour house got a blue roof', patch: { roofMid: '#3f5a8a' } },
      { x: 403, y: 268, r: 34, label: 'One window went dark', patch: { darkWindow: true } },
      { x: 310, y: 362, r: 44, label: 'The big sail lost its orange stripe', patch: { sailStripe: '#7a4a9e' } },
      { x: 520, y: 452, r: 38, label: 'The harbour cat wandered off', patch: { cat: false } },
      { x: 425, y: 48, r: 36, label: 'One gull flew away', patch: { birds: 4 } },
    ],
  },
  {
    id: 'market', name: 'Lantern Market', place: 'Postcard No. 2 · the old town square',
    draw: drawMarket, time: 210,
    base: { awning: '#c94f4f', clockHour: 7, clockMin: 5, balloon: '#7a4a9e', pigeon: true, fruitA: '#ff9f43', fruitB: '#e4572e', sign: '#2a7d6a', deadBulb: -1, roofCat: true },
    diffs: [
      { x: 142, y: 316, r: 50, label: 'The fruit stall awning turned green', patch: { awning: '#2a7d4f' } },
      { x: 300, y: 168, r: 40, label: 'The clock tower tells a different time', patch: { clockHour: 10, clockMin: 50 } },
      { x: 540, y: 182, r: 38, label: 'A balloon changed colour', patch: { balloon: '#ff8fab' } },
      { x: 402, y: 458, r: 36, label: 'A pigeon left the square', patch: { pigeon: false } },
      { x: 58, y: 362, r: 42, label: 'The oranges became green apples', patch: { fruitA: '#8fce62', fruitB: '#5da244' } },
      { x: 428, y: 299, r: 38, label: 'The hanging sign was repainted', patch: { sign: '#b23a6e' } },
      { x: 128, y: 231, r: 36, label: 'One festoon bulb went out', patch: { deadBulb: 5 } },
      { x: 524, y: 122, r: 38, label: 'The roof cat slipped away', patch: { roofCat: false } },
    ],
  },
  {
    id: 'garden', name: 'Moonlit Garden', place: 'Postcard No. 3 · the garden at dusk',
    draw: drawGarden, time: 180,
    base: { crescent: false, owl: true, lantern: '#ffe9a8', duck: true, mushroom: true, bed: ['#ef476f', '#ffd166', '#ff8fab', '#ffffff'], gazeboRoof: '#7a4a8a', cushion: '#ef476f' },
    diffs: [
      { x: 498, y: 76, r: 46, label: 'The full moon became a crescent', patch: { crescent: true } },
      { x: 128, y: 232, r: 40, label: 'The owl left its branch', patch: { owl: false } },
      { x: 246, y: 358, r: 40, label: 'A garden lantern glows pink', patch: { lantern: '#ffb3d9' } },
      { x: 348, y: 458, r: 38, label: 'The smallest duckling is missing', patch: { duck: false } },
      { x: 108, y: 474, r: 36, label: 'A toadstool vanished', patch: { mushroom: false } },
      { x: 521, y: 416, r: 54, label: 'The flower bed changed its colours', patch: { bed: ['#7a9ee0', '#b8c8f0', '#9a7ad8', '#ffffff'] } },
      { x: 472, y: 266, r: 52, label: 'The gazebo roof was re-tiled', patch: { gazeboRoof: '#2a7d6a' } },
      { x: 156, y: 450, r: 38, label: 'A bench cushion changed colour', patch: { cushion: '#ffd166' } },
    ],
  },
];

// The right-hand picture's parameters: base with every difference applied.
export function alteredParams(level) {
  const p = { ...level.base };
  for (const d of level.diffs) Object.assign(p, d.patch);
  return p;
}
