'use strict';

const $ = selector => document.querySelector(selector);
const ru = new URLSearchParams(location.search).get('lang') === 'ru';
const t = (en, russian) => ru ? russian : en;
const locale = t('en-GB', 'ru-RU');
const captions = [
  [
    t('Stay among', 'Дом среди'), t('the pines.', 'сосен.'),
    t('A private lakeside cabin for up to four guests.', 'Своя терраса у воды и место для четырёх гостей.'),
    'Дом среди сосен на берегу озера в сумерках'
  ],
  [
    t('Wake by', 'Утро у'), t('the lake.', 'озера.'),
    t('Watch the mist lift over Ladoga without leaving your bed.', 'Смотрите, как над Ладогой тает туман, прямо из постели.'),
    'Спальня с панорамным окном и видом на воду'
  ],
  [
    t('An hour', 'Вечер в'), t('of stillness.', 'тишине.'),
    t('Book the wood-fired sauna and take in the sunset from the warmth.', 'Добавьте к поездке баню на дровах и смотрите на закат из парной.'),
    'Дровяная баня на берегу озера'
  ]
];

const gallery = [...document.querySelectorAll('.panorama img')];
let index = 0;
function showImage(step) {
  index = (index + step + gallery.length) % gallery.length;
  gallery.forEach((image, i) => {
    image.classList.toggle('current', i === index);
    image.setAttribute('aria-hidden', String(i !== index));
    if (ru) image.alt = captions[i][3];
  });
  const [first, second, description] = captions[index];
  $('.story h1').innerHTML = first + '<br><em>' + second + '</em>';
  $('.story p').textContent = description;
  $('#current').textContent = '0' + (index + 1);
  $('.progress').style.setProperty('--offset', (index * 100) + '%');
  if (step) {
    $('.story').classList.remove('change');
    requestAnimationFrame(() => $('.story').classList.add('change'));
  }
}
$('#prev').onclick = () => showImage(-1);
$('#next').onclick = () => showImage(1);
let swipe;
$('main').addEventListener('touchstart', event => {
  swipe = event.touches.length === 1 && !event.target.closest('button,a') ? event.touches[0] : null;
}, { passive: true });
$('main').addEventListener('touchend', event => {
  if (!swipe) return;
  const dx = event.changedTouches[0].clientX - swipe.clientX;
  const dy = event.changedTouches[0].clientY - swipe.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 2)) showImage(dx < 0 ? 1 : -1);
  swipe = null;
}, { passive: true });

const dates = {
  arrival: t('Check-in', 'Заезд'),
  departure: t('Check-out', 'Выезд')
};
const guestsLabel = t('Guests', 'Гости');
const planLabel = t('Plan your stay', 'Рассчитать цену');
const viewLabel = t('View stay', 'Моя поездка');
const cabin = t('Lakeside cabin', 'Дом у озера');
const breakfast = t('Breakfast basket', 'Корзина с завтраком');
const sauna = t('Private sauna', 'Баня на дровах');
const price = { stay: 18000, guest: 2000, breakfast: 900, sauna: 5000 };
const money = value => ru ? value.toLocaleString('ru-RU') + ' ₽' : '₽' + value.toLocaleString('en-US');
const dayMs = 86400000;
const now = new Date();
// Calendar dates are whole days. Only the initial local date depends on a time zone.
const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayMs;
const last = today + 365;
const maxNights = 28;
const toDate = day => new Date(day * dayMs);
const dayFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const label = day => dayFormat.format(toDate(day)).replace(' г.', '').replace('.', '');
const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
const startOfMonth = (day, offset = 0) => {
  const d = toDate(day);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1) / dayMs;
};
function plural(n, singular, few, many, russianOne) {
  if (!ru) return n + ' ' + singular + (n === 1 ? '' : 's');
  if (n % 100 >= 11 && n % 100 <= 14) return n + ' ' + many;
  return n + ' ' + (n % 10 === 1 ? russianOne : n % 10 >= 2 && n % 10 <= 4 ? few : many);
}
const nights = n => plural(n, 'night', 'ночи', 'ночей', 'ночь');
const guestCount = n => plural(n, 'guest', 'гостя', 'гостей', 'гость');
const initial = () => ({ arrival: today + 7, departure: today + 9, guests: 2, breakfast: false, sauna: false });
const key = 'sova.preview.v1';
let canPersist = true;
function loadPreview() {
  try {
    const s = JSON.parse(sessionStorage.getItem(key));
    if (s && Number.isInteger(s.arrival) && Number.isInteger(s.departure)
      && s.arrival >= today && s.departure <= last
      && s.departure > s.arrival && s.departure - s.arrival <= maxNights
      && Number.isInteger(s.guests) && s.guests >= 1 && s.guests <= 4
      && typeof s.breakfast === 'boolean' && typeof s.sauna === 'boolean') return s;
  } catch {
    canPersist = false;
  }
  return null;
}
function storePreview() {
  try {
    if (saved) sessionStorage.setItem(key, JSON.stringify(saved));
    else sessionStorage.removeItem(key);
    canPersist = true;
  } catch {
    canPersist = false;
  }
}
let saved = loadPreview();
let offer = saved || initial();
let draft;
function updateMain() {
  $('#arrival .value').textContent = label(offer.arrival);
  $('#departure .value').textContent = label(offer.departure);
  $('#guests .value').textContent = guestCount(offer.guests);
  $('#stay span').textContent = saved ? viewLabel : planLabel;
}
if (ru) {
  document.documentElement.lang = 'ru';
  document.title = 'SOVA — Дом на берегу Ладоги в Карелии';
  $('#back').href = '../../ru/#work';
  $('#back span').textContent = 'Портфолио';
  $('#guide span').textContent = 'О доме';
  Object.assign($('#language'), { href: './', hreflang: 'en', lang: 'en', textContent: 'EN' });
  $('#language').setAttribute('aria-label', 'In English');
  $('.location span').textContent = 'Ладога, Карелия';
  $('#prev').setAttribute('aria-label', 'Предыдущее фото');
  $('#next').setAttribute('aria-label', 'Следующее фото');
  $('.booking').setAttribute('aria-label', 'Планирование поездки');
  $('#arrival small').textContent = dates.arrival;
  $('#departure small').textContent = dates.departure;
  $('#guests small').textContent = guestsLabel;
  $('#close').setAttribute('aria-label', 'Закрыть');
}
showImage(0);
updateMain();

