// Builds each page's markup at build time (see vite.config.js): English at /, Hindi at /hi/.
// The result is plain, readable HTML: the page works before (and without) JavaScript,
// and main.js only layers motion and interaction on top.
// Words come from i18n/en.js or i18n/hi.js; clinic facts from data.js (translated by i18n/index.js).
import { icon } from './icons.js';
import { logoLockup, markAnatomy, wordmark } from './brand/logo.js';
import { dictionaries, contentFor, otherLanguage } from './i18n/index.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The language being rendered. Set by renderPage / renderHead / renderJsonLd (all synchronous).
let t, c;
const use = lang => { t = dictionaries[lang] || dictionaries.en; c = contentFor(t.lang); };

const photo = {
  family: { src: '/images/photos/family', widths: [900, 1600, 2400], w: 2400, h: 1600 },
  hands: { src: '/images/photos/hands', widths: [1000, 2000], w: 2000, h: 1333 },
  booking: { src: '/images/photos/booking', widths: [700, 1300], w: 1300, h: 1847, position: '60% 30%' },
  walk: { src: '/images/photos/walk', widths: [800, 1500], w: 1500, h: 2250, position: '50% 45%' },
  valley: { src: '/images/photos/valley-night', widths: [1000, 2200], w: 2200, h: 1315 },
  hundru: { src: '/images/photos/hundru', widths: [1000, 2200], w: 2200, h: 1650 },
  consult: { src: '/images/doctors/niraj-consultation', widths: [800, 1400], w: 1400, h: 1120 }
};

function img(p, { sizes = '100vw', cls = '', eager = false, alt = p.alt ?? '', position = p.position } = {}) {
  const srcset = p.widths.map(w => `${p.src}-${w}.webp ${w}w`).join(', ');
  const style = position ? ` style="object-position:${position}"` : '';
  const load = eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  return `<img${cls ? ` class="${cls}"` : ''} src="${p.src}-${p.widths.at(-1)}.webp" srcset="${srcset}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(alt)}" ${load}${style}>`;
}

const doctorPhoto = (d, sizes, cls = '') => d.photo
  ? img({ ...d.photo, alt: t.photos.portrait(d.name) }, { sizes, cls })
  : `<span class="monogram ${cls}" aria-hidden="true"><img class="monogram-mark" src="/brand/vivacare-mark.svg" alt="" width="406" height="363" loading="lazy"><span>${d.initials}</span></span>`;

const avatar = d => `<span class="avatar avatar-${d.colour}">${d.photo ? `<img src="${d.photo.src}-${d.photo.widths[0]}.webp" alt="" width="80" height="80" loading="lazy" style="object-position:${d.photo.position}">` : `<span>${d.initials}</span>`}</span>`;

const waButton = (label, { doctor = '', cls = '', aria = '' } = {}) => `<a class="btn btn-wa magnetic ${cls}" href="#book" data-book="${doctor}" data-cursor="whatsapp"${aria ? ` aria-label="${esc(aria)}"` : ''}>${icon('whatsapp')}<span>${label}</span></a>`;

const tagline = (cls = '') => `<span class="tagline ${cls}">${c.promises.map(p => `<span class="tw tw-${p.colour}">${p.word}</span>`).join(' ')}</span>`;

const navHrefs = ['#story', '#founder', '#care', '#doctors', '#visit'];
const nav = () => navHrefs.map((h, i) => [h, t.header.nav[i]]);

// A link to the same page in the other language. lang.js remembers the choice and keeps your place.
function langSwitch(cls) {
  const o = dictionaries[otherLanguage(t.lang)];
  return `<a class="lang-switch ${cls}" href="${o.path}" hreflang="${o.html}" lang="${o.html}" data-lang="${o.lang}" title="${esc(o.header.switchTitle)}"><span class="ls-glyph" aria-hidden="true">${o.glyph}</span><span>${o.name}</span></a>`;
}

function header() {
  return `
<a class="skip-link" href="#main">${t.header.skip}</a>
<header class="site-header" data-header>
  <div class="header-inner">
    <a class="header-logo" href="#top" aria-label="${esc(t.header.logo)}"><img src="/brand/vivacare-logo.svg" alt="Vivacare by Dr Niraj" width="2740" height="456"></a>
    <nav class="header-nav" aria-label="${esc(t.header.navLabel)}">${nav().map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav>
    ${langSwitch('header-lang')}
    ${waButton(t.header.book, { cls: 'btn-sm header-book', aria: t.common.bookOnWhatsApp })}
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="${esc(t.header.menuOpen)}" data-label-open="${esc(t.header.menuOpen)}" data-label-close="${esc(t.header.menuClose)}"><span></span><span></span></button>
  </div>
  <div class="header-progress" aria-hidden="true"><span></span></div>
</header>
<div class="menu" id="menu" hidden>
  <nav class="menu-nav" aria-label="${esc(t.header.menuLabel)}">${nav().map(([h, l], i) => `<a href="${h}"><small>0${i + 1}</small>${l}</a>`).join('')}</nav>
  <div class="menu-foot">${waButton(t.common.bookOnWhatsApp)}<div class="menu-row"><a class="menu-call" href="tel:${c.clinic.phone}">${icon('phone')} ${c.clinic.phoneDisplay}</a>${langSwitch('menu-lang')}</div></div>
</div>`;
}

