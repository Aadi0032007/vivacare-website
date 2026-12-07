// The site in two languages: English at /, Hindi at /hi/. Both pages are pre-rendered from the
// same templates (render.js); this module hands render.js the words for one language.
import * as base from '../data.js';
import en from './en.js';
import hi from './hi.js';

export const dictionaries = { en, hi };
export const languages = Object.keys(dictionaries);
export const otherLanguage = lang => (lang === 'hi' ? 'en' : 'hi');

// The clinic content (data.js) in one language: the language's translations laid over the
// English facts. Anything not translated (phone numbers, photos, degrees) comes through as is.
export function contentFor(lang) {
  const tr = dictionaries[lang].content || {};
  const { slots: slotText = {}, ...clinicText } = tr.clinic || {};
  return {
    clinic: { ...base.clinic, ...clinicText, slots: base.clinic.slots.map(s => ({ ...s, ...slotText[s.id] })) },
    doctors: base.doctors.map(d => ({ ...d, ...tr.doctors?.[d.id] })),
    managers: base.managers.map(m => ({ ...m, ...tr.managers?.[m.id] })),
    promises: base.promises.map((p, i) => {
      const { alt, ...text } = tr.promises?.[i] || {};
      return { ...p, ...text, image: alt ? { ...p.image, alt } : p.image };
    }),
    journey: base.journey.map((j, i) => ({ ...j, ...tr.journey?.[i] })),
    anatomy: base.anatomy.map((a, i) => ({ ...a, ...tr.anatomy?.[i] })),
    faqs: tr.faqs || base.faqs,
    credits: base.credits.map((c, i) => (tr.credits?.[i] ? { ...c, what: tr.credits[i] } : c))
  };
}