const dialog = $('dialog');
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft') showImage(-1);
  if (event.key === 'ArrowRight') showImage(1);
});
const body = $('.body');
const actions = $('.actions');
const icon = (id, css = '') => '<svg aria-hidden="true" class="' + css + '"><use href="#' + id + '"/></svg>';
const round = (id, name, svg, disabled = false) =>
  `<button id="${id}" class="round" aria-label="${name}" ${disabled ? 'disabled' : ''}>${svg}</button>`;
const primary = text => `<button class="primary" id="primary">${text}${icon('arrow')}</button>`;
const secondary = text => `<button class="text-button" id="secondary">${text}</button>`;
const row = (text, value) => `<div class="price-row"><span>${text}</span><span>${value}</span></div>`;
const total = '<div class="total" aria-live="polite"></div>';
function panel(title, content, footer) {
  $('#heading').textContent = title;
  body.innerHTML = content;
  actions.innerHTML = footer;
  body.scrollTop = 0;
  if (!dialog.open) dialog.showModal();
  $('#heading').focus({ preventScroll: true });
}
$('#close').onclick = () => dialog.close();
dialog.onclick = event => {
  if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
};
function guide() {
  panel(t('Stay guide', 'О доме'), `
    <img src="sleep.webp" alt="${gallery[1].alt}">
    <h3>${cabin}</h3>
    <p>${t('Your own stretch of shore on Lake Ladoga. The 48 m² cabin sleeps up to four with a king bed and a fold-out sofa. Coffee, linens and firewood are included.', 'У вас будет свой берег на Ладоге. В доме площадью 48 м² есть двуспальная кровать и раскладной диван. Кофе, постельное бельё и дрова включены в стоимость.')}</p>
    <div class="guide-info">
      ${row(dates.arrival, '15:00')}
      ${row(dates.departure, '12:00')}
      ${row(t('Night for 1–2 guests', 'Ночь для 1–2 гостей'), money(price.stay))}
      ${row(t('Extra guest per night', 'Гость сверх двух за ночь'), money(price.guest))}
    </div>
    <h3>${t('By the water', 'У воды')}</h3>
    <img src="sauna.webp" alt="${gallery[2].alt}">
    <p>${t('A short path leads down to the wood-fired sauna. Add a private two-hour session or a daily breakfast basket when you plan your stay.', 'К бане на дровах ведёт короткая тропинка вдоль воды. При планировании поездки можно добавить два часа в парной и завтрак в корзине каждое утро.')}</p>
  `, primary(saved ? viewLabel : planLabel));
  $('#primary').onclick = openStay;
}
$('#guide').onclick = guide;

function dateField(name, value, active, readOnly = false) {
  const title = '<small>' + dates[name] + '</small>';
  const content = value === null ? t('Choose day', 'Выбрать') : label(value);
  if (readOnly) return `<div class="date-label">${title}<strong>${content}</strong></div>`;
  const selected = active ? ` aria-pressed="${active === name}"` : '';
  return `<button id="pick-${name}"${selected}>${title}<strong>${content}${icon('down', 'chevron')}</strong></button>`;
}
function dateFields(stay, active, readOnly = false) {
  return `<div class="dates">${dateField('arrival', stay.arrival, active, readOnly)}
    ${icon('arrow')}${dateField('departure', stay.departure, active, readOnly)}</div>`;
}

