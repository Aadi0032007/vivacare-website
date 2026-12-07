// English or हिन्दी. Every language link (the first-visit choice on the opening screen, the header,
// the menu and the footer) carries data-lang. Choosing remembers the language on this device, so the
// English home page sends returning Hindi readers straight to /hi/ (see renderHead in render.js),
// and switching opens the other page at the section you were reading.
const KEY = 'vc-lang';

export function initLang() {
  const root = document.documentElement;
  const current = root.lang.toLowerCase().startsWith('hi') ? 'hi' : 'en';

  const remember = lang => { try { localStorage.setItem(KEY, lang); } catch { /* private mode: just switch */ } };
  // The section in view, so the other language opens at the same place.
  const place = () => {
    let id = '';
    document.querySelectorAll('main > section[id]').forEach(s => { if (s.getBoundingClientRect().top <= innerHeight * 0.4) id = s.id; });
    return id && id !== 'top' ? `#${id}` : '';
  };
  // Choosing the language you are already reading simply puts the question away.
  const dismiss = () => {
    root.classList.add('lang-chosen');
    setTimeout(() => root.classList.remove('lang-ask', 'lang-chosen'), 650);
  };

  document.addEventListener('click', e => {
    const link = e.target.closest('a[data-lang]');
    if (!link || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const lang = link.dataset.lang;
    remember(lang);
    e.preventDefault();
    if (lang === current) { dismiss(); return; }
    try { sessionStorage.setItem('vc-switched', '1'); } catch { /* the intro simply plays again */ }
    location.href = link.getAttribute('href') + place();
  });
}

// True once, on the page opened by a language switch: the intro then skips its opening build.
export function arrivedBySwitch() {
  try {
    const yes = sessionStorage.getItem('vc-switched') === '1';
    sessionStorage.removeItem('vc-switched');
    return yes;
  } catch { return false; }
}
