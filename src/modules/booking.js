// Appointment requests over WhatsApp. The form never sends anything itself: it composes a clear,
// structured message and opens WhatsApp (wa.me) with it, ready for the patient to press send.
// The clinic's front desk receives it in their WhatsApp and replies to confirm a slot.
// Everything it writes comes from the page's #booking-data (render.js), so the Hindi page
// sends its request in Hindi, with Hindi day and month names.
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = s => new Date(`${s}T12:00:00`);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newRef = () => `VC-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

// The page's language data: doctors, slots and every sentence the form writes.
function readData() {
  try { return JSON.parse(document.getElementById('booking-data').textContent); } catch { return null; }
}

export function buildMessage({ doctor, date, slot, name, visit, note, ref }, data = readData()) {
  const { text: m, doctors, slots, locale } = data;
  const fmtLong = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const d = doctors[doctor];
  const s = slots[slot];
  const lines = [m.hello, m.intro, ''];
  lines.push(`*${m.patient}:* ${name || '…'}`);
  lines.push(`*${m.doctor}:* ${d ? `${d.name} (${d.specialty})` : doctor === 'any' ? m.anyDoctor : '…'}`);
  lines.push(`*${m.day}:* ${date ? fmtLong.format(fromIso(date)) : '…'}`);
  lines.push(`*${m.time}:* ${s ? `${s.label} (${s.time})` : '…'}`);
  lines.push(`*${m.visit}:* ${visit === 'follow-up' ? m.followUp : m.firstVisit}`);
  if (note) lines.push(`*${m.note}:* ${note}`);
  lines.push('', `Ref: ${ref}`);
  return lines.join('\n');
}

export function waLink(text, data = readData()) {
  return `https://wa.me/${data.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function initBooking({ toast } = {}) {
  const form = document.getElementById('booking-form');
  const data = readData();
  if (!form || !data) return { select() {} };
  const m = data.text;
  const fmtDay = new Intl.DateTimeFormat(data.locale, { weekday: 'short' });
  const fmtMonth = new Intl.DateTimeFormat(data.locale, { month: 'short' });
  form.noValidate = true; // our own check below lists every missing field at once
  const strip = form.querySelector('[data-dates]');
  const dateInput = form.querySelector('[data-date-input]');
  const hint = form.querySelector('[data-date-hint]');
  const hintText = hint.textContent;
  const error = form.querySelector('.form-error');
  const preview = document.querySelector('[data-preview]');
  let ref = newRef();

  // Six upcoming consultation days, skipping Sundays. After 4 pm, start from tomorrow.
  const days = [];
  const cursor = new Date();
  if (cursor.getHours() >= 16) cursor.setDate(cursor.getDate() + 1);
  while (days.length < 6) {
    if (cursor.getDay() !== 0) days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  const today = iso(new Date());
  strip.innerHTML = days.map(d => `<label class="date-chip"><input type="radio" name="day" value="${iso(d)}"><span><small>${iso(d) === today ? m.today : fmtDay.format(d)}</small><strong>${d.getDate()}</strong><em>${fmtMonth.format(d)}</em></span></label>`).join('');
  const max = new Date(); max.setDate(max.getDate() + 90);
  dateInput.min = today;
  dateInput.max = iso(max);
  dateInput.removeAttribute('name');
  form.querySelector('.date-other span').textContent = m.otherDate;

  const chosenDate = () => form.querySelector('input[name="day"]:checked')?.value || dateInput.value || '';
  const values = () => {
    const fd = new FormData(form);
    return {
      doctor: fd.get('doctor') || '',
      date: chosenDate(),
      slot: fd.get('slot') || '',
      name: (fd.get('name') || '').toString().trim().replace(/\s+/g, ' '),
      visit: fd.get('visit') || 'first',
      note: (fd.get('note') || '').toString().trim().replace(/\s+/g, ' '),
      ref
    };
  };
  const render = () => {
    if (!preview) return;
    preview.innerHTML = esc(buildMessage(values(), data)).replace(/\*([^*]+)\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  };

  function checkDate() {
    const v = dateInput.value;
    const sunday = v && fromIso(v).getDay() === 0;
    const past = v && v < today;
    const msg = sunday ? m.sunday : past ? m.past : '';
    dateInput.setCustomValidity(msg);
    hint.textContent = msg || hintText;
    hint.classList.toggle('is-error', !!msg);
    return !msg;
  }

  form.addEventListener('change', e => {
    if (e.target.name === 'day') { dateInput.value = ''; checkDate(); }
    if (e.target === dateInput) { form.querySelectorAll('input[name="day"]').forEach(r => { r.checked = false; }); checkDate(); }
    error.hidden = true;
    render();
  });
  form.addEventListener('input', render);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = values();
    const problems = [];
    let focus = null;
    if (!v.doctor) { problems.push(m.needDoctor); focus ||= form.querySelector('input[name="doctor"]'); }
    if (!v.date || !checkDate()) { problems.push(m.needDay); focus ||= form.querySelector('input[name="day"]') || dateInput; }
    if (!v.slot) { problems.push(m.needSlot); focus ||= form.querySelector('input[name="slot"]'); }
    if (!v.name) { problems.push(m.needName); focus ||= form.querySelector('input[name="name"]'); }
    if (problems.length) {
      const list = problems.length > 1 ? `${problems.slice(0, -1).join(', ')}${m.and}${problems.at(-1)}` : problems[0];
      error.textContent = m.almost.replace('{list}', list);
      error.hidden = false;
      focus?.focus();
      return;
    }
    const url = waLink(buildMessage(v, data), data);
    // window.open returns null when given 'noopener', so cut the link to this page by hand instead;
    // only a blocked pop-up falls back to opening WhatsApp in this tab.
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    else window.location.href = url;
    toast?.(m.sent);
    ref = newRef();
    render();
  });

  render();
  return {
    select(id) {
      const input = id && form.querySelector(`input[name="doctor"][value="${CSS.escape(id)}"]`);
      if (input) { input.checked = true; render(); }
    }
  };
}
