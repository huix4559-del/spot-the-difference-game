// The Twin Postcards — a spot-the-difference game in three hand-painted scenes.
// Click either picture where it differs from its twin. Keyboard: arrows move
// the magnifier, Enter marks, H hints, R restarts, M mutes, Esc for the menu.
import { LEVELS, PW, PH, alteredParams } from './scenes.js';
import { rr, circ, line, grad, glow, rng } from './art.js';
import { ensureAudio, startMusic, setMuted, isMuted, sfx } from './audio.js';

const W = 1280, H = 720;
const PANELS = [{ x: 24, y: 96 }, { x: 656, y: 96 }];
const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = shot ? 4200 : null;               // screenshots: one fixed instant

const S = {
  mode: 'menu', level: 0, found: new Set(), score: 0, scoreAtStart: 0,
  timeLeft: 0, mistakes: 0, hints: 0, combo: 0, bestCombo: 0,
  message: '', messageUntil: 0, particles: [], wrong: [], hintDiff: null, hintUntil: 0,
  shake: 0, cross: { x: 300, y: 250, show: false }, totalFound: 0, totalMistakes: 0,
  lastTickSecond: -1,
};
let buttons = [];
let best = 0;
try { best = Number(localStorage.getItem('twin-postcards-best') || 0); } catch { /* file:// may refuse */ }

const level = () => LEVELS[S.level];
const remaining = () => level().diffs.length - S.found.size;
const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

function say(text, holdMs = 4200) {
  S.message = text; S.messageUntil = performance.now() + holdMs;
  if (statusEl) statusEl.textContent = text;
}

function startLevel(i, keepScore = true) {
  S.level = i; S.mode = 'play'; S.found = new Set();
  if (!keepScore) S.score = 0;
  S.scoreAtStart = S.score;
  S.timeLeft = level().time; S.mistakes = 0; S.hints = 0; S.combo = 0;
  S.particles = []; S.wrong = []; S.hintDiff = null; S.lastTickSecond = -1;
  say(`${level().name} — find ${level().diffs.length} differences. Click either picture.`);
}

function burst(px, py) {
  const r = rng((px * 31 + py * 17) | 0);
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, v = 40 + r() * 130;
    S.particles.push({
      x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      life: 0, ttl: 0.7 + r() * 0.6, r: 2 + r() * 3.4,
      col: ['#ffd166', '#ef476f', '#7fe0d4', '#ffffff'][(r() * 4) | 0],
    });
  }
}

function guess(x, y, side) {
  if (S.mode !== 'play') return;
  ensureAudio(); startMusic();
  const diffs = level().diffs;
  let bestD = null, bestDist = 1e9;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < bestDist) { bestDist = dist; bestD = { d, i }; }
  });
  if (bestD && bestDist <= bestD.d.r) {
    if (S.found.has(bestD.i)) { say('You already found that one — keep looking.'); return; }
    S.found.add(bestD.i); S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo);
    const pts = 100 + 25 * (S.combo - 1);
    S.score += pts; S.totalFound++;
    for (const p of PANELS) burst(p.x + bestD.d.x, p.y + bestD.d.y);
    sfx.found(S.combo);
    if (remaining() === 0) return finishLevel();
    say(`${bestD.d.label}.  +${pts}   ·   ${remaining()} to find.`);
  } else {
    S.mistakes++; S.totalMistakes++; S.combo = 0;
    S.score = Math.max(S.scoreAtStart, S.score - 50);
    S.timeLeft = Math.max(0, S.timeLeft - 5);
    S.wrong.push({ x, y, side, until: performance.now() + 900 });
    S.shake = 7; sfx.wrong();
    say('Not there — that spot matches.  −50 points, −5 seconds.');
  }
}

function finishLevel() {
  const bonus = Math.round(S.timeLeft) * 2;
  S.score += bonus;
  if (S.score > best) {
    best = S.score;
    try { localStorage.setItem('twin-postcards-best', String(best)); } catch { /* ignore */ }
  }
  if (S.level === LEVELS.length - 1) { S.mode = 'win'; sfx.win(); confetti(); }
  else { S.mode = 'complete'; sfx.levelClear(); confetti(); }
  say(`${level().name} complete! Time bonus +${bonus}.`);
}