// First visit only (see the inline script in renderHead): English or Hindi, asked on the opening screen.
function languageChoice() {
  const option = d => `<a class="lc-option" href="${d.path}" hreflang="${d.html}" lang="${d.html}" data-lang="${d.lang}"><span class="lc-glyph" aria-hidden="true">${d.glyph}</span>${d.name}</a>`;
  const { en, hi } = dictionaries;
  return `
      <div class="lang-choice" role="group" aria-labelledby="lc-label">
        <div class="lc-card">
          <p class="lc-label" id="lc-label"><span lang="en">${en.chooser.label}</span><span class="lc-dot" aria-hidden="true"></span><span lang="hi">${hi.chooser.label}</span></p>
          <div class="lc-options">${option(en)}${option(hi)}</div>
        </div>
      </div>`;
}

function intro() {
  return `
<section class="intro" id="top" aria-label="${esc(t.intro.label)}" data-scroll-zone>
  <div class="intro-pin">
    <div class="intro-screen">
      <canvas class="flow-canvas" aria-hidden="true"></canvas>
      <div class="intro-brand">
        <div class="intro-logo"><span class="intro-halo" aria-hidden="true"><i></i></span>${logoLockup('lg')}</div>
        <p class="intro-tagline">${tagline()}</p>
      </div>${languageChoice()}
      <a class="intro-cue" href="#story"><span class="cue-track"><span class="cue-dot"></span></span><span class="cue-text"><span class="hint-fine">${t.intro.cueFine}</span><span class="hint-touch">${t.intro.cueTouch}</span></span></a>
    </div>
    <div class="hero" id="hero">
      <div class="hero-media">${img(photo.family, { eager: true, cls: 'hero-img', position: '50% 22%', alt: t.photos.family })}</div>
      <div class="hero-shade" aria-hidden="true"></div>
      <div class="hero-content container">
        <p class="eyebrow eyebrow-light">${icon('pin')} ${t.hero.eyebrow}</p>
        <h1 class="hero-title"><span class="line">${t.hero.line1}</span> <span class="line"><em>${t.hero.line2}</em></span></h1>
        <p class="hero-lede">${t.hero.lede}</p>
        <div class="hero-actions">${waButton(t.common.bookOnWhatsApp, { cls: 'btn-lg' })}<a class="btn btn-glass magnetic" href="#founder">${t.hero.meet} ${icon('arrow')}</a></div>
      </div>
    </div>
  </div>
</section>`;
}

function manifesto() {
  return `
<section class="manifesto" id="story" aria-labelledby="story-title">
  <div class="container">
    <h2 class="eyebrow" id="story-title">${icon('leaf')} ${t.manifesto.eyebrow}</h2>
    <p class="manifesto-text" data-fill>${t.manifesto.text}</p>
  </div>
</section>`;
}

function anatomySection() {
  return `
<section class="anatomy" aria-labelledby="anatomy-title">
  <div class="container anatomy-grid">
    <div class="anatomy-visual">
      <div class="anatomy-stage">
        <span class="anatomy-halo" aria-hidden="true"></span>
        ${markAnatomy('an')}
      </div>
      <ul class="anatomy-legend" aria-hidden="true">${c.anatomy.map(a => `<li data-part="${a.part}">${a.label}</li>`).join('')}</ul>
    </div>
    <div class="anatomy-copy">
      <p class="eyebrow">${t.anatomy.eyebrow}</p>
      <h2 id="anatomy-title" class="split">${t.anatomy.title}</h2>
      <ol class="anatomy-steps">${c.anatomy.map((a, i) => `
        <li class="anatomy-step" data-step="${a.part}">
          <span class="step-num">0${i + 1}</span>
          <div><p class="step-label">${a.label}</p><h3>${a.title}</h3><p>${a.text}</p></div>
        </li>`).join('')}
      </ol>
    </div>
  </div>
</section>`;
}

