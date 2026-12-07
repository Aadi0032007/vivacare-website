import { maskGeometry } from '../brand/logo.js';
import { arrivedBySwitch } from './lang.js';

const MASK_URL = '/brand/vivacare-mark-mask.svg';
const G = maskGeometry;
const ASPECT = G.box.h / G.box.w;
const HEAD = { x: (G.head.cx - G.box.x) / G.box.w, y: (G.head.cy - G.box.y) / G.box.h, r: G.head.r / G.box.w };

// The photo is visible through two mask layers combined: the Vivacare mark, and a circle centred
// on the mark's head. Growing the circle from the head outwards fills the frame with the photo.
function applyMask(el, { x, y, w, r, hx, hy }) {
  const value = `url("${MASK_URL}") ${x.toFixed(1)}px ${y.toFixed(1)}px / ${w.toFixed(1)}px ${(w * ASPECT).toFixed(1)}px no-repeat, radial-gradient(circle at ${hx.toFixed(1)}px ${hy.toFixed(1)}px, #000 ${r.toFixed(1)}px, transparent ${(r + 1).toFixed(1)}px)`;
  el.style.webkitMask = value;
  el.style.mask = value;
}
function clearMask(el) { el.style.webkitMask = 'none'; el.style.mask = 'none'; }
const farthest = (x, y, vw, vh) => Math.max(Math.hypot(x, y), Math.hypot(vw - x, y), Math.hypot(x, vh - y), Math.hypot(vw - x, vh - y));

