// The intro's living background: a ribbon of fine strands that carries the logo's golden swoosh
// across the whole screen. The strands gather under the logo and fan out towards the edges.
// They breathe slowly, part around the pointer, and every few seconds a heartbeat travels
// along the ribbon, through the logo, and makes the figure's head beat.
import { SWOOSH_SPINE, maskGeometry } from '../brand/logo.js';

const LOGO_W = maskGeometry.logo.w;
const HEAD_X = maskGeometry.head.cx;
const BLUE = [26, 112, 242], DEEP = [12, 62, 196], GOLD = [246, 182, 36], GREEN = [56, 186, 22], RED = [222, 52, 52], PURPLE = [158, 54, 190];
const STEP = 8;          // horizontal sampling, in CSS pixels
const PERIOD = 4.2;      // seconds between heartbeats
const TRAVEL = 3.0;      // seconds for one heartbeat to cross the screen

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = v => v * v * (3 - 2 * v);
const easeOut = v => 1 - Math.pow(1 - v, 3);
const rand = (a, b) => a + Math.random() * (b - a);
const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a.toFixed(3)})`;

// Smooth y(x) through points sorted by x (cubic Hermite with Catmull-Rom slopes).
function hermite(pts) {
  const n = pts.length;
  const m = pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    return (b[1] - a[1]) / (b[0] - a[0] || 1);
  });
  return x => {
    let i = 0;
    while (i < n - 2 && x > pts[i + 1][0]) i++;
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = x1 - x0 || 1;
    const t = clamp01((x - x0) / h), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m[i + 1];
  };
}

// One heartbeat (P, Q, R, S and T waves). Negative values point up the screen.
function ecg(dx, A, q) {
  const g = (d, s) => Math.exp(-(d * d) / (2 * s * s));
  return A * (-0.1 * g(dx + 10 * q, 2.2 * q) + 0.12 * g(dx + 2 * q, 0.7 * q) - g(dx, 0.8 * q) + 0.28 * g(dx - 1.8 * q, 0.8 * q) - 0.2 * g(dx - 9 * q, 2.8 * q));
}

export function initFlow({ reduce = false } = {}) {
  const canvas = document.querySelector('.flow-canvas');
  const noop = { setActive() {}, hold() {}, reveal() {}, onBeat() {} };
  if (!canvas) return noop;
  const ctx = canvas.getContext('2d');
  const screen = canvas.parentElement;
  const logo = screen.querySelector('.logo-lockup');
  const brand = screen.querySelector('.intro-brand');
  let w = 0, h = 0, dpr = 1, n = 0, raf = 0, running = false, visible = true, active = true;
  let lines = [], motes = [], xs, cy, sp, calm;
  let headX = 0, offset = 30, A = 30, q = 5;
  let revealAt = -Infinity, last = 0, beatFn = null, lastPulse = -1;
  const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, power: 0, target: 0 };

  function makeLines() {
    const narrow = w < 700;
    const count = narrow ? 18 : 30;
    lines = Array.from({ length: count }, (_, i) => {
      const u = i / (count - 1) - 0.5;
      const core = 1 - Math.abs(u) * 2; // 1 at the centre of the ribbon, 0 at its edges
      let colour = Math.abs(u) < 0.07 ? GOLD : u > 0 && i % 4 === 1 ? GREEN : i % 2 ? BLUE : DEEP;
      if (i === Math.round(count * 0.2)) colour = RED;
      if (i === Math.round(count * 0.84)) colour = PURPLE;
      return {
        u, colour,
        alpha: Math.min(0.5, (0.09 + 0.25 * Math.pow(core, 1.4)) * (colour === GOLD ? 1.45 : 1)),
        width: 0.55 + core * 1.05,
        freq: rand(0.0016, 0.0034), speed: rand(0.25, 0.5) * (Math.random() < 0.5 ? -1 : 1), phase: rand(0, Math.PI * 2), amp: rand(0.5, 1),
        kick: Math.max(0.12, 1 - Math.abs(u) * 1.7),
        delay: Math.abs(u) * 0.55 + rand(0, 0.2) // the centre strands arrive first
      };
    });
    const palette = [BLUE, BLUE, DEEP, GOLD, GOLD, GREEN, RED, PURPLE];
    motes = Array.from({ length: narrow ? 16 : 34 }, () => ({ x: rand(-20, w + 20), u: rand(-0.62, 0.62), v: rand(24, 70), r: rand(0.8, 2.4), wob: rand(0, Math.PI * 2), colour: palette[(Math.random() * palette.length) | 0], alpha: rand(0.2, 0.5) }));
  }

  // Where the ribbon runs: through the swoosh, extended to both edges of the screen.
  function layout() {
    const cr = canvas.getBoundingClientRect();
    const r = logo?.getBoundingClientRect();
    let pts, thick;
    if (r && r.width > 10) {
      const unit = r.width / LOGO_W, ox = r.left - cr.left, oy = r.top - cr.top;
      pts = SWOOSH_SPINE.map(([x, y]) => [ox + x * unit, oy + y * unit]);
      thick = 40 * unit;
      headX = ox + HEAD_X * unit;
    } else {
      pts = [[w * 0.2, h * 0.56], [w * 0.5, h * 0.52], [w * 0.8, h * 0.46]];
      thick = 14;
      headX = w * 0.2;
    }
    const first = pts[0], end = pts[pts.length - 1];
    const dl = Math.max(1, first[0] + 60), dr = Math.max(1, w + 60 - end[0]);
    const f = hermite([
      [-60, first[1] + dl * 0.26],
      [first[0] - dl * 0.5, first[1] + dl * 0.055],
      ...pts,
      [end[0] + dr * 0.3, end[1] - dr * 0.165],
      [w + 60, end[1] - dr * 0.165 - dr * 0.14]
    ]);
    n = Math.ceil((w + 40) / STEP) + 1;
    xs = new Float32Array(n); cy = new Float32Array(n); sp = new Float32Array(n); calm = new Float32Array(n);
    const reach = Math.max(220, w * 0.3);
    const waist = w < 700 ? h * 0.3 : Math.min(170, Math.max(80, h * 0.12));
    const wide = h * 1.15;
    for (let k = 0; k < n; k++) {
      const x = -20 + k * STEP;
      const e = smooth(clamp01(Math.max(0, first[0] - x, x - end[0]) / reach));
      xs[k] = x; cy[k] = f(x); sp[k] = waist + (wide - waist) * e; calm[k] = 0.42 + 0.58 * e; // quieter behind the logo
    }
    offset = Math.max(12, thick * 1.3 + 14); // the heartbeat rides just below the swoosh
    A = offset * 1.04;
    q = Math.max(4, A * 0.13);
    for (const L of lines) {
      const g = ctx.createLinearGradient(-20, 0, w + 20, 0);
      for (let j = 0; j <= 10; j++) g.addColorStop(j / 10, rgba(L.colour, L.alpha * calm[Math.round((j / 10) * (n - 1))]));
      L.grad = g;
    }
  }

  function build() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeLines();
    layout();
  }

  const at = x => { const k = clamp01((x + 20) / STEP / (n - 1)) * (n - 1); const k0 = Math.floor(k), k1 = Math.min(n - 1, k0 + 1); return cy[k0] + (cy[k1] - cy[k0]) * (k - k0); };
  function push(x, y, twoSig) {
    if (pointer.power < 0.01) return y;
    const dx = x - pointer.x, dy = y - pointer.y;
    return y + (dy >= 0 ? 1 : -1) * Math.exp(-(dx * dx + dy * dy) / twoSig) * pointer.power * 64;
  }

  function draw(time) {
    const t = time / 1000;
    const dt = Math.min(0.05, last ? t - last : 0.016);
    last = t;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    pointer.power += (pointer.target - pointer.power) * 0.06;
    ctx.clearRect(0, 0, w, h);

    const breath = Math.sin(t * 1.15); // one slow breath roughly every 5.5 seconds
    const spreadK = 1 + 0.07 * breath, waveK = 1 + 0.3 * breath;
    const sigma = Math.max(110, w * 0.08), twoSig = 2 * sigma * sigma;
    const since = t - revealAt; // Infinity: fully drawn; -Infinity: held back

    // The heartbeat's position along the ribbon
    let px = -1e9, pulse = false;
    const pulseFrom = revealAt === Infinity ? Infinity : revealAt === -Infinity ? 0.6 : revealAt + 2.6;
    if (!reduce && t > pulseFrom) {
      const elapsed = t - pulseFrom, ph = elapsed % PERIOD, index = Math.floor(elapsed / PERIOD);
      if (ph < TRAVEL) {
        pulse = true;
        px = -150 + (w + 300) * (ph / TRAVEL);
        if (index !== lastPulse && px >= headX) { lastPulse = index; beatFn?.(); }
      }
    }
    const reach0 = -16 * q, reach1 = 16 * q;

    // Strands
    for (const L of lines) {
      const p = since === Infinity ? 1 : clamp01((since - L.delay) / 1.5);
      if (p <= 0) continue;
      const front = -20 + (w + 40) * easeOut(p);
      let fy = 0;
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        const x = xs[k];
        if (x > front) break;
        let y = cy[k] + L.u * sp[k] * spreadK * (0.84 + 0.16 * Math.cos(x * 0.0021 + t * 0.32 + L.u * 3));
        y += Math.sin(x * L.freq + t * L.speed + L.phase) * (3 + sp[k] * 0.04) * L.amp * waveK;
        if (pulse) { const dx = x - px; if (dx > reach0 && dx < reach1) y += ecg(dx, A, q) * 0.3 * L.kick; }
        y = push(x, y, twoSig);
        k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        fy = y;
      }
      ctx.strokeStyle = L.grad;
      ctx.lineWidth = L.width;
      ctx.stroke();
      if (p < 1) { // a bright tip while the strand is still being drawn
        ctx.fillStyle = rgba(L.colour, 0.85);
        ctx.beginPath(); ctx.arc(Math.min(front, w + 20), fy, 1.4 + L.width * 0.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Motes carried along by the current
    const moteAlpha = since === Infinity ? 1 : clamp01((since - 0.9) / 1.2);
    if (moteAlpha > 0) {
      for (const m of motes) {
        if (!reduce) m.x += m.v * dt;
        if (m.x > w + 20) { m.x = -20; m.u = rand(-0.62, 0.62); }
        const k = Math.max(0, Math.min(n - 1, Math.round((m.x + 20) / STEP)));
        let mx = m.x, my = cy[k] + m.u * sp[k] * spreadK + Math.sin(t * 0.9 + m.wob) * 6;
        if (pointer.power > 0.01) {
          const dx = mx - pointer.x, dy = my - pointer.y, d = Math.hypot(dx, dy) || 1;
          const f = Math.exp(-(d * d) / twoSig) * pointer.power * 40;
          mx += (dx / d) * f; my += (dy / d) * f;
        }
        ctx.fillStyle = rgba(m.colour, m.alpha * moteAlpha * (0.45 + 0.55 * calm[k]));
        ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
      }
    }

    // The heartbeat trace, riding just below the swoosh with a fading tail
    if (pulse) {
      const tail = Math.min(440, w * 0.45);
      const x0 = Math.max(-20, px - tail), x1 = Math.min(w + 20, px + reach1);
      if (x1 > x0) {
        const g = ctx.createLinearGradient(px - tail, 0, px + reach1, 0);
        g.addColorStop(0, 'rgba(20,92,232,0)');
        g.addColorStop(0.7, 'rgba(20,92,232,.5)');
        g.addColorStop(0.9, 'rgba(20,92,232,.95)');
        g.addColorStop(1, 'rgba(20,92,232,0)');
        ctx.beginPath();
        for (let x = x0; x <= x1; x += 2.5) {
          const y = push(x, at(x) + offset + ecg(x - px, A, q), twoSig);
          x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = g; ctx.lineWidth = 1.9; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.stroke();
        // a soft glow at the peak of the beat
        const peakY = push(px, at(px) + offset - A, twoSig);
        const glow = ctx.createRadialGradient(px, peakY, 0, px, peakY, 16);
        glow.addColorStop(0, 'rgba(120,180,255,.75)');
        glow.addColorStop(1, 'rgba(120,180,255,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(px, peakY, 16, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function loop(time) { draw(time); raf = requestAnimationFrame(loop); }
  function sync() {
    const should = visible && active && !document.hidden && !reduce;
    if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
    if (!should && running) { running = false; cancelAnimationFrame(raf); }
  }

  build();
  draw(performance.now());
  new ResizeObserver(() => { build(); draw(performance.now()); }).observe(canvas);
  if (brand) new ResizeObserver(() => { layout(); if (!running) draw(performance.now()); }).observe(brand); // fonts settle, the logo moves
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  screen.addEventListener('pointermove', e => {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = e.clientX - rect.left; pointer.ty = e.clientY - rect.top;
    if (pointer.x < -999) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
    pointer.target = 1;
  }, { passive: true });
  screen.addEventListener('pointerleave', () => { pointer.target = 0; });
  sync();

  return {
    setActive(on) { active = on; sync(); },
    hold() { revealAt = Infinity; lastPulse = -1; },               // keep the ribbon hidden until reveal()
    reveal() { revealAt = performance.now() / 1000; lastPulse = -1; }, // draw the strands in, left to right
    onBeat(fn) { beatFn = fn; }
  };
}
