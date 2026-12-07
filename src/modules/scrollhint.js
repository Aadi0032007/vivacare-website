// A gentle "keep scrolling" prompt for the scenes where the page holds still while the story plays
// (the logo reveal and the closing). It appears only when a visitor pauses partway through one of
// those scenes, disappears on the next scroll, and shows at most twice per scene.
const IDLE_MS = 2600;

export function initScrollHint({ lenis }) {
  const el = document.querySelector('.scroll-hint');
  const zones = [...document.querySelectorAll('[data-scroll-zone]')];
  if (!el || !zones.length) return;
  const shown = new Map();
  let timer = 0;

  const blocked = () => !document.getElementById('menu')?.hidden || document.getElementById('dialog')?.open;
  // How far through a pinned scene we are (0 to 1), or -1 when the scene is not filling the screen.
  const progressIn = zone => {
    const r = zone.getBoundingClientRect();
    const span = r.height - innerHeight;
    if (span < 40 || r.top > 1 || r.bottom < innerHeight - 1) return -1;
    return -r.top / span;
  };
  const check = () => {
    if (blocked()) return;
    for (const zone of zones) {
      const p = progressIn(zone);
      // At the very start the intro has its own cue; near the end the page is about to move on.
      if (p < 0.03 || p > 0.97) continue;
      const count = shown.get(zone) || 0;
      if (count >= 2) continue;
      shown.set(zone, count + 1);
      el.classList.add('is-visible');
      return;
    }
  };
  const arm = () => {
    el.classList.remove('is-visible');
    clearTimeout(timer);
    timer = setTimeout(check, IDLE_MS);
  };
  if (lenis) lenis.on('scroll', arm);
  else addEventListener('scroll', arm, { passive: true });
  arm();
}