function founder() {
  const lead = c.doctors[0];
  const f = t.founder;
  return `
<section class="founder" id="founder" aria-labelledby="founder-title">
  <div class="founder-bg" aria-hidden="true">${img(photo.valley, { cls: 'founder-bg-img' })}</div>
  <div class="container founder-grid">
    <div class="founder-visual">
      <figure class="portrait" data-cursor="view" data-cursor-label="${esc(f.cursor)}" data-profile="${lead.id}">
        <div class="portrait-frame">${img({ ...lead.photo, alt: t.photos.founderPortrait }, { sizes: '(min-width: 1000px) 32vw, 80vw', cls: 'parallax-img', position: lead.photo.position })}</div>
        <figcaption><strong>${f.name}</strong><span>${f.role}</span></figcaption>
      </figure>
      <figure class="consult">${img(photo.consult, { sizes: '(min-width: 1000px) 22vw, 50vw', alt: t.photos.consult })}<figcaption>${f.consult}</figcaption></figure>
    </div>
    <div class="founder-copy">
      <p class="eyebrow eyebrow-gold">${icon('heart')} ${f.eyebrow}</p>
      <h2 id="founder-title" class="split">${f.title}</h2>
      <p class="founder-lede">${f.lede}</p>
      <dl class="founder-stats">
        <div class="stat"><dt><span data-count="35000">35,000</span>+</dt><dd>${f.stats[0]}</dd></div>
        <div class="stat"><dt>1982</dt><dd>${f.stats[1]}</dd></div>
        <div class="stat"><dt>4</dt><dd>${f.stats[2]}</dd></div>
      </dl>
      <div class="founder-actions">${waButton(t.common.bookWith(lead.short), { doctor: lead.id })}<button class="link-btn link-light" type="button" data-profile="${lead.id}">${f.fullProfile} ${icon('arrow')}</button></div>
    </div>
  </div>
  <div class="container journey">
    <h3 class="journey-title">${f.journey}</h3>
    <div class="journey-track">
      <svg class="journey-line" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C 120 10, 220 10, 330 32 S 560 58, 680 30 S 880 6, 1000 24" /></svg>
      <ol class="journey-list">${c.journey.map(j => `
        <li class="journey-item"><span class="journey-dot" aria-hidden="true"></span><p class="journey-mark">${j.mark}</p><h4>${j.title}</h4><p class="journey-place">${j.place}</p><p class="journey-text">${j.text}</p></li>`).join('')}
      </ol>
    </div>
  </div>
</section>`;
}

function promisesSection() {
  return `
<section class="promises" id="care" aria-labelledby="care-title">
  <div class="container promises-intro">
    <p class="eyebrow">${icon('sparkle')} ${t.promises.eyebrow}</p>
    <h2 id="care-title" class="tagline-big" data-tagline>${tagline()}</h2>
    <p class="promises-sub">${t.promises.sub}</p>
  </div>
  <div class="promises-pin">
    <div class="promises-track">${c.promises.map((p, i) => {
      const d = c.doctors[p.doctor];
      return `
      <article class="promise promise-${p.colour}" aria-labelledby="promise-${i}">
        <div class="promise-media">${img(p.image, { sizes: '(min-width: 1000px) 45vw, 100vw', cls: 'promise-img' })}<span class="promise-index" aria-hidden="true">0${i + 1}</span></div>
        <div class="promise-body">
          <p class="promise-specialty">${icon(p.colour)} ${d.specialty}</p>
          <h3 id="promise-${i}" class="promise-word">${p.word}</h3>
          <p class="promise-lede">${p.lede}</p>
          <p class="promise-text">${p.body}</p>
          <ul class="promise-focus">${d.focus.map(f => `<li>${f}</li>`).join('')}</ul>
          <div class="promise-doctor">${avatar(d)}<div><strong>${d.name}</strong><span>${d.role}</span></div>${waButton(t.common.book, { doctor: d.id, cls: 'btn-sm' })}</div>
        </div>
      </article>`;
    }).join('')}
    </div>
    <div class="promises-progress" aria-hidden="true">
      <span class="pp-count"><b data-pp-count>01</b> / ${String(c.promises.length).padStart(2, '0')}</span>
      <span class="pp-bars">${c.promises.map(p => `<span class="pp pp-${p.colour}"><i></i></span>`).join('')}</span>
      <span class="pp-hint"><span class="hint-fine">${t.common.keepScrolling}</span><span class="hint-touch">${t.common.keepSwiping}</span><span class="pp-arrow">${icon('arrow')}</span></span>
    </div>
  </div>
</section>`;
}