export function initIntro({ gsap, lenis, flow }) {
  const intro = document.querySelector('.intro');
  if (!intro) return;
  const screen = intro.querySelector('.intro-screen');
  const brand = intro.querySelector('.intro-brand');
  const svg = intro.querySelector('.logo-lockup');
  const halo = intro.querySelector('.intro-halo');
  const haloGlow = halo?.querySelector('i');
  const tagline = intro.querySelector('.intro-tagline');
  const cue = intro.querySelector('.intro-cue');
  const choice = intro.querySelector('.lang-choice'); // first visit only (see lang.js)
  const hero = intro.querySelector('.hero');
  const heroImg = hero.querySelector('.hero-img');
  const shade = hero.querySelector('.hero-shade');
  const content = hero.querySelectorAll('.hero-content .eyebrow, .hero-title .line, .hero-lede, .hero-actions');
  const header = document.querySelector('[data-header]');
  const fab = document.querySelector('.fab-wa');
  const $ = s => svg.querySelector(s);
  const parts = { mark: $('.lg-mark'), head: $('.lg-head'), leaf: $('.lg-leaf'), type: $('.lg-type'), pill: $('.lg-pill'), swoosh: $('.lg-swoosh'), clipWord: $('.clip-word'), clipSwoosh: $('.clip-swoosh'), clipBody: $('.clip-body') };
  new Image().src = MASK_URL; // warm the cache before the first scroll
  const showHeader = () => header?.classList.add('is-visible');

  // 1. The logo assembles itself while the ribbon of light draws in behind it.
  //    The build and the scroll timeline never animate the same element, so neither can
  //    leave the other's parts hidden (the pill and the cue animate here; their wrappers on scroll).
  // Arriving from a language switch, the logo is already familiar: show it built.
  const atTop = window.scrollY < 40;
  const startAtTop = atTop && !arrivedBySwitch();
  gsap.set(brand, { autoAlpha: 1 });
  const build = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
    .from(parts.head, { scale: 0, transformOrigin: '50% 50%', duration: 1.2, ease: 'elastic.out(1, .5)' }, 0)
    .from(haloGlow, { scale: 0.2, autoAlpha: 0, duration: 1.8 }, 0.05)
    .from(parts.clipBody, { attr: { y: 400, height: 0 }, duration: 1.3 }, 0.12)
    .from(parts.leaf, { scale: 0, rotate: -40, transformOrigin: '8% 100%', duration: 1.5 }, 0.32)
    .from(parts.clipWord, { attr: { width: 0 }, duration: 1.5, ease: 'power3.inOut' }, 0.5)
    .from(parts.clipSwoosh, { attr: { width: 0 }, duration: 1.6, ease: 'power3.inOut' }, 0.85)
    .from(parts.pill, { autoAlpha: 0, x: -90, duration: 1.2 }, 1.05)
    .from(tagline.querySelectorAll('.tw'), { autoAlpha: 0, y: 22, stagger: 0.12, duration: 1 }, 1.4)
    .call(showHeader, null, 1.5)
    .from(cue.children, { autoAlpha: 0, y: 12, stagger: 0.08, duration: 0.9 }, 1.9);
  if (choice) build.from(choice.firstElementChild, { autoAlpha: 0, y: 18, scale: 0.96, duration: 1.1 }, 1.65);
  if (startAtTop) {
    lenis?.stop();
    flow?.hold();
    const go = () => { if (build.progress() === 0) { build.play(); flow?.reveal(); } };
    document.fonts.ready.then(go);
    setTimeout(go, 1200);
    build.eventCallback('onComplete', () => lenis?.start());
    setTimeout(() => { lenis?.start(); showHeader(); }, 2600); // never hold the page for long
  } else {
    build.progress(1);
    showHeader();
  }

  // The heartbeat travelling along the ribbon makes the figure's head beat and its halo glow.
  const st = { fill: 0, move: 0, grow: 0 };
  flow?.onBeat?.(() => {
    if (st.fill > 0.02 || build.isActive()) return;
    gsap.timeline()
      .to(parts.head, { scale: 1.16, transformOrigin: '50% 50%', duration: 0.09, ease: 'power2.out' })
      .to(parts.head, { scale: 1, duration: 0.7, ease: 'elastic.out(1, .4)' });
    if (halo) { halo.classList.add('is-beat'); setTimeout(() => halo.classList.remove('is-beat'), 140); }
  });

  // 2. Scroll: the mark fills with life, travels to the centre, and its head opens onto the photo.
  let geo = null;
  function measure() {
    const sr = screen.getBoundingClientRect();
    const r = svg.getBoundingClientRect();
    const unit = r.width / G.logo.w;
    const vw = sr.width, vh = sr.height;
    const w1 = Math.min(vw * 0.44, vh * 0.66);
    geo = { vw, vh, x0: r.left - sr.left + G.box.x * unit, y0: r.top - sr.top + G.box.y * unit, w0: G.box.w * unit, w1, x1: (vw - w1) / 2, y1: (vh - w1 * ASPECT) / 2 };
  }
  function render() {
    if (!geo) measure();
    if (st.fill <= 0.001) { hero.classList.remove('is-live'); return; }
    hero.classList.add('is-live');
    hero.style.opacity = Math.min(1, st.fill * 1.4);
    if (st.grow >= 0.999) { clearMask(hero); flow?.setActive(false); return; }
    flow?.setActive(true);
    const { vw, vh, x0, y0, w0, x1, y1, w1 } = geo;
    const m = st.move;
    const w = w0 + (w1 - w0) * m;
    const bx = x0 + (x1 - x0) * m, by = y0 + (y1 - y0) * m;
    const hx = bx + HEAD.x * w, hy = by + HEAD.y * w * ASPECT;
    const k = 1 + st.grow * 1.6; // the mark keeps swelling around its head while the circle opens
    const wk = w * k;
    const r0 = HEAD.r * wk * 0.98;
    const g = st.grow * st.grow;
    const r = r0 + (farthest(hx, hy, vw, vh) - r0) * g;
    applyMask(hero, { x: hx - HEAD.x * wk, y: hy - HEAD.y * wk * ASPECT, w: wk, r, hx, hy });
  }

  gsap.set(hero, { opacity: 0 });
  gsap.set(shade, { opacity: 0 });
  gsap.set(content, { autoAlpha: 0, y: 50 });
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: intro, start: 'top top', end: '+=240%', pin: intro.querySelector('.intro-pin'), scrub: 0.9, anticipatePin: 1,
      onRefresh: () => { measure(); render(); },
      onUpdate: self => fab?.classList.toggle('is-visible', self.progress > 0.84),
      onLeave: () => fab?.classList.add('is-visible')
    }
  });
  tl.to(st, { fill: 1, duration: 0.14, onUpdate: render }, 0)
    .to([parts.mark, halo], { opacity: 0, duration: 0.1 }, 0.03)
    .to(parts.type, { autoAlpha: 0, x: 140, duration: 0.16, ease: 'power2.in' }, 0)
    .to(parts.swoosh, { autoAlpha: 0, duration: 0.12 }, 0)
    .to([tagline, cue, choice].filter(Boolean), { autoAlpha: 0, y: 30, duration: 0.12 }, 0)
    .to(st, { move: 1, duration: 0.28, ease: 'power2.inOut', onUpdate: render }, 0.12)
    .fromTo(heroImg, { scale: 1.3 }, { scale: 1, duration: 0.86, ease: 'power1.out' }, 0.1)
    .to(st, { grow: 1, duration: 0.36, ease: 'power1.in', onUpdate: render }, 0.42)
    .to(shade, { opacity: 1, duration: 0.14 }, 0.7)
    .to(content, { autoAlpha: 1, y: 0, stagger: 0.025, duration: 0.12, ease: 'power2.out' }, 0.78)
    .to({}, { duration: 0.06 });
  if (!atTop) fab?.classList.add('is-visible');

  // The cue plays the reveal (to the end of the pinned intro) rather than skipping past it.
  cue?.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    const target = tl.scrollTrigger.end;
    if (lenis) { lenis.start(); lenis.scrollTo(target, { duration: 2.6, easing: t => 1 - Math.pow(1 - t, 3) }); }
    else window.scrollTo({ top: target, behavior: 'smooth' });
  });
}

