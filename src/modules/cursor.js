// The pointer, redrawn. A precise dot, plus a soft ring that:
// - trails the dot and stretches a little with speed;
// - wraps itself around anything button-sized you can press, like a focus ring, and follows it
//   as magnetic buttons drift;
// - takes the colour of the specialty underneath (red hearts, blue breaths, green joints, purple skin);
// - becomes a gold "Meet" disc over Dr Niraj's portrait and a wide lens over the "how we see you" photo;
// - answers each click with a small double ripple, a heartbeat.
// Fine pointers only, and only with motion allowed (see main.js). Text fields keep the native caret.
const DARK = '.hero, .founder, .lens, .visit, .site-footer, .menu';
// Things you can press that the ring wraps around, provided they are button-sized.
const WRAP = '.btn, .menu-btn, .dialog-close, .header-logo, .header-nav a, .link-btn, .link-arrow, .choice-card, .slot > span, .seg > span, .date-chip > span, .fab-wa, .footer-nav a, .footer-links button, .intro-cue, .lang-switch, .lc-option';
const SIZE = { '': 34, link: 58, whatsapp: 66, view: 104, lens: 300, text: 34 };
const PAD = 6; // breathing room between a wrapped button and the ring

export function initCursor({ gsap }) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const cursor = document.querySelector('.cursor');
  if (!cursor) return;
  document.documentElement.classList.add('has-cursor');
  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');
  const label = cursor.querySelector('.cursor-label');

  const p = { x: innerWidth / 2, y: innerHeight / 2 };                // the pointer
  const r = { x: p.x, y: p.y, w: SIZE[''], h: SIZE[''], rad: SIZE[''] / 2 }; // the ring as drawn
  const last = { x: p.x, y: p.y };
  let seen = false, state = '', wrapEl = null, wrapRad = 0, recheck = false, stretch = 0, angle = 0, idleTimer = 0, lastT;
  cursor.dataset.state = '';
  cursor.classList.add('is-hidden');

  // Work out what is under the pointer and what the cursor should become.
  const read = t => {
    const hidden = !seen || !t || t instanceof HTMLIFrameElement;
    cursor.classList.toggle('is-hidden', hidden);
    if (t === lastT) return;
    lastT = t;
    let next = '', wrap = null, text = '';
    if (t && !hidden) {
      const own = t.closest('[data-cursor]');
      if (t.closest('input:not([type="radio"]):not([type="checkbox"]), textarea, select')) next = 'text';
      else if (own?.dataset.cursor === 'view') { next = 'view'; text = own.dataset.cursorLabel || 'Meet'; }
      else if (t.closest('a, button, label, summary, [data-tilt]')) {
        next = own?.dataset.cursor === 'whatsapp' ? 'whatsapp' : 'link';
        const w = t.closest(WRAP);
        if (w) { const b = w.getBoundingClientRect(); if (b.width <= 440 && b.height <= 140) wrap = w; }
      } else if (own?.dataset.cursor === 'lens') next = 'lens';
      cursor.classList.toggle('on-dark', !!t.closest(DARK) && next !== 'view');
      // The four specialty colours are set as --c on their sections, cards and choices.
      cursor.style.setProperty('--cc', next === 'whatsapp' ? '' : getComputedStyle(t).getPropertyValue('--c').trim());
    }
    if (wrap !== wrapEl) {
      wrapEl = wrap;
      if (wrap) { wrapRad = parseFloat(getComputedStyle(wrap).borderTopLeftRadius) || 0; stretch = 0; }
      cursor.classList.toggle('is-wrapped', !!wrap);
    }
    if (next !== state) {
      state = next;
      cursor.dataset.state = next;
      label.textContent = text;
    }
  };

  window.addEventListener('pointermove', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    p.x = e.clientX; p.y = e.clientY;
    if (!seen) { seen = true; r.x = last.x = p.x; r.y = last.y = p.y; }
    read(e.target instanceof Element ? e.target : null);
    cursor.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => cursor.classList.add('is-idle'), 2400);
  }, { passive: true });
  // The page can scroll under a still pointer, so look again at what is beneath it.
  addEventListener('scroll', () => { recheck = true; }, { passive: true });

  // A modal <dialog> sits in the browser's top layer, above every z-index. While one is open the
  // cursor moves inside it so it stays visible, and returns to the page when the dialog closes.
  const home = cursor.parentNode;
  document.querySelectorAll('dialog').forEach(dialog => new MutationObserver(() => {
    if (dialog.open) dialog.append(cursor);
    else if (cursor.parentNode === dialog) home.append(cursor);
    recheck = true;
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] }));
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  document.addEventListener('pointerover', e => { if (e.target instanceof HTMLIFrameElement) cursor.classList.add('is-hidden'); });
  document.documentElement.addEventListener('pointerenter', () => { if (seen) recheck = true; });

  // Press: the ring tightens, and a double ripple (a heartbeat) spreads from the dot.
  window.addEventListener('pointerdown', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    cursor.classList.add('is-down');
    if (state === 'text') return;
    const pulse = document.createElement('span');
    pulse.className = 'cursor-pulse';
    pulse.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    cursor.append(pulse);
    setTimeout(() => pulse.remove(), 1100);
  });
  window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));

  gsap.ticker.add(() => {
    if (recheck && seen) { recheck = false; read(document.elementFromPoint(p.x, p.y)); }
    const dr = gsap.ticker.deltaRatio(60);
    const k = 1 - Math.pow(1 - 0.24, dr);
    let tx = p.x, ty = p.y, tw, th, trad;
    if (wrapEl) {
      const b = wrapEl.getBoundingClientRect();
      // Scrolled away, or the pointer slipped off: look again next frame.
      if (!wrapEl.isConnected || p.x < b.left - 16 || p.x > b.right + 16 || p.y < b.top - 16 || p.y > b.bottom + 16) recheck = true;
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      tx = cx + (p.x - cx) * 0.08; ty = cy + (p.y - cy) * 0.08; // a hint of parallax inside the outline
      tw = b.width + PAD * 2; th = b.height + PAD * 2;
      trad = wrapRad > 0 ? Math.min(wrapRad + PAD, th / 2) : th / 2;
    } else {
      tw = th = SIZE[state] ?? SIZE[''];
      trad = tw / 2;
    }
    r.x += (tx - r.x) * k; r.y += (ty - r.y) * k;
    r.w += (tw - r.w) * k; r.h += (th - r.h) * k; r.rad += (trad - r.rad) * k;

    // Stretch along the direction of travel when moving fast (free ring only).
    const dx = p.x - last.x, dy = p.y - last.y;
    const speed = Math.hypot(dx, dy) / Math.max(dr, 0.1);
    last.x = p.x; last.y = p.y;
    const free = !wrapEl && (state === '' || state === 'link' || state === 'whatsapp');
    if (speed > 1.5) angle = Math.atan2(dy, dx);
    stretch += ((free ? Math.min(speed / 90, 0.32) : 0) - stretch) * Math.min(1, 0.18 * dr);

    dot.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    ring.style.width = `${r.w.toFixed(1)}px`;
    ring.style.height = `${r.h.toFixed(1)}px`;
    ring.style.borderRadius = `${r.rad.toFixed(1)}px`;
    ring.style.transform = `translate3d(${(r.x - r.w / 2).toFixed(2)}px, ${(r.y - r.h / 2).toFixed(2)}px, 0)` +
      (stretch > 0.004 ? ` rotate(${angle}rad) scale(${1 + stretch}, ${1 - stretch * 0.55}) rotate(${-angle}rad)` : '');
  });

  // Magnetic buttons drift towards the pointer and spring back.
  document.querySelectorAll('.magnetic').forEach(el => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    el.addEventListener('pointermove', e => {
      const b = el.getBoundingClientRect();
      xTo((e.clientX - (b.left + b.width / 2)) * 0.28);
      yTo((e.clientY - (b.top + b.height / 2)) * 0.38);
    });
    el.addEventListener('pointerleave', () => { gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, .4)' }); });
  });
}