function lens() {
  return `
<section class="lens" aria-labelledby="lens-title" data-lens data-cursor="lens">
  <div class="lens-media">
    ${img(photo.hands, { cls: 'lens-base', alt: t.photos.hands })}
    <div class="lens-chart" aria-hidden="true">
      <svg class="lens-ecg" viewBox="0 0 1200 120" preserveAspectRatio="none"><path d="M0 60 H260 l18 -8 14 8 h40 l12 -46 16 92 12 -54 h70 l20 -10 18 10 H760 l18 -8 14 8 h40 l12 -46 16 92 12 -54 h70 l20 -10 18 10 H1200"/></svg>
      <dl class="lens-vitals" lang="en"><div><dt>BP</dt><dd>128/84</dd></div><div><dt>SpO₂</dt><dd>98%</dd></div><div><dt>HR</dt><dd>72</dd></div><div><dt>BMI</dt><dd>24.1</dd></div></dl>
    </div>
    <div class="lens-color" aria-hidden="true">${img(photo.hands, { cls: 'lens-color-img', alt: '' })}</div>
  </div>
  <div class="container lens-copy">
    <p class="eyebrow eyebrow-light">${t.lens.eyebrow}</p>
    <h2 id="lens-title" class="split">${t.lens.title}</h2>
    <p class="lens-hint"><span class="hint-dot" aria-hidden="true"></span><span class="hint-fine">${t.lens.hintFine}</span><span class="hint-touch">${t.lens.hintTouch}</span></p>
  </div>
</section>`;
}