function calendar(mode, fromEditor) {
  const stay = { ...draft };
  let month = startOfMonth(stay[mode]);
  const weekdays = ru ? ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'] : ['Mo','Tu','We','Th','Fr','Sa','Su'];
  panel(t('Choose dates', 'Даты поездки'), '', primary(t('Apply dates', 'Применить')) +
    (fromEditor ? secondary(t('Back without changes', 'Назад без изменений')) : ''));
  $('#primary').onclick = () => {
    draft = stay;
    if (fromEditor || saved) editor();
    else {
      offer = draft;
      updateMain();
      dialog.close();
    }
  };
  if (fromEditor) $('#secondary').onclick = () => editor();
  function draw(focus) {
    const next = startOfMonth(month, 1);
    const out = mode === 'departure';
    const min = out ? stay.arrival + 1 : today;
    const max = out ? Math.min(last, stay.arrival + maxNights) : last - 1;
    const first = (toDate(month).getUTCDay() + 6) % 7 + 1;
    let days = weekdays.map(text => '<span>' + text + '</span>').join('');
    for (let day = month; day < next; day++) {
      const selected = day === stay.arrival || day === stay.departure;
      const between = day > stay.arrival && day < stay.departure;
      const disabled = day < min || day > max;
      days += `<button data-day="${day}" class="${between ? 'between' : ''}"
        ${day === month ? 'style="grid-column:' + first + '"' : ''}
        ${day === today ? 'aria-current="date"' : ''}
        ${disabled ? 'disabled' : ''} aria-pressed="${selected}" aria-label="${label(day)}">${toDate(day).getUTCDate()}</button>`;
    }
    const hint = !out && stay.departure && focus?.startsWith('[data-day')
      ? t('Ready to apply', 'Можно применить') + ' · ' + nights(stay.departure - stay.arrival)
      : out
      ? t('Choose check-out within 28 nights. Select Check-in to change the start date.', 'Выберите выезд в пределах 28 ночей. Нажмите «Заезд», чтобы изменить начало поездки.')
      : t('Choose a check-in date, then check-out. Stays are 1–28 nights.', 'Выберите день заезда, затем выезда. Срок проживания от 1 до 28 ночей.');
    body.innerHTML = `${dateFields(stay, mode)}
      <div class="month">
        ${round('prior', t('Previous month','Предыдущий месяц'), icon('arrow','reverse'), month <= min)}
        <strong aria-live="polite">${monthFormat.format(toDate(month))}</strong>
        ${round('later', t('Next month','Следующий месяц'), icon('arrow'), next > max)}
      </div>
      <div class="calendar">${days}</div>
      <p class="note" role="status">${hint}</p>`;
    $('#primary').disabled = stay.departure === null;
    $('#pick-arrival').onclick = () => { mode = 'arrival'; month = startOfMonth(stay.arrival); draw('#pick-arrival'); };
    $('#pick-departure').onclick = () => { mode = 'departure'; month = startOfMonth(stay.departure ?? stay.arrival + 1); draw('#pick-departure'); };
    $('#prior').onclick = () => { month = startOfMonth(month, -1); draw('#prior'); };
    $('#later').onclick = () => { month = next; draw('#later'); };
    $('.calendar').onclick = event => {
      const button = event.target.closest('button');
      if (!button) return;
      const day = Number(button.dataset.day);
      if (out) {
        stay.departure = day;
        mode = 'arrival';
        draw('[data-day="' + day + '"]');
      } else {
        stay.arrival = day;
        stay.departure = null;
        mode = 'departure';
        month = startOfMonth(day + 1);
        draw('[data-day="' + (day + 1) + '"]');
      }
    };
    if (focus) {
      const target = $(focus + ':enabled') || $('.calendar button:enabled');
      if (target) target.focus({ preventScroll: true });
    }
  }
  draw();
}