// The closing scene runs the idea in reverse: the full-bleed photograph gathers back into the mark.
export function initClosing({ gsap }) {
  const section = document.querySelector('.closing');
  if (!section) return;
  const pin = section.querySelector('.closing-pin');
  const media = section.querySelector('.closing-media');
  const copy = section.querySelector('.closing-copy');
  const title = copy.querySelector('h2');
  const em = title.querySelector('em');
  const st = { k: 0 };
  let geo;
  function measure() {
    const vw = pin.clientWidth, vh = pin.clientHeight;
    const w = Math.min(vw * 0.36, vh * 0.34);
    const x = (vw - w) / 2, y = vh * 0.08;
    geo = { vw, vh, w, x, y, hx: x + HEAD.x * w, hy: y + HEAD.y * w * ASPECT };
  }
  function render() {
    if (!geo) measure();
    if (st.k <= 0.001) { clearMask(media); media.style.setProperty('--shade', 1); return; }
    const { vw, vh, w, hx, hy } = geo;
    const k = st.k;
    const scale = 1 + (1 - k) * 5; // the mark starts huge and settles to its final size
    const wk = w * scale;
    const r0 = HEAD.r * w * 0.98;
    const far = farthest(hx, hy, vw, vh);
    const e = 1 - Math.pow(1 - k, 2);
    applyMask(media, { x: hx - HEAD.x * wk, y: hy - HEAD.y * wk * ASPECT, w: wk, r: far + (r0 - far) * e, hx, hy });
  }
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: section, start: 'top top', end: '+=150%', pin, scrub: 0.9, onRefresh: () => { measure(); render(); } }
  })
    .to(st, { k: 1, duration: 1, ease: 'power1.inOut', onUpdate: render }, 0)
    .to(media, { '--shade': 0, duration: 0.5 }, 0.3)
    .to(copy, { y: () => pin.clientHeight * 0.17, duration: 0.8 }, 0.2)
    .to(title, { color: '#0b1d3a', duration: 0.4 }, 0.5)
    .to(em, { color: '#1450d2', duration: 0.4 }, 0.5)
    .to({}, { duration: 0.15 });
}