function confetti() {
  const r = rng(777);
  for (let i = 0; i < 130; i++) {
    S.particles.push({
      x: r() * W, y: -20 - r() * 220, vx: (r() - 0.5) * 60, vy: 90 + r() * 130,
      life: 0, ttl: 2.6 + r() * 1.6, r: 2.6 + r() * 3.6,
      col: ['#ffd166', '#ef476f', '#7fe0d4', '#ff8fab', '#ffffff'][(r() * 5) | 0], confetti: true,
    });
  }
}

function useHint() {
  if (S.mode !== 'play' || remaining() === 0) return;
  ensureAudio(); startMusic();
  const open = level().diffs.map((d, i) => i).filter((i) => !S.found.has(i));
  const i = open[(Math.random() * open.length) | 0];
  S.hintDiff = level().diffs[i]; S.hintUntil = performance.now() + 2600;
  S.hints++; S.score = Math.max(S.scoreAtStart, S.score - 75); S.combo = 0;
  sfx.hint(); say('A hint glimmers on both pictures…  −75 points.');
}

/* ------------------------------------------------------------------ drawing */
function star(x, y, r, col) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = col; c.fill();
}

function text(str, x, y, size, col, align = 'left', font = 'Georgia, "Times New Roman", serif', weight = 'bold') {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

function pill(x, y, w, h, fill) {
  rr(c, x, y, w, h, h / 2); c.fillStyle = fill; c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.6; c.stroke();
}

function button(x, y, w, h, label, action, primary = false) {
  buttons.push({ x, y, w, h, action });
  rr(c, x, y, w, h, 14);
  const g = c.createLinearGradient(x, y, x, y + h);
  if (primary) { g.addColorStop(0, '#ff8a5c'); g.addColorStop(1, '#e4572e'); }
  else { g.addColorStop(0, '#4a4170'); g.addColorStop(1, '#37305a'); }
  c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.6; c.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 19, '#ffffff', 'center', 'system-ui, sans-serif');
}

function backdrop() {
  grad(c, 0, 0, W, H, [[0, '#241d42'], [0.55, '#332a5c'], [1, '#1d1836']]);
  const r = rng(5);
  for (let i = 0; i < 90; i++) circ(c, r() * W, r() * H, 0.8 + r() * 1.4, `rgba(255,240,210,${0.12 + r() * 0.3})`);
  glow(c, 640, 90, 420, 'rgba(150,110,220,0.20)');
}

function drawHUD() {
  text('THE TWIN POSTCARDS', 28, 30, 21, '#f6ecd2');
  text(level().place, 28, 58, 15, '#b8aede', 'left', 'system-ui, sans-serif', 'normal');
  const left = remaining(), total = level().diffs.length;
  pill(452, 12, 376, 58, 'rgba(20,16,44,0.72)');
  star(492, 41, 15, '#ffd166');
  text(`${S.found.size} found`, 516, 41, 22, '#ffffff', 'left', 'system-ui, sans-serif');
  text('·', 636, 41, 22, '#b8aede', 'center', 'system-ui, sans-serif');
  text(`${left} TO FIND`, 806, 41, 27, left ? '#ffd166' : '#7fe0d4', 'right', 'system-ui, sans-serif');
  for (let i = 0; i < total; i++) {
    const x = 640 + (i - (total - 1) / 2) * 26;
    if (i < S.found.size) star(x, 80, 7.5, '#ffd166');
    else { c.beginPath(); c.arc(x, 80, 5, 0, Math.PI * 2); c.strokeStyle = 'rgba(230,220,255,0.55)'; c.lineWidth = 1.8; c.stroke(); }
  }
  pill(1010, 12, 116, 58, 'rgba(20,16,44,0.72)');
  text('SCORE', 1068, 28, 12, '#b8aede', 'center', 'system-ui, sans-serif');
  text(String(S.score), 1068, 52, 25, '#ffffff', 'center', 'system-ui, sans-serif');
  pill(1140, 12, 112, 58, S.timeLeft < 30 && S.mode === 'play' ? 'rgba(140,40,50,0.85)' : 'rgba(20,16,44,0.72)');
  text('TIME', 1196, 28, 12, '#b8aede', 'center', 'system-ui, sans-serif');
  text(fmtTime(S.timeLeft), 1196, 52, 25, S.timeLeft < 30 ? '#ffd9d9' : '#ffffff', 'center', 'system-ui, sans-serif');
}