function doctorsSection() {
  return `
<section class="doctors" id="doctors" aria-labelledby="doctors-title">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">${icon('stethoscope')} ${t.doctors.eyebrow}</p><h2 id="doctors-title" class="split">${t.doctors.title}</h2></div>
      <p class="section-sub">${t.doctors.sub}</p>
    </div>
    <div class="doctor-grid">${c.doctors.map(d => `
      <article class="doctor-card doc-${d.colour}" data-tilt>
        <div class="doctor-visual">
          ${doctorPhoto(d, '(min-width: 1100px) 22vw, (min-width: 640px) 45vw, 90vw', 'doctor-img')}
          <span class="doctor-chip">${icon(d.colour)} ${d.specialty}</span>
          ${d.lead ? `<span class="doctor-lead">${t.common.founder}</span>` : ''}
          <span class="doctor-glare" aria-hidden="true"></span>
        </div>
        <div class="doctor-body">
          <h3>${d.name}</h3>
          <p class="doctor-role">${d.role}</p>
          <p class="doctor-quals" lang="en">${d.qualifications.join(' · ')}</p>
          <div class="doctor-actions">${waButton(t.common.book, { doctor: d.id, cls: 'btn-sm' })}<button class="link-btn" type="button" data-profile="${d.id}">${t.common.profile} ${icon('arrow')}</button></div>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>`;
}

// The clinic's two managers, drawn as two pillars under an arch that holds up the Vivacare mark.
function pillars() {
  const p = t.pillars;
  const doctorName = id => c.doctors.find(d => d.id === id)?.name || '';
  return `
<section class="pillars" id="team" aria-labelledby="pillars-title">
  <div class="container">
    <div class="pillars-head">
      <p class="eyebrow">${icon('sparkle')} ${p.eyebrow}</p>
      <h2 id="pillars-title" class="split">${p.title}</h2>
      <p class="section-sub">${p.sub}</p>
    </div>
    <div class="pillars-stage">
      <div class="pillars-crown" aria-hidden="true">
        <svg class="pillars-arch" viewBox="0 0 1000 160" preserveAspectRatio="none"><path d="M240 160 C 240 74, 372 30, 500 30 C 628 30, 760 74, 760 160"/></svg>
        <img class="pillars-mark" src="/brand/vivacare-mark.svg" alt="" width="406" height="363" loading="lazy">
      </div>
      <div class="pillars-grid">${c.managers.map(m => `
        <article class="pillar pillar-${m.colour}">
          <div class="pillar-portrait">${m.photo
            ? img({ ...m.photo, alt: t.photos.portrait(m.name) }, { sizes: '(min-width: 900px) 400px, 86vw', cls: 'pillar-img' })
            : `<span class="pillar-monogram" aria-hidden="true"><img src="/brand/vivacare-mark.svg" alt="" width="406" height="363" loading="lazy"><span>${m.initials}</span></span>`}</div>
          <p class="pillar-role">${p.role}</p>
          <h3>${m.name}</h3>
          <p class="pillar-family">${p.family(doctorName(m.family))}</p>
          ${m.bio ? `<p class="pillar-bio">${m.bio}</p>` : ''}
        </article>`).join('')}
      </div>
    </div>
  </div>
</section>`;
}

function booking() {
  const b = t.booking;
  return `
<section class="booking" id="book" aria-labelledby="book-title">
  <div class="container booking-grid">
    <div class="booking-main">
      <p class="eyebrow eyebrow-wa">${icon('whatsapp')} ${b.eyebrow}</p>
      <h2 id="book-title" class="split">${b.title}</h2>
      <p class="section-sub">${b.sub}</p>
      <ol class="booking-how">${b.how.map((s, i) => `<li><span>${i + 1}</span>${s}</li>`).join('')}</ol>
      <form class="booking-form" id="booking-form" action="https://wa.me/${c.clinic.whatsapp}" method="get" target="_blank">
        <fieldset class="field">
          <legend><span class="field-num">01</span> ${b.who}</legend>
          <div class="choice-grid">${c.doctors.map(d => `
            <label class="choice choice-${d.colour}"><input type="radio" name="doctor" value="${d.id}" required><span class="choice-card">${avatar(d)}<span class="choice-text"><strong>${d.short}</strong><small>${d.specialty}</small></span><span class="choice-tick">${icon('check')}</span></span></label>`).join('')}
            <label class="choice choice-any"><input type="radio" name="doctor" value="any"><span class="choice-card"><span class="avatar avatar-any">${icon('compass')}</span><span class="choice-text"><strong>${b.helpChoose}</strong><small>${b.notSure}</small></span><span class="choice-tick">${icon('check')}</span></span></label>
          </div>
        </fieldset>
        <fieldset class="field">
          <legend><span class="field-num">02</span> ${b.when}</legend>
          <div class="date-strip" data-dates role="radiogroup" aria-label="${esc(b.dayLabel)}"></div>
          <label class="date-other"><span>${b.dateLabel}</span><input type="date" name="date" data-date-input></label>
          <p class="field-hint" data-date-hint>${b.dateHint}</p>
          <div class="slot-row" role="radiogroup" aria-label="${esc(b.timeLabel)}">${c.clinic.slots.map(s => `
            <label class="slot"><input type="radio" name="slot" value="${s.id}" required><span><strong>${s.label}</strong><small>${s.time}</small></span></label>`).join('')}
          </div>
        </fieldset>
        <fieldset class="field">
          <legend><span class="field-num">03</span> ${b.about}</legend>
          <div class="field-row">
            <label class="text-field"><span>${b.name}</span><input name="name" autocomplete="name" required maxlength="60" placeholder="${esc(b.namePlaceholder)}"></label>
            <div class="visit-type" role="radiogroup" aria-label="${esc(b.visitLabel)}">
              <label class="seg"><input type="radio" name="visit" value="first" checked><span>${b.firstVisit}</span></label>
              <label class="seg"><input type="radio" name="visit" value="follow-up"><span>${b.followUp}</span></label>
            </div>
          </div>
          <label class="text-field"><span>${b.note} <em>${b.optional}</em></span><textarea name="note" rows="2" maxlength="160" placeholder="${esc(b.notePlaceholder)}"></textarea></label>
        </fieldset>
        <p class="form-error" role="alert" hidden></p>
        <button class="btn btn-wa btn-lg magnetic booking-submit" type="submit" data-cursor="whatsapp">${icon('whatsapp')}<span>${b.submit}</span></button>
        <p class="form-note">${icon('shield')}<span>${b.privacy}</span></p>
      </form>
    </div>
    <div class="booking-visual" aria-hidden="true">
      <div class="booking-photo">${img(photo.booking, { sizes: '(min-width: 1000px) 30vw, 70vw', alt: '' })}</div>
      <div class="phone">
        <div class="phone-screen">
          <div class="wa-top"><span class="wa-avatar"><img src="/brand/vivacare-mark.svg" alt="" width="406" height="363"></span><div><strong>${b.chatName}</strong><small>${b.chatStatus}</small></div></div>
          <div class="wa-chat">
            <span class="wa-day">${b.chatDay}</span>
            <div class="wa-bubble wa-out"><p data-preview>${t.message.hello}<br>${t.message.intro}</p><span class="wa-meta">${b.chatNow} <i>✓✓</i></span></div>
            <div class="wa-bubble wa-in wa-typing"><span></span><span></span><span></span></div>
            <div class="wa-bubble wa-in wa-reply"><p>${b.chatReply}</p><span class="wa-meta">Vivacare</span></div>
          </div>
          <div class="wa-input"><span>${b.chatInput}</span><i>${icon('arrow')}</i></div>
        </div>
      </div>
      <p class="phone-caption">${b.caption}</p>
    </div>
  </div>
  <script type="application/json" id="booking-data">${bookingData()}</script>
</section>`;
}

// What booking.js needs in the browser to write the WhatsApp message in this page's language.
function bookingData() {
  const data = {
    locale: t.locale,
    whatsapp: c.clinic.whatsapp,
    doctors: Object.fromEntries(c.doctors.map(d => [d.id, { name: d.name, specialty: d.specialty }])),
    slots: Object.fromEntries(c.clinic.slots.map(s => [s.id, { label: s.label, time: s.time }])),
    text: t.message
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function visit() {
  const v = t.visit;
  return `
<section class="visit" id="visit" aria-labelledby="visit-title">
  <div class="visit-media">${img(photo.hundru, { cls: 'visit-img', alt: t.photos.hundru })}</div>
  <div class="container visit-inner">
    <div class="visit-copy">
      <p class="eyebrow eyebrow-light">${icon('pin')} ${v.eyebrow}</p>
      <h2 id="visit-title" class="split">${v.title}</h2>
      <p>${v.text}</p>
    </div>
    <div class="visit-card">
      <div class="visit-row">${icon('pin')}<div><h3>${t.common.address}</h3><address>${c.clinic.addressLines.join('<br>')}</address><a class="link-arrow" href="${c.clinic.directions}" target="_blank" rel="noopener">${t.common.getDirections} ${icon('arrowUpRight')}</a> <a class="link-arrow" href="#find">${v.seeMap} ${icon('arrowDown')}</a></div></div>
      <div class="visit-row">${icon('clock')}<div><h3>${v.hours}</h3><p>${c.clinic.days}</p><p class="hours">${c.clinic.slots.map(s => s.time).join(' &nbsp;·&nbsp; ')}</p><p class="muted">${t.common.closed(c.clinic.closed)}</p></div></div>
      <div class="visit-row">${icon('phone')}<div><h3>${v.call}</h3><p><a href="tel:${c.clinic.phone}">${c.clinic.phoneDisplay}</a></p><p><a href="tel:${c.clinic.alternatePhone}">${c.clinic.alternateDisplay}</a></p></div></div>
      ${waButton(t.common.bookOnWhatsApp, { cls: 'visit-book' })}
    </div>
  </div>
  <p class="photo-credit">${v.credit}</p>
</section>`;
}

function faq() {
  const hello = `https://wa.me/${c.clinic.whatsapp}?text=${encodeURIComponent(t.faq.hello)}`;
  return `
<section class="faq" aria-labelledby="faq-title">
  <div class="container faq-grid">
    <div class="faq-head">
      <p class="eyebrow">${t.faq.eyebrow}</p>
      <h2 id="faq-title" class="split">${t.faq.title}</h2>
      <p>${t.faq.more(hello, `<a href="tel:${c.clinic.phone}">${c.clinic.phoneDisplay}</a>`)}</p>
    </div>
    <div class="faq-list">${c.faqs.map(f => `
      <details class="faq-item"><summary><span>${f.q}</span><span class="faq-icon" aria-hidden="true">${icon('plus')}</span></summary><div class="faq-answer"><p>${f.a}</p></div></details>`).join('')}
    </div>
  </div>
</section>`;
}

