import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initFlow } from './modules/flow.js';
import { initIntro, initClosing } from './modules/intro.js';
import { initScenes } from './modules/scenes.js';
import { initCursor } from './modules/cursor.js';
import { initBooking } from './modules/booking.js';
import { initUI } from './modules/ui.js';
import { initScrollHint } from './modules/scrollhint.js';
import { initLang } from './modules/lang.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Without motion (or if anything below fails) the page stays a calm, complete, scrollable document.
let lenis = null;
if (!reduceMotion) {
  try {
    lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 0.95, anchors: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } catch (err) {
    console.warn('Smooth scrolling unavailable', err);
    lenis = null;
  }
}

initLang();
const api = {};
const booking = initBooking({ toast: message => api.toast?.(message) });
const ui = initUI({ lenis, ScrollTrigger: reduceMotion ? null : ScrollTrigger, booking });
api.toast = ui.toast;

if (reduceMotion) {
  initFlow({ reduce: true });
  document.querySelector('.fab-wa')?.classList.add('is-visible');
} else {
  try {
    root.classList.add('motion');
    const flow = initFlow();
    initIntro({ gsap, lenis, flow });
    initScenes({ gsap, ScrollTrigger, SplitText });
    initClosing({ gsap });
    initCursor({ gsap });
    initScrollHint({ lenis });
    if (location.hash && location.hash.length > 1) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) requestAnimationFrame(() => lenis ? lenis.scrollTo(target, { offset: -84, immediate: true }) : target.scrollIntoView());
    }
  } catch (err) {
    console.error('Motion setup failed; showing the static page instead.', err);
    ScrollTrigger.getAll().forEach(t => t.kill());
    root.classList.remove('motion', 'has-cursor');
    lenis?.destroy();
  }
}