function breakdown(s) {
  const count = s.departure - s.arrival;
  const extra = Math.max(0, s.guests - 2);
  const items = [[nights(count) + ' × ' + money(price.stay), count * price.stay]];
  if (extra) items.push([t('Extra guests', 'Доп. гости') + ' × ' + extra, extra * count * price.guest]);
  if (s.breakfast) items.push([t('Breakfasts', 'Завтраки') + ' × ' + count * s.guests, count * s.guests * price.breakfast]);
  if (s.sauna) items.push([sauna, price.sauna]);
  const sum = items.reduce((all, [, value]) => all + value, 0);
  $('.breakdown').innerHTML = items.map(([name, value]) => row(name, money(value))).join('');
  $('.total').innerHTML = `<span>${t('Total', 'Итого')} · ${nights(count)}</span><strong id="price">${money(sum)}</strong>`;
}
function editor(guestFocus = false) {
  const option = (name, title, caption) =>
    `<label class="option"><input type="checkbox" name="${name}" ${draft[name] ? 'checked' : ''}>
       <span>${title}<small>${caption}</small></span></label>`;
  panel(saved ? t('Edit stay','Изменить поездку') : t('Your stay','Ваша поездка'), `
    ${dateFields(draft)}
    <div class="guest-select">
      <div><strong>${guestsLabel}</strong><small>${t('Up to 4, two included', 'До 4, двое включены в цену')}</small></div>
      <div class="count">
        ${round('less', t('Remove guest','Убрать гостя'), icon('minus'))}
        <output></output>
        ${round('more', t('Add guest','Добавить гостя'), icon('plus'))}
      </div>
    </div>
    <p class="note">${t('Each additional guest per night', 'За каждого гостя сверх двух за ночь')} +${money(price.guest)}</p>
    <h3>${t('Extras','Дополнительно')}</h3>
    ${option('breakfast', breakfast, money(price.breakfast) + t(' per guest, each morning', ' за гостя каждое утро'))}
    ${option('sauna', sauna, money(price.sauna) + t(' for one 2-hour session', ' за один сеанс на 2 часа'))}
    <div class="breakdown"></div>
  `, total + primary(saved ? t('Save changes','Сохранить изменения') : t('Save preview','Сохранить план')) +
    `<p class="note">${t('Preview only. No booking or payment.', 'Пример поездки без бронирования и оплаты.')}</p>`);
  function recalculate() {
    $('.count output').textContent = draft.guests;
    $('#less').disabled = draft.guests === 1;
    $('#more').disabled = draft.guests === 4;
    breakdown(draft);
  }
  recalculate();
  $('#pick-arrival').onclick = () => calendar('arrival', true);
  $('#pick-departure').onclick = () => calendar('departure', true);
  $('#less').onclick = () => { draft.guests--; recalculate(); };
  $('#more').onclick = () => { draft.guests++; recalculate(); };
  if (guestFocus) (draft.guests < 4 ? $('#more') : $('#less')).focus();
  for (const input of dialog.querySelectorAll('input')) {
    input.onchange = () => { draft[input.name] = input.checked; recalculate(); };
  }
  $('#primary').onclick = () => {
    saved = offer = { ...draft };
    storePreview();
    updateMain();
    receipt();
  };
}

function receipt() {
  const storage = canPersist
    ? t('Saved in this tab.', 'Сохранено в этой вкладке.')
    : t('Storage is unavailable. This preview will reset on reload.', 'Хранилище недоступно. После перезагрузки пример сбросится.');
  panel(t('Stay preview','План поездки'), `
    <p class="notice">${storage} ${t('No reservation or payment has been made.', 'Бронирование и оплата не проводились.')}</p>
    <img class="receipt-photo" src="cabin.webp" alt="${gallery[0].alt}">
    <h3>${cabin}</h3>
    ${dateFields(saved, null, true)}
    ${row(guestCount(saved.guests), '15:00 – 12:00')}
    <div class="breakdown"></div>
  `, total + primary(t('Edit stay','Изменить поездку')) + secondary(t('Cancel stay','Отменить поездку')));
  breakdown(saved);
  $('#primary').onclick = () => { draft = { ...saved }; editor(); };
  $('#secondary').onclick = () => {
    panel(t('Cancel stay?', 'Отменить поездку?'), `
      <img src="cabin.webp" alt="${gallery[0].alt}">
      ${dateFields(saved, null, true)}
      <p>${t('This will remove your saved preview from this tab.', 'Сохранённый пример поездки исчезнет из этой вкладки.')}</p>
    `, primary(t('Confirm cancellation','Подтвердить отмену')) + secondary(t('Keep stay','Оставить поездку')));
    $('#secondary').onclick = receipt;
    $('#primary').onclick = () => {
      saved = null;
      storePreview();
      offer = initial();
      updateMain();
      dialog.close();
      $('#notice').textContent = t('Stay cancelled','Поездка отменена');
    };
  };
}
function openStay() {
  if (saved) return receipt();
  draft = { ...offer };
  editor();
}
$('#stay').onclick = openStay;
$('#arrival').onclick = () => { draft = { ...offer }; calendar('arrival', false); };
$('#departure').onclick = () => { draft = { ...offer }; calendar('departure', false); };
$('#guests').onclick = () => { draft = { ...offer }; editor(true); };
