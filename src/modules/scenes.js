// Scroll-driven scenes after the intro. Everything here enhances content that is already
// readable without it; nothing hides content permanently.
export function initScenes({ gsap, ScrollTrigger, SplitText }) {
  const q = (s, root = document) => [...root.querySelectorAll(s)];
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Headings rise line by line from behind a mask.
  document.fonts.ready.then(() => {
    q('h2.split').forEach(el => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
        onSplit: self => gsap.from(self.lines, { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 86%', once: true } })
      });
    });

    // Manifesto: words light up as you read.
    const manifesto = document.querySelector('[data-fill]');
    if (manifesto) {
      SplitText.create(manifesto, {
        type: 'words', wordsClass: 'w', autoSplit: true,
        onSplit: self => gsap.fromTo(self.words, { opacity: 0.13 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: manifesto, start: 'top 78%', end: 'bottom 42%', scrub: true } })
      });
    }
    ScrollTrigger.refresh();
  });

  // Gentle fade-up for supporting blocks.
  q('.section-sub, .promises-sub, .booking-how, .booking-form, .visit-card, .faq-item, .founder-lede, .founder-stats, .founder-actions, .anatomy-legend, .phone-caption, .find-lede, .find-facts, .find-actions, .find-open, .find-map, .footer-top > *').forEach(el => {
    gsap.from(el, { autoAlpha: 0, y: 36, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // Anatomy: each step lights up its part of the mark.
  const visual = document.querySelector('.anatomy-visual');
  const steps = q('.anatomy-step');
  if (visual && steps.length) {
    const activate = step => {
      visual.dataset.active = step.dataset.step;
      steps.forEach(s => s.classList.toggle('is-active', s === step));
    };
    steps.forEach(step => ScrollTrigger.create({ trigger: step, start: 'top 62%', end: 'bottom 62%', onToggle: self => self.isActive && activate(step) }));
    ScrollTrigger.create({ trigger: '.anatomy', start: 'top 70%', once: true, onEnter: () => { if (!visual.dataset.active) activate(steps[0]); } });
    gsap.from('.anatomy-stage', { scale: 0.86, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.anatomy', start: 'top 75%', once: true } });
  }

  // Founder: layered parallax, count-up, and the gold timeline drawing itself.
  gsap.to('.founder-bg-img', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.founder', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.portrait-frame img', { yPercent: -6 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.portrait', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.consult', { y: 80 }, { y: -40, ease: 'none', scrollTrigger: { trigger: '.founder-visual', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.portrait-frame', { clipPath: 'inset(100% 0 0 0 round 260px 260px 30px 30px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.portrait', start: 'top 82%', once: true } });
  q('[data-count]').forEach(el => {
    const target = Number(el.dataset.count);
    const fmt = new Intl.NumberFormat('en-IN');
    const o = { v: 0 };
    gsap.to(o, { v: target, duration: 2.4, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true }, onStart: () => { el.textContent = '0'; }, onUpdate: () => { el.textContent = fmt.format(Math.round(o.v)); } });
  });
  const line = document.querySelector('.journey-line path');
  if (line) {
    const len = line.getTotalLength();
    gsap.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.journey', start: 'top 80%', end: 'bottom 70%', scrub: true } });
  }
  gsap.from('.journey-item', { autoAlpha: 0, y: 40, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.journey', start: 'top 78%', once: true } });

  // Four promises: the tagline lights up word by word, then the specialties ride sideways on desktop.
  const words = q('[data-tagline] .tw');
  if (words.length) {
    ScrollTrigger.create({
      trigger: '[data-tagline]', start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: self => words.forEach((w, i) => w.classList.toggle('is-lit', self.progress > (i + 0.5) / words.length * 0.9))
    });
  }
  const section = document.querySelector('.promises');
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px) and (min-height: 600px)', () => {
    section.classList.add('is-horizontal');
    const track = section.querySelector('.promises-track');
    const bars = q('.pp i', section);
    const count = section.querySelector('[data-pp-count]');
    const distance = () => track.scrollWidth - window.innerWidth;
    const ride = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: '.promises-pin', start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: self => {
          bars.forEach((b, i) => b.style.setProperty('--p', Math.min(1, Math.max(0, self.progress * bars.length - i)).toFixed(3)));
          if (count) count.textContent = String(Math.round(self.progress * (bars.length - 1)) + 1).padStart(2, '0');
          section.classList.toggle('is-ride-end', self.progress > 0.94);
        }
      }
    });
    q('.promise', section).forEach(panel => {
      const img = panel.querySelector('.promise-img');
      gsap.fromTo(img, { scale: 1.25, xPercent: -6 }, { scale: 1.05, xPercent: 6, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: ride, start: 'left right', end: 'right left', scrub: true } });
      gsap.from(panel.querySelectorAll('.promise-specialty, .promise-word, .promise-lede, .promise-text, .promise-focus, .promise-doctor'), { autoAlpha: 0, x: 80, stagger: 0.06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: panel, containerAnimation: ride, start: 'left 65%', once: true } });
    });
    return () => section.classList.remove('is-horizontal');
  });
  mm.add('(max-width: 1023px), (max-height: 599px)', () => {
    q('.promise', section).forEach(panel => {
      gsap.fromTo(panel.querySelector('.promise-img'), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from(panel, { autoAlpha: 0, y: 60, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: panel, start: 'top 88%', once: true } });
    });
  });

  initLens(gsap, finePointer);

  // Doctors: cards rise in, then lean towards the pointer.
  gsap.from('.doctor-card', { autoAlpha: 0, y: 70, rotateX: 8, stagger: 0.1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.doctor-grid', start: 'top 85%', once: true } });
  if (finePointer) {
    q('[data-tilt]').forEach(card => {
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        rx((0.5 - py) * 10); ry((px - 0.5) * 12);
        card.style.setProperty('--gx', `${px * 100}%`); card.style.setProperty('--gy', `${py * 100}%`);
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  // The pillars: the arch draws itself up to the mark, then the two managers' cards rise beneath it.
  const arch = document.querySelector('.pillars-arch path');
  if (arch) {
    const len = arch.getTotalLength();
    gsap.fromTo(arch, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.pillars-stage', start: 'top 88%', end: 'top 45%', scrub: true } });
  }
  gsap.from('.pillars-mark', { scale: 0.5, autoAlpha: 0, duration: 1.2, ease: 'elastic.out(1, .55)', scrollTrigger: { trigger: '.pillars-stage', start: 'top 70%', once: true } });
  gsap.from('.pillar', { autoAlpha: 0, y: 70, stagger: 0.14, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.pillars-grid', start: 'top 88%', once: true } });

  // Booking: the phone floats, and the clinic "replies" once it is in view.
  const bookingVisual = document.querySelector('.booking-visual');
  if (bookingVisual) {
    gsap.fromTo('.phone', { y: 40 }, { y: -12, ease: 'none', scrollTrigger: { trigger: bookingVisual, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.booking-photo img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: bookingVisual, start: 'top bottom', end: 'bottom top', scrub: true } });
    ScrollTrigger.create({ trigger: bookingVisual, start: 'top 70%', once: true, onEnter: () => { bookingVisual.classList.add('is-live'); setTimeout(() => bookingVisual.classList.add('is-replied'), 2200); } });
  }

  // Visit: slow parallax over Hundru Falls.
  gsap.fromTo('.visit-img', { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.visit', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Footer signature: the wordmark lights up in the logo's colours wherever the pointer goes.
  const word = document.querySelector('[data-spotlight]');
  if (word) {
    const fill = word.querySelector('.wordmark-fill');
    const spot = { x: 0.5, y: 0.5, r: 0 };
    const paint = () => { fill.style.setProperty('--sx', `${spot.x * 100}%`); fill.style.setProperty('--sy', `${spot.y * 100}%`); fill.style.setProperty('--sr', `${spot.r}px`); };
    if (finePointer) {
      word.addEventListener('pointermove', e => {
        const r = fill.getBoundingClientRect();
        gsap.to(spot, { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, r: Math.max(160, r.width * 0.16), duration: 0.5, ease: 'power3.out', onUpdate: paint });
      });
      word.addEventListener('pointerleave', () => gsap.to(spot, { r: 0, duration: 0.8, ease: 'power3.out', onUpdate: paint }));
    } else {
      gsap.fromTo(spot, { x: -0.1, r: 140 }, { x: 1.1, ease: 'none', onUpdate: paint, scrollTrigger: { trigger: word, start: 'top bottom', end: 'bottom 60%', scrub: true } });
    }
  }

  // Keep measurements honest once images have loaded.
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

// "Care reads the person": the pointer (or, on touch screens, a slow drifting lens)
// brings colour back to a cold, clinical image.
function initLens(gsap, finePointer) {
  const lens = document.querySelector('[data-lens]');
  if (!lens) return;
  const layer = lens.querySelector('.lens-color');
  const s = { x: 0.62, y: 0.42, r: 0 };
  const paint = () => {
    const w = lens.clientWidth, h = lens.clientHeight;
    const value = `radial-gradient(circle ${s.r.toFixed(1)}px at ${(s.x * w).toFixed(1)}px ${(s.y * h).toFixed(1)}px, #000 0, #000 ${(s.r * 0.72).toFixed(1)}px, transparent ${s.r.toFixed(1)}px)`;
    layer.style.webkitMaskImage = value;
    layer.style.maskImage = value;
  };
  if (finePointer) {
    const toX = gsap.quickTo(s, 'x', { duration: 0.55, ease: 'power3.out', onUpdate: paint });
    const toY = gsap.quickTo(s, 'y', { duration: 0.55, ease: 'power3.out', onUpdate: paint });
    lens.addEventListener('pointerenter', () => gsap.to(s, { r: 150, duration: 0.8, ease: 'expo.out', onUpdate: paint }));
    lens.addEventListener('pointermove', e => {
      const r = lens.getBoundingClientRect();
      toX((e.clientX - r.left) / r.width); toY((e.clientY - r.top) / r.height);
    });
  }
  // A drifting lens so the idea still lands on touch screens, or before the pointer arrives.
  const drift = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'sine.inOut', duration: 3.2, onUpdate: paint } })
    .to(s, { x: 0.34, y: 0.5 }).to(s, { x: 0.55, y: 0.3 }).to(s, { x: 0.72, y: 0.55 }).to(s, { x: 0.62, y: 0.42 });
  gsap.timeline({ scrollTrigger: { trigger: lens, start: 'top 60%', end: 'bottom 20%', onEnter: () => start(), onEnterBack: () => start(), onLeave: () => drift.pause(), onLeaveBack: () => drift.pause() } });
  function start() {
    if (s.r < 1) gsap.to(s, { r: finePointer ? 150 : 130, duration: 1.2, ease: 'expo.out', onUpdate: paint });
    if (!finePointer || !lens.matches(':hover')) drift.play();
  }
  if (finePointer) {
    lens.addEventListener('pointerenter', () => drift.pause());
    lens.addEventListener('pointerleave', () => { if (lens.getBoundingClientRect().bottom > 0) drift.play(); });
  }
}
