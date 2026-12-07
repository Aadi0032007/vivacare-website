import { parts, MARK_BOX, HEAD } from './paths.js';

// Gradients sampled from the original artwork: azure-to-deep-blue type, a glossy navy pill,
// a bright leaf green and warm gold.
const gradients = id => `
  <linearGradient id="${id}-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a82fa"/><stop offset=".52" stop-color="#0f5fe2"/><stop offset="1" stop-color="#0c33b4"/></linearGradient>
  <radialGradient id="${id}-p" cx=".14" cy=".05" r=".95" gradientTransform="translate(.14 .05) scale(.42 1) translate(-.14 -.05)"><stop offset="0" stop-color="#1c7ff7"/><stop offset=".45" stop-color="#0a40c9"/><stop offset="1" stop-color="#0526ad"/></radialGradient>
  <linearGradient id="${id}-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".46" stop-color="#fff" stop-opacity=".04"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-g" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ad92c"/><stop offset="1" stop-color="#2fa80f"/></linearGradient>
  <linearGradient id="${id}-y" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f8b726"/><stop offset=".45" stop-color="#fdc934"/><stop offset="1" stop-color="#f7b625"/></linearGradient>`;

// The full lockup, split into groups the intro animates independently.
// Clip rectangles start fully open so the logo renders complete without JavaScript.
export function logoLockup(id = 'lg') {
  return `<svg class="logo-lockup" viewBox="0 0 2740 456" role="img" aria-label="Vivacare by Dr Niraj" focusable="false">
  <defs>${gradients(id)}
    <clipPath id="${id}-cw"><rect class="clip-word" x="470" y="0" width="1210" height="456"/></clipPath>
    <clipPath id="${id}-cs"><rect class="clip-swoosh" x="430" y="200" width="2260" height="220"/></clipPath>
    <clipPath id="${id}-cb"><rect class="clip-body" x="60" y="60" width="330" height="340"/></clipPath>
  </defs>
  <g class="lg-swoosh" clip-path="url(#${id}-cs)"><path fill="url(#${id}-y)" d="${parts.swoosh}"/></g>
  <g class="lg-type">
    <g class="lg-pill"><path fill="url(#${id}-p)" d="${parts.pill}"/><path fill="url(#${id}-s)" d="${parts.pill}"/><path fill="#fff" fill-rule="evenodd" d="${parts.pillText}"/></g>
    <g class="lg-word" clip-path="url(#${id}-cw)"><path fill="url(#${id}-b)" fill-rule="evenodd" d="${parts.word}"/></g>
  </g>
  <g class="lg-mark">
    <g clip-path="url(#${id}-cb)"><path class="lg-body" fill="url(#${id}-b)" d="${parts.body}"/></g>
    <path class="lg-leaf" fill="url(#${id}-g)" d="${parts.leaf}"/>
    <path class="lg-head" fill="url(#${id}-b)" d="${parts.head}"/>
  </g>
</svg>`;
}

// The figure-and-leaf mark with a scaled copy of the golden swoosh beneath it (used to tell the logo's story).
export function markAnatomy(id = 'an') {
  return `<svg class="anatomy-mark" viewBox="20 40 480 400" role="img" aria-label="The Vivacare mark: a figure with open arms beside a leaf, above a golden path" focusable="false">
  <defs>${gradients(id)}
    <radialGradient id="${id}-glow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <g class="part part-path" data-part="path"><path fill="url(#${id}-y)" transform="translate(-50 334) scale(.2)" d="${parts.swoosh}"/></g>
  <g class="part part-body" data-part="body"><path fill="url(#${id}-b)" d="${parts.body}"/></g>
  <g class="part part-leaf" data-part="leaf"><path fill="url(#${id}-g)" d="${parts.leaf}"/></g>
  <g class="part part-head" data-part="head"><path fill="url(#${id}-b)" d="${parts.head}"/></g>
</svg>`;
}

// The wordmark on its own, for the oversized footer signature: an outline layer and a
// gradient layer in the logo's colours that the pointer reveals.
export function wordmark(id = 'wm') {
  const path = `<path fill-rule="evenodd" d="${parts.word}"/>`;
  return `<svg class="wordmark wordmark-outline" viewBox="480 50 1135 250" aria-hidden="true" focusable="false">${path}</svg>
  <svg class="wordmark wordmark-fill" viewBox="480 50 1135 250" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}-grad" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#e53a3a"/><stop offset=".33" stop-color="#2f74f0"/><stop offset=".66" stop-color="#44b82d"/><stop offset="1" stop-color="#ac39be"/></linearGradient></defs><g fill="url(#${id}-grad)">${path}</g></svg>`;
}

// The golden swoosh's centre line and thickness, measured from the original artwork ([x, y, thickness]
// in logo units). The intro's background ribbon follows it.
export const SWOOSH_SPINE = [[458,365,6],[568,350,10],[678,339,17],[788,332,23],[898,327,27],[1008,328,31],[1118,329,34],[1228,332,38],[1338,339,39],[1448,346,40],[1558,354,40],[1668,361,39],[1778,369,37],[1888,374,36],[1998,377,33],[2108,378,30],[2218,375,30],[2328,368,27],[2438,354,26],[2548,328,22],[2656,259,0]];

// Head circle geometry inside the mask SVG (public/brand/vivacare-mark-mask.svg), as fractions of its box.
// The mask file's viewBox is the mark's bounds padded by 12 units.
const PAD = 12;
export const maskGeometry = {
  logo: { w: 2740, h: 456 },
  box: { x: MARK_BOX.x - PAD, y: MARK_BOX.y - PAD, w: MARK_BOX.w + PAD * 2, h: MARK_BOX.h + PAD * 2 },
  head: HEAD
};
