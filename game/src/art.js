// Small hand-drawn canvas toolkit shared by every scene.
// All decoration is generated from fixed seeds, so the left and right
// pictures are pixel-identical except where a difference changes a parameter.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const INK = 'rgba(43,32,54,0.85)';

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function circ(c, x, y, r, fill, stroke) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
}

export function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}

export function poly(c, pts, fill, stroke) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); }
}

export function line(c, x1, y1, x2, y2, color, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}

export function grad(c, x, y, w, h, stops, horizontal = false) {
  const g = horizontal ? c.createLinearGradient(x, y, x + w, y) : c.createLinearGradient(x, y, x, y + h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}

// A soft puffy cloud built from overlapping ellipses with a shaded underside.
export function cloud(c, x, y, s, tint = '#ffffff', shade = 'rgba(150,140,190,0.35)') {
  ell(c, x, y + 8 * s, 46 * s, 15 * s, shade);
  ell(c, x - 30 * s, y + 2 * s, 30 * s, 16 * s, tint);
  ell(c, x + 4 * s, y - 8 * s, 36 * s, 21 * s, tint);
  ell(c, x + 36 * s, y + 3 * s, 28 * s, 14 * s, tint);
  ell(c, x - 2 * s, y + 6 * s, 44 * s, 14 * s, tint);
}

// A little bird: two arcs, the classic distant gull.
export function bird(c, x, y, s, color = 'rgba(43,32,54,0.75)') {
  c.beginPath();
  c.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = color; c.lineWidth = 2 * s; c.lineCap = 'round'; c.stroke();
}

// A round leafy tree with a gnarled trunk and speckled canopy.
export function tree(c, x, y, s, greens, speckles, trunk = '#6b4632') {
  poly(c, [[x - 5 * s, y], [x - 2 * s, y - 52 * s], [x + 3 * s, y - 52 * s], [x + 6 * s, y]], trunk, INK);
  line(c, x, y - 40 * s, x - 22 * s, y - 62 * s, trunk, 5 * s);
  line(c, x, y - 44 * s, x + 24 * s, y - 66 * s, trunk, 5 * s);
  const blobs = [[0, -86, 40], [-34, -66, 28], [34, -68, 30], [-14, -104, 27], [18, -102, 26], [0, -64, 34]];
  blobs.forEach(([dx, dy, r], i) => circ(c, x + dx * s, y + dy * s, r * s, greens[i % greens.length]));
  for (const [dx, dy, r, col] of speckles) circ(c, x + dx * s, y + dy * s, r * s, col);
}

export function speckles(seed, n, cx, cy, rx, ry, colors, rMin = 1.6, rMax = 3.4) {
  const r = rng(seed); const out = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    out.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, rMin + r() * (rMax - rMin), colors[(r() * colors.length) | 0]]);
  }
  return out;
}

// A sitting cat silhouette with ears, tail curl and a collar bell.
export function cat(c, x, y, s, fur = '#3a3244', collar = '#e4572e') {
  ell(c, x, y - 10 * s, 13 * s, 11 * s, fur);                       // body
  circ(c, x + 9 * s, y - 24 * s, 9 * s, fur);                        // head
  poly(c, [[x + 2 * s, y - 30 * s], [x + 4 * s, y - 39 * s], [x + 9 * s, y - 32 * s]], fur);
  poly(c, [[x + 11 * s, y - 32 * s], [x + 16 * s, y - 39 * s], [x + 17 * s, y - 29 * s]], fur);
  c.beginPath();                                                      // tail
  c.arc(x - 14 * s, y - 6 * s, 9 * s, Math.PI * 0.4, Math.PI * 1.5);
  c.strokeStyle = fur; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.stroke();
  line(c, x + 3 * s, y - 17 * s, x + 15 * s, y - 15 * s, collar, 3 * s);
  circ(c, x + 10 * s, y - 13 * s, 2.4 * s, '#ffd166');
  circ(c, x + 12 * s, y - 25 * s, 1.4 * s, '#ffe9a8');               // eye glint
}

// A glowing lantern / lamp head.
export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,210,120,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

// Grain: hundreds of faint specks so flat colour reads as painted paper.
export function grain(c, seed, w, h, n = 700, alpha = 0.05) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    c.fillStyle = r() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(30,20,50,${alpha})`;
    c.fillRect(r() * w, r() * h, 1.6, 1.6);
  }
}

// Vignette to seat the picture in its frame.
export function vignette(c, w, h) {
  const g = c.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(24,16,40,0.22)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}