function closing() {
  const [a, b, last] = t.closing.lines;
  return `
<section class="closing" aria-labelledby="closing-title" data-scroll-zone>
  <div class="closing-pin">
    <div class="closing-media">${img(photo.walk, { cls: 'closing-img', alt: t.photos.walk })}</div>
    <div class="closing-copy container">
      <h2 id="closing-title"><span class="line">${a}</span> <span class="line">${b}</span> <span class="line"><em>${last}</em></span></h2>
      ${waButton(t.closing.cta, { cls: 'btn-lg' })}
    </div>
  </div>
</section>`;
}

function findUs() {
  const f = t.find;
  const hours = c.clinic.slots.map(s => s.time).join(t.common.and);
  const mapEmbed = c.clinic.mapEmbed.replace(/hl=[a-z]+/, `hl=${t.mapLang}`);
  return `
<section class="find" id="find" aria-labelledby="find-title">
  <div class="container find-grid">
    <div class="find-card">
      <p class="eyebrow">${icon('pin')} ${f.eyebrow}</p>
      <h2 id="find-title" class="split">${f.title}</h2>
      <p class="find-lede">${f.lede}</p>
      <dl class="find-facts">
        <div><dt>${icon('pin')} ${t.common.address}</dt><dd><address>${c.clinic.addressLines.join('<br>')}</address><span class="find-code">${f.plusCode} <span lang="en">${c.clinic.plusCode}</span></span></dd></div>
        <div><dt>${icon('clock')} ${f.hours}</dt><dd>${c.clinic.days}, ${hours}<br><span class="find-muted">${t.common.closed(c.clinic.closed)}</span></dd></div>
      </dl>
      <div class="find-actions">
        <a class="btn btn-ink" href="${c.clinic.directions}" target="_blank" rel="noopener">${icon('compass')}<span>${t.common.getDirections}</span></a>
        ${waButton(t.common.bookOnWhatsApp)}
      </div>
      <a class="link-arrow find-open" href="${c.clinic.maps}" target="_blank" rel="noopener">${f.open} ${icon('arrowUpRight')}</a>
    </div>
    <div class="find-map">
      <iframe src="${mapEmbed}" title="${esc(f.mapTitle)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
      <span class="find-pulse" aria-hidden="true"></span>
    </div>
  </div>
</section>`;
}