function marker(x, y, r, t, i) {
  const pulse = 1 + Math.sin(t / 380 + i * 1.3) * 0.045;
  const rad = Math.max(27, Math.min(45, r * 0.8)) * pulse;
  c.beginPath(); c.arc(x, y, rad + 5, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 7; c.stroke();
  c.beginPath(); c.arc(x, y, rad + 5, 0, Math.PI * 2);
  c.strokeStyle = '#ef476f'; c.lineWidth = 4; c.stroke();
  const bx = x + rad * 0.78, by = y - rad * 0.78;
  circ(c, bx, by, 13, '#2a9d8f', '#ffffff');
  c.beginPath(); c.moveTo(bx - 6, by); c.lineTo(bx - 1.5, by + 5); c.lineTo(bx + 7, by - 5.5);
  c.strokeStyle = '#ffffff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}

function drawPanels(t) {
  const lv = level(), altered = alteredParams(lv);
  const shakeX = S.shake > 0.2 ? (Math.random() - 0.5) * S.shake : 0;
  PANELS.forEach((p, side) => {
    rr(c, p.x - 8 + shakeX, p.y - 8, PW + 16, PH + 16, 18);
    const g = c.createLinearGradient(p.x, p.y, p.x, p.y + PH);
    g.addColorStop(0, '#6b4a63'); g.addColorStop(1, '#46304f');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(255,220,170,0.45)'; c.lineWidth = 2; c.stroke();
    c.save();
    rr(c, p.x + shakeX, p.y, PW, PH, 10); c.clip();
    c.translate(p.x + shakeX, p.y);
    lv.draw(c, side === 0 ? lv.base : altered, t);
    c.restore();
    lv.diffs.forEach((d, i) => { if (S.found.has(i)) marker(p.x + shakeX + d.x, p.y + d.y, d.r, t, i); });
    if (S.hintDiff && performance.now() < S.hintUntil) {
      const hx = p.x + shakeX + S.hintDiff.x, hy = p.y + S.hintDiff.y;
      for (let k = 0; k < 3; k++) {
        const ph = ((t / 620) + k / 3) % 1;
        c.beginPath(); c.arc(hx, hy, 12 + ph * 46, 0, Math.PI * 2);
        c.strokeStyle = `rgba(255,209,102,${0.95 * (1 - ph)})`; c.lineWidth = 4; c.stroke();
      }
      star(hx, hy, 11, '#ffd166');
    }
    for (const w of S.wrong) {
      if (w.side !== side) continue;
      const x = p.x + shakeX + w.x, y = p.y + w.y, a = Math.max(0, (w.until - performance.now()) / 900);
      c.globalAlpha = a;
      circ(c, x, y, 17, 'rgba(160,30,45,0.85)', '#ffffff');
      line(c, x - 7, y - 7, x + 7, y + 7, '#ffffff', 4);
      line(c, x + 7, y - 7, x - 7, y + 7, '#ffffff', 4);
      c.globalAlpha = 1;
    }
    pill(p.x + 14, p.y + PH - 40, side === 0 ? 118 : 104, 28, 'rgba(20,16,44,0.68)');
    text(side === 0 ? 'ORIGINAL' : 'THE TWIN', p.x + 14 + (side === 0 ? 59 : 52), p.y + PH - 25, 14, '#f6ecd2', 'center', 'system-ui, sans-serif');
  });
  circ(c, 640, 346, 25, '#37305a', 'rgba(255,220,170,0.6)');
  text('≠', 640, 348, 30, '#ffd166', 'center', 'system-ui, sans-serif');
  if (S.cross.show && S.mode === 'play') {
    const x = PANELS[0].x + S.cross.x, y = PANELS[0].y + S.cross.y;
    c.beginPath(); c.arc(x, y, 24, 0, Math.PI * 2);
    c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(x, y, 24, 0, Math.PI * 2);
    c.strokeStyle = '#118ab2'; c.lineWidth = 3; c.stroke();
    line(c, x + 17, y + 17, x + 34, y + 34, '#118ab2', 7);
    circ(c, x, y, 3, '#ef476f');
  }
}

function drawBottomBar() {
  const showMsg = S.message && (frozen !== null || performance.now() < S.messageUntil);
  if (showMsg) {
    pill(190, 612, 900, 42, 'rgba(20,16,44,0.66)');
    text(S.message, 640, 634, 19, '#f6ecd2', 'center', 'system-ui, sans-serif', 'normal');
  }
  button(24, 664, 150, 44, '✦ Hint  (H)', useHint);
  button(188, 664, 170, 44, '↺ Restart  (R)', () => startLevel(S.level));
  button(372, 664, 150, 44, '☰ Postcards', () => { S.mode = 'menu'; });
  button(1106, 664, 150, 44, isMuted() ? '♪ Sound off' : '♪ Sound on', () => { ensureAudio(); setMuted(!isMuted()); });
  text('Click either picture · arrows + Enter mark · wrong clicks −5s',
    814, 687, 15.5, '#a99ad0', 'center', 'system-ui, sans-serif', 'normal');
}

function drawMenu(t) {
  text('THE TWIN', 640, 92, 64, '#f6ecd2', 'center');
  text('POSTCARDS', 640, 152, 64, '#ffd166', 'center');
  star(322, 118, 16, '#ef476f'); star(958, 118, 16, '#7fe0d4');
  text('a spot-the-difference game in three hand-painted scenes', 640, 196, 20, '#cbbfe8', 'center', 'Georgia, serif', 'italic');
  LEVELS.forEach((lv, i) => {
    const x = 92 + i * 388, y = 228, w = 340, h = 284;
    buttons.push({ x, y, w, h, action: () => { ensureAudio(); startMusic(); sfx.click(); S.totalFound = 0; S.totalMistakes = 0; startLevel(i, false); } });
    rr(c, x - 6, y - 6, w + 12, h + 12, 16); c.fillStyle = '#f6ecd2'; c.fill();
    c.save(); rr(c, x, y, w, h, 10); c.clip();
    c.translate(x, y); c.scale(w / PW, h / PH);
    lv.draw(c, lv.base, t);
    c.restore();
    pill(x + 12, y + h - 46, 196, 34, 'rgba(20,16,44,0.78)');
    text(`${i + 1}. ${lv.name}`, x + 24, y + h - 28, 17, '#ffffff', 'left', 'system-ui, sans-serif');
    pill(x + w - 108, y + 12, 96, 32, 'rgba(228,87,46,0.92)');
    text(`${lv.diffs.length} to find`, x + w - 60, y + 29, 16, '#ffffff', 'center', 'system-ui, sans-serif');
  });
  button(490, 540, 300, 58, '▶  Start with the harbour', () => { ensureAudio(); startMusic(); sfx.click(); S.totalFound = 0; S.totalMistakes = 0; startLevel(0, false); }, true);
  text('Click either twin where they differ. Wrong clicks cost 5 seconds and 50 points; hints cost 75.',
    640, 632, 18, '#cbbfe8', 'center', 'system-ui, sans-serif', 'normal');
  text('Keyboard: arrows move the magnifier, Enter marks, H hint, R restart, M mute, 1–3 choose a postcard.',
    640, 660, 16, '#a99ad0', 'center', 'system-ui, sans-serif', 'normal');
  if (best > 0) text(`Best score so far: ${best}`, 640, 692, 16, '#ffd166', 'center', 'system-ui, sans-serif');
}

function overlayCard(title, subtitle, lines, btnLabel, action, stars) {
  c.fillStyle = 'rgba(16,12,36,0.62)'; c.fillRect(0, 0, W, H);
  const x = 390, y = 150, w = 500, h = 420;
  rr(c, x, y, w, h, 24);
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#fdf6e3'); g.addColorStop(1, '#f2dfbc');
  c.fillStyle = g; c.fill();
  c.strokeStyle = '#b0653f'; c.lineWidth = 3; c.stroke();
  rr(c, x + 12, y + 12, w - 24, h - 24, 18);
  c.strokeStyle = 'rgba(176,101,63,0.5)'; c.lineWidth = 1.6; c.stroke();
  text(title, 640, y + 62, 42, '#46304f', 'center');
  text(subtitle, 640, y + 104, 19, '#7a5a6e', 'center', 'Georgia, serif', 'italic');
  for (let i = 0; i < 3; i++) star(640 + (i - 1) * 62, y + 152, 24, i < stars ? '#ffb35c' : 'rgba(120,100,110,0.3)');
  lines.forEach((ln, i) => text(ln, 640, y + 208 + i * 34, 20, '#46304f', 'center', 'system-ui, sans-serif', 'normal'));
  button(640 - 150, y + h - 82, 300, 56, btnLabel, action, true);
}

function starsFor() {
  const flaws = S.mistakes + S.hints;
  return flaws === 0 ? 3 : flaws <= 3 ? 2 : 1;
}

function draw(t) {
  buttons = [];
  backdrop();
  if (S.mode === 'menu') { drawMenu(t); drawParticles(); return; }
  drawHUD();
  drawPanels(t);
  drawBottomBar();
  if (S.mode === 'complete') {
    overlayCard(`${level().name} — solved!`, 'every difference found, both twins ringed',
      [`Score ${S.score}   ·   time to spare ${fmtTime(S.timeLeft)}`,
       `Mistakes ${S.mistakes}   ·   hints used ${S.hints}   ·   best streak ×${S.bestCombo}`],
      `Next: ${LEVELS[S.level + 1].name}  →`,
      () => { sfx.click(); startLevel(S.level + 1); }, starsFor());
  } else if (S.mode === 'win') {
    overlayCard('All three postcards solved!', 'a perfect eye — the twins hold no more secrets',
      [`Final score ${S.score}${S.score >= best ? '   ·   a new best!' : `   ·   best ${best}`}`,
       `${S.totalFound} differences found   ·   ${S.totalMistakes} wrong clicks`,
       `Best streak ×${S.bestCombo}`],
      'Play again from the harbour',
      () => { sfx.click(); S.totalFound = 0; S.totalMistakes = 0; startLevel(0, false); },
      S.totalMistakes + S.hints === 0 ? 3 : S.totalMistakes <= 6 ? 2 : 1);
  } else if (S.mode === 'fail') {
    overlayCard('Time ran out…', `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${level().name}`,
      [`Found ${S.found.size} of ${level().diffs.length}   ·   score ${S.score}`],
      'Try this postcard again',
      () => { sfx.click(); startLevel(S.level); }, 0);
  }
  drawParticles();
}

function drawParticles() {
  for (const p of S.particles) {
    const a = Math.max(0, 1 - p.life / p.ttl);
    c.globalAlpha = a;
    if (p.confetti) { c.save(); c.translate(p.x, p.y); c.rotate(p.life * 4 + p.x); c.fillStyle = p.col; c.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1); c.restore(); }
    else star(p.x, p.y, p.r * 1.7, p.col);
  }
  c.globalAlpha = 1;
}

/* -------------------------------------------------------------------- input */
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}

