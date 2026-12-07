// Navigation, menu, dialogs, toasts and "Book" buttons. Works with or without smooth scrolling.
export function initUI({ lenis, ScrollTrigger, booking }) {
  const root = document.documentElement;
  const header = document.querySelector('[data-header]');
  const menu = document.getElementById('menu');
  const menuBtn = document.querySelector('.menu-btn');
  const dialog = document.getElementById('dialog');
  const dialogContent = dialog.querySelector('.dialog-content');
  const toastEl = document.querySelector('.toast');
  const progress = document.querySelector('.header-progress span');
  let lastFocus = null;
  let toastTimer;

  const scrollToTarget = (target, onDone) => {
    const offset = target.id === 'top' ? 0 : -84;
    if (lenis) { lenis.start(); lenis.scrollTo(target, { offset, duration: 1.6, onComplete: onDone }); } // start(): the intro may still hold the page
    else { target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); onDone?.(); }
  };

  // Menu
  const setMenu = open => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? menuBtn.dataset.labelClose : menuBtn.dataset.labelOpen);
    root.style.overflow = open ? 'hidden' : '';
    open ? lenis?.stop() : lenis?.start();
    if (open) menu.querySelector('a')?.focus();
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
  matchMedia('(min-width: 1081px)').addEventListener('change', e => { if (e.matches && !menu.hidden) setMenu(false); });

  // In-page links and "Book" buttons
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    if (!menu.hidden) setMenu(false);
    if (dialog.open) dialog.close();
    if (link.hasAttribute('data-book')) booking?.select(link.dataset.book);
    scrollToTarget(target, () => {
      if (link.hasAttribute('data-book')) {
        const first = target.querySelector('input[name="doctor"]:checked') ? target.querySelector('input[name="day"], [data-date-input]') : target.querySelector('input[name="doctor"]');
        first?.focus({ preventScroll: true });
      }
    });
    history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`);
  });

  // Dialogs: doctor profiles, credits, privacy
  const openDialog = tplId => {
    const tpl = document.getElementById(tplId);
    if (!tpl) return;
    lastFocus = document.activeElement;
    dialogContent.replaceChildren(tpl.content.cloneNode(true));
    dialog.showModal();
    lenis?.stop();
    dialog.querySelector('.dialog-panel').scrollTop = 0;
  };
  dialog.querySelector('.dialog-panel').setAttribute('data-lenis-prevent', '');
  menu.setAttribute('data-lenis-prevent', '');
  document.addEventListener('click', e => {
    const profile = e.target.closest('[data-profile]');
    const other = e.target.closest('[data-dialog]');
    if (profile) openDialog(`tpl-profile-${profile.dataset.profile}`);
    else if (other) openDialog(`tpl-${other.dataset.dialog}`);
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    lenis?.start();
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  });

  // Header: active section and reading progress
  const navLinks = [...document.querySelectorAll('.header-nav a')];
  if (ScrollTrigger) {
    navLinks.forEach(a => {
      const section = document.querySelector(a.getAttribute('href'));
      if (section) ScrollTrigger.create({ trigger: section, start: 'top 45%', end: 'bottom 45%', onToggle: self => a.classList.toggle('is-active', self.isActive) });
    });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => { progress.style.transform = `scaleX(${self.progress.toFixed(4)})`; } });
  } else {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  header?.classList.add('is-ready');

  // The map's pin pulse steps aside once the visitor clicks into the map (focus moves into the iframe).
  const findMap = document.querySelector('.find-map');
  if (findMap) addEventListener('blur', () => setTimeout(() => { if (document.activeElement === findMap.querySelector('iframe')) findMap.classList.add('is-used'); }));

  // The floating WhatsApp button steps aside where it would only repeat (the form) or cover links (the footer).
  const fab = document.querySelector('.fab-wa');
  if (fab && 'IntersectionObserver' in window) {
    const inView = new Set();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      fab.classList.toggle('is-tucked', inView.size > 0);
    }, { rootMargin: '-12% 0px -12% 0px' });
    document.querySelectorAll('.booking-form, .find-map, .site-footer').forEach(el => io.observe(el));
  }

  return {
    toast(message) {
      toastEl.textContent = message;
      toastEl.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 5200);
    }
  };
}