function footer() {
  return `
<footer class="site-footer">
  <div class="container footer-top">
    <div class="footer-brand">
      <img src="/brand/vivacare-logo-light.svg" alt="Vivacare by Dr Niraj" width="2740" height="456" loading="lazy">
      <p class="footer-tagline">${tagline('tagline-light')}</p>
    </div>
    <nav class="footer-nav" aria-label="${esc(t.footer.label)}">${nav().map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}<a href="#book">${t.common.book}</a></nav>
    <div class="footer-contact">
      <p>${c.clinic.addressLines.join('<br>')}</p>
      <p><a href="tel:${c.clinic.phone}">${c.clinic.phoneDisplay}</a> · <a href="tel:${c.clinic.alternatePhone}">${c.clinic.alternateDisplay}</a></p>
      <p class="muted">${c.clinic.days}, ${c.clinic.slots.map(s => s.time).join(t.common.and)}</p>
    </div>
  </div>
  <div class="footer-word" data-spotlight>${wordmark()}</div>
  <div class="container footer-bottom">
    <p>© ${new Date().getFullYear()} Vivacare by Dr Niraj · ${t.footer.place}</p>
    <p class="footer-note">${t.footer.emergency}</p>
    <div class="footer-links">${langSwitch('footer-lang')}<button type="button" data-dialog="credits">${t.footer.credits}</button><button type="button" data-dialog="privacy">${t.footer.privacy}</button></div>
  </div>
  <p class="footer-credit"><span class="fc-line" aria-hidden="true"></span><span>${t.footer.poweredBy} <strong lang="en">Aditya Raj</strong></span><span class="fc-line" aria-hidden="true"></span></p>
</footer>`;
}

function templates() {
  const profile = d => `
<template id="tpl-profile-${d.id}">
  <div class="profile profile-${d.colour}">
    <div class="profile-visual">${doctorPhoto(d, '420px', 'profile-img')}</div>
    <div class="profile-body">
      <p class="eyebrow">${icon(d.colour)} ${d.specialty}${d.lead ? ` · ${t.common.founder}` : ''}</p>
      <h2 id="dialog-title">${d.name}</h2>
      <p class="profile-role">${d.role}</p>
      <p>${d.summary}</p>
      <h3>${t.profile.qualifications}</h3>
      <ul class="profile-list" lang="en">${d.qualifications.map(q => `<li>${q}</li>`).join('')}</ul>
      <h3>${t.profile.areas}</h3>
      <ul class="profile-tags">${d.focus.map(f => `<li>${f}</li>`).join('')}</ul>
      <p class="profile-reg">${t.profile.registration} ${d.registration}</p>
      ${waButton(t.common.bookWith(d.short), { doctor: d.id })}
    </div>
  </div>
</template>`;
  return `${c.doctors.map(profile).join('')}
<template id="tpl-credits">
  <div class="dialog-text">
    <p class="eyebrow">${t.credits.eyebrow}</p>
    <h2 id="dialog-title">${t.credits.title}</h2>
    <p>${t.credits.text}</p>
    <ul class="credit-list">${c.credits.map(cr => `<li><strong>${cr.what}</strong><span><a href="${cr.url}" target="_blank" rel="noopener">${cr.who}</a> · ${cr.licence}</span></li>`).join('')}</ul>
  </div>
</template>
<template id="tpl-privacy">
  <div class="dialog-text">
    <p class="eyebrow">${t.privacy.eyebrow}</p>
    <h2 id="dialog-title">${t.privacy.title}</h2>
    ${t.privacy.text.map(p => `<p>${p}</p>`).join('\n    ')}
  </div>
</template>`;
}