canvas.addEventListener('pointerdown', (e) => {
  const { x, y } = toGame(e);
  ensureAudio(); startMusic();
  for (const b of [...buttons].reverse()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return; }
  }
  PANELS.forEach((p, side) => {
    if (x >= p.x && x <= p.x + PW && y >= p.y && y <= p.y + PH) guess(x - p.x, y - p.y, side);
  });
});

canvas.addEventListener('pointermove', (e) => {
  const { x, y } = toGame(e);
  const overPanel = PANELS.some((p) => x >= p.x && x <= p.x + PW && y >= p.y && y <= p.y + PH);
  canvas.style.cursor = S.mode === 'play' && overPanel ? 'crosshair' : 'pointer';
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  ensureAudio(); startMusic();
  if (k === 'm') { setMuted(!isMuted()); return; }
  if (S.mode === 'menu') {
    if (k === 'enter' || k === ' ') { S.totalFound = 0; S.totalMistakes = 0; startLevel(0, false); }
    if (['1', '2', '3'].includes(k)) { S.totalFound = 0; S.totalMistakes = 0; startLevel(Number(k) - 1, false); }
    return;
  }
  if (k === 'escape') { S.mode = 'menu'; return; }
  if (k === 'h') useHint();
  else if (k === 'r') startLevel(S.level);
  else if (k === 'n' && S.mode === 'complete') startLevel(S.level + 1);
  else if ((k === 'enter' || k === ' ') && S.mode !== 'play') {
    if (S.mode === 'complete') startLevel(S.level + 1);
    else if (S.mode === 'win') { S.totalFound = 0; S.totalMistakes = 0; startLevel(0, false); }
    else if (S.mode === 'fail') startLevel(S.level);
  } else if (k.startsWith('arrow')) {
    e.preventDefault(); S.cross.show = true;
    const step = e.shiftKey ? 3 : 15;
    if (k === 'arrowleft') S.cross.x -= step;
    if (k === 'arrowright') S.cross.x += step;
    if (k === 'arrowup') S.cross.y -= step;
    if (k === 'arrowdown') S.cross.y += step;
    S.cross.x = Math.max(8, Math.min(PW - 8, S.cross.x));
    S.cross.y = Math.max(8, Math.min(PH - 8, S.cross.y));
  } else if ((k === 'enter' || k === ' ') && S.mode === 'play') {
    e.preventDefault(); S.cross.show = true; guess(S.cross.x, S.cross.y, 0);
  }
});

/* ------------------------------------------------------- screenshot staging */
function stageShot() {
  if (!shot) return;
  if (shot === 'menu') { S.mode = 'menu'; best = 2840; }
  else if (shot === 'play') {
    startLevel(0, false);
    [0, 3, 5].forEach((i) => S.found.add(i));
    S.score = 350; S.timeLeft = 192; S.combo = 2; S.totalFound = 3;
    say('The harbour cat wandered off.  +125   ·   4 to find.', 1e9);
  } else if (shot === 'market') {
    startLevel(1, false);
    [1, 4].forEach((i) => S.found.add(i));
    S.score = 1425; S.timeLeft = 141; S.combo = 2; S.totalFound = 9;
    S.hintDiff = level().diffs[6]; S.hintUntil = performance.now() + 1e9;
    say('The oranges became green apples.  +125   ·   6 to find.', 1e9);
  } else if (shot === 'garden') {
    startLevel(2, false);
    [0, 1, 6].forEach((i) => S.found.add(i));
    S.score = 2310; S.timeLeft = 118; S.totalFound = 18;
    say('The owl left its branch.  +150   ·   5 to find.', 1e9);
  } else if (shot === 'win') {
    startLevel(2, false);
    level().diffs.forEach((d, i) => S.found.add(i));
    S.score = 3260; best = 3260; S.timeLeft = 74; S.bestCombo = 5;
    S.totalFound = 23; S.totalMistakes = 3; S.mode = 'win';
    say('Moonlit Garden complete! Time bonus +148.', 1e9);
    const r = rng(4242);
    for (let i = 0; i < 90; i++) S.particles.push({
      x: r() * W, y: r() * H * 0.8, vx: 0, vy: 0, life: r() * 0.8, ttl: 3,
      r: 2.6 + r() * 3.4, col: ['#ffd166', '#ef476f', '#7fe0d4', '#ff8fab', '#ffffff'][(r() * 5) | 0], confetti: true,
    });
  }
}
stageShot();

/* --------------------------------------------------------------------- loop */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = frozen !== null ? frozen : now;
  if (S.mode === 'play' && frozen === null) {
    S.timeLeft -= dt;
    const sec = Math.ceil(S.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== S.lastTickSecond) { S.lastTickSecond = sec; sfx.tick(); }
    if (S.timeLeft <= 0) { S.timeLeft = 0; S.mode = 'fail'; sfx.fail(); say('Time ran out.'); }
  }
  S.shake *= Math.pow(0.0018, dt); if (S.shake < 0.05) S.shake = 0;
  S.wrong = S.wrong.filter((w) => w.until > now);
  if (frozen === null) {
    for (const p of S.particles) {
      p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += (p.confetti ? 26 : 300) * dt; p.vx *= 0.985;
    }
    S.particles = S.particles.filter((p) => p.life < p.ttl);
  }
  draw(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