export function renderPage(lang = 'en') {
  use(lang);
  return `${header()}
<main id="main">${intro()}${manifesto()}${anatomySection()}${founder()}${promisesSection()}${lens()}${doctorsSection()}${pillars()}${booking()}${visit()}${faq()}${closing()}${findUs()}
</main>${footer()}
<a class="fab-wa" href="#book" data-book="" aria-label="${esc(t.common.bookOnWhatsApp)}" data-cursor="whatsapp">${icon('whatsapp')}<span>${t.common.book}</span></a>
<div class="cursor" aria-hidden="true"><span class="cursor-dot"></span><span class="cursor-ring"><span class="cursor-label"></span></span></div>
<dialog class="dialog" id="dialog" aria-labelledby="dialog-title"><div class="dialog-panel"><button class="dialog-close" type="button" aria-label="${esc(t.common.close)}">${icon('close')}</button><div class="dialog-content"></div></div></dialog>
<div class="toast" role="status" aria-live="polite"></div>
<div class="scroll-hint" aria-hidden="true"><span class="sh-mouse"><i></i></span><span class="hint-fine">${t.common.keepScrolling}</span><span class="hint-touch">${t.common.keepSwipingUp}</span>${icon('arrowDown', 'sh-arrow')}</div>
${templates()}`;
}

// Everything in <head> that depends on the language. The inline script runs before the page paints:
// it marks the page as scripted, asks first-time visitors to choose a language (lang.js), and sends
// visitors who chose Hindi from the English home page straight to /hi/.
export function renderHead(lang = 'en') {
  use(lang);
  const all = Object.values(dictionaries);
  const redirect = t.lang === 'en' ? "else if(l==='hi')location.replace('/hi/'+location.search+location.hash);" : '';
  return `<title>${t.meta.title}</title>
    <meta name="description" content="${esc(t.meta.description)}" />
    <meta name="theme-color" content="#f6f8fc" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${esc(t.meta.ogTitle)}" />
    <meta property="og:description" content="${esc(t.meta.ogDescription)}" />
    <meta property="og:image" content="/images/og-image.jpg" />
    <meta property="og:locale" content="${t.ogLocale}" />
    ${all.filter(d => d !== t).map(d => `<meta property="og:locale:alternate" content="${d.ogLocale}" />`).join('\n    ')}
    <!--alternates-->
    <link rel="icon" href="/brand/vivacare-mark.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
    <link rel="preload" as="image" href="/images/photos/family-1600.webp" imagesrcset="/images/photos/family-900.webp 900w, /images/photos/family-1600.webp 1600w, /images/photos/family-2400.webp 2400w" imagesizes="100vw" />
    <script>(function(d){d.classList.add('js');try{var l=localStorage.getItem('vc-lang');if(!l)d.classList.add('lang-ask');${redirect}}catch(e){}})(document.documentElement);</script>`;
}

// The same page in each language, for search engines. Added after Vite has processed the page
// (see vite.config.js); before that, Vite would try to bundle the "/" link as if it were a file.
// Search engines prefer full addresses: once the domain is known, put it in front of each path.
export function renderAlternates() {
  return [
    ...Object.values(dictionaries).map(d => `<link rel="alternate" hreflang="${d.html}" href="${d.path}" />`),
    '<link rel="alternate" hreflang="x-default" href="/" />'
  ].join('\n    ');
}

// Structured data for search engines. Keep it in step with data.js.
export function renderJsonLd(lang = 'en') {
  use(lang);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: c.clinic.name,
    description: t.meta.schema,
    telephone: c.clinic.phone,
    address: { '@type': 'PostalAddress', streetAddress: 'Shreya Enclave Lane, behind Malabar Building, Lalu Khatal Road, Bariatu', addressLocality: 'Ranchi', addressRegion: 'Jharkhand', postalCode: '834009', addressCountry: 'IN' },
    geo: { '@type': 'GeoCoordinates', latitude: c.clinic.geo.lat, longitude: c.clinic.geo.lng },
    hasMap: c.clinic.maps,
    availableLanguage: ['English', 'Hindi'],
    medicalSpecialty: ['Cardiovascular', 'Pulmonary', 'Musculoskeletal', 'Dermatologic'],
    openingHoursSpecification: c.clinic.slots.map(s => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: s.id === 'morning' ? '10:00' : '15:00', closes: s.id === 'morning' ? '14:00' : '17:00' })),
    employee: [
      ...c.doctors.map(d => ({ '@type': 'Person', name: d.name, jobTitle: d.role, knowsAbout: d.specialty })),
      ...c.managers.map(m => ({ '@type': 'Person', name: m.name, jobTitle: t.pillars.role }))
    ]
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
