'use strict';

const $ = selector => document.querySelector(selector);
const ru = new URLSearchParams(location.search).get('lang') === 'ru';
const t = (en, russian) => ru ? russian : en;
const locale = t('en-GB', 'ru-RU');
const dates = {
  arrival: t('Check-in', 'Заезд'),
  departure: t('Check-out', 'Выезд')
};
const guestsLabel = t('Guests', 'Гости');
const planLabel = t('Plan your stay', 'Рассчитать цену');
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
const dialog = $('dialog');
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

const params = new URLSearchParams(location.search);
const href = (path, lang = ru) => {
  const [file, query] = path.split('?');
  const args = new URLSearchParams(query);
  if (lang) args.set('lang', 'ru');
  else args.delete('lang');
  return file + (args.size ? '?' + args : '');
};
const main = $('main');
const page = main.id.split('-')[0];
const lang = $('#language');
const localeLink = () => lang.href = href(location.pathname + location.search, !ru);
localeLink();
if (ru) {
  document.documentElement.lang = 'ru';
  document.querySelectorAll('[data-ru]').forEach(item => item.innerHTML = item.dataset.ru);
  $('#back').href = '../../ru/#work';
  $('#close').setAttribute('aria-label','Закрыть');
  Object.assign(lang, { textContent:'EN', lang:'en', hreflang:'en' });
}
document.querySelectorAll('[data-page]').forEach(link => {
  link.href = href(link.getAttribute('href'));
  if (link.pathname === location.pathname) link.setAttribute('aria-current','page');
});

function gallerySetup() {
  const descriptions = [
    t('The cabin at dusk','Дом в сумерках'),
    t('Bedroom facing the lake','Спальня с видом на озеро'),
    t('Private sauna','Баня на дровах')
  ];
  const gallery = [...document.querySelectorAll('.panorama img')];
  let index = 0;
  function showImage(step) {
    index = (index + step + gallery.length) % gallery.length;
    gallery.forEach((image, i) => {
      image.classList.toggle('current', i === index);
      image.setAttribute('aria-hidden', String(i !== index));
      image.alt = descriptions[i];
    });
    $('.photos span').textContent = descriptions[index] + '   ' + (index + 1) + ' / 3';
  }
  showImage(0);
  $('#prev').setAttribute('aria-label', t('Previous photo','Предыдущее фото'));
  $('#next').setAttribute('aria-label', t('Next photo','Следующее фото'));
  $('#prev').onclick = () => showImage(-1);
  $('#next').onclick = () => showImage(1);
  let swipe;
  $('.panorama').addEventListener('touchstart', event => {
    swipe = event.touches.length === 1 && !event.target.closest('button,a') ? event.touches[0] : null;
  }, { passive: true });
  $('.panorama').addEventListener('touchend', event => {
    if (!swipe) return;
    const dx = event.changedTouches[0].clientX - swipe.clientX;
    const dy = event.changedTouches[0].clientY - swipe.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 2)) showImage(dx < 0 ? 1 : -1);
    swipe = null;
  }, { passive: true });
  document.addEventListener('keydown', event => {
    if (dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') showImage(-1);
    if (event.key === 'ArrowRight') showImage(1);
  });
}

let draft = { ...(saved || initial()) };
const picked = params.get('plan')?.split(',').map(Number);
if (picked?.length === 5 && picked.every(Number.isSafeInteger)) {
  const [arrival, departure, guests, food, steam] = picked;
  if (arrival >= today && departure <= last && departure > arrival &&
      departure - arrival <= maxNights && guests >= 1 && guests <= 4) {
    draft = {arrival, departure, guests, breakfast: food === 1, sauna: steam === 1};
  }
}
const extra = params.get('extra');
if (extra === 'sauna' || extra === 'breakfast') draft[extra] = true;

function updatePlan() {
  const plan = [draft.arrival, draft.departure, draft.guests, +draft.breakfast, +draft.sauna].join(',');
  const target = href('stay.html?plan=' + plan);
  if (page === 'index') {
    $('#arrival .value').textContent = label(draft.arrival);
    $('#departure .value').textContent = label(draft.departure);
    $('#guests .value').textContent = guestCount(draft.guests);
    $('#stay span').textContent = saved ? t('Edit stay','Изменить') : planLabel;
    $('#stay').href = target;
    $('.book').href = target;
    lang.href = href('./?plan=' + plan, !ru);
  } else {
    lang.href = href(target, !ru);
    breakdown(draft);
  }
}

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

function calendar(mode) {
  const stay = { ...draft };
  let month = startOfMonth(stay[mode]);
  const weekdays = ru ? ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'] : ['Mo','Tu','We','Th','Fr','Sa','Su'];
  panel(t('Choose dates','Даты поездки'), '', primary(t('Apply dates','Применить')));
  $('#primary').onclick = () => {
    Object.assign(draft, stay);
    dialog.close();
    if ($('#calendar-entry')) renderDates();
    updatePlan();
  };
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

function renderDates() {
  $('#calendar-entry').innerHTML = dateFields(draft);
  $('#pick-arrival').onclick = () => calendar('arrival');
  $('#pick-departure').onclick = () => calendar('departure');
}
const guestControls = `
  <div class="guest-select">
    <div><strong>${guestsLabel}</strong><small>${t('Up to 4, two included', 'До 4, двое включены в цену')}</small></div>
    <div class="count">
      ${round('less', t('Remove guest','Убрать гостя'), icon('minus'))}
      <output></output>
      ${round('more', t('Add guest','Добавить гостя'), icon('plus'))}
    </div>
  </div>
  <p class="note">${t('Each additional guest per night', 'За каждого гостя сверх двух за ночь')} +${money(price.guest)}</p>`;
function guests(state, update) {
  function draw() {
    $('.count output').textContent = state.guests;
    $('#less').disabled = state.guests === 1;
    $('#more').disabled = state.guests === 4;
    update();
  }
  $('#less').onclick = () => { state.guests--; draw(); };
  $('#more').onclick = () => { state.guests++; draw(); };
  draw();
}

function home() {
  gallerySetup();
  $('.booking').setAttribute('aria-label', planLabel);
  $('#arrival small').textContent = dates.arrival;
  $('#departure small').textContent = dates.departure;
  $('#guests small').textContent = guestsLabel;
  $('#arrival').onclick = () => calendar('arrival');
  $('#departure').onclick = () => calendar('departure');
  $('#guests').onclick = () => {
    panel(guestsLabel, guestControls, primary(t('Apply', 'Применить')));
    const state = {guests:draft.guests};
    guests(state, () => {});
    $('#primary').onclick = () => {
      draft.guests = state.guests;
      updatePlan();
      dialog.close();
    };
  };
  updatePlan();
}

const summary = `<aside><img src="cabin.webp" alt=""><h2>${cabin}</h2><div class="breakdown"></div>${total}</aside>`;
const actionLink = (path, name, css = 'primary') =>
  `<a href="${href(path)}" class="${css}">${name}${css === 'primary' ? icon('arrow') : ''}</a>`;

function editor() {
  const option = (name, title, caption) =>
    `<label class="option"><input type="checkbox" name="${name}" ${draft[name] ? 'checked' : ''}>
       <span>${title}<small>${caption}</small></span></label>`;
  main.innerHTML = `<div><h1>${saved ? t('Edit stay','Изменить поездку') : t('Plan your stay','Ваша поездка')}</h1>
    <div id="calendar-entry"></div>${guestControls}
    <h2>${t('Extras','Дополнительно')}</h2>
    ${option('breakfast', breakfast, money(price.breakfast) + t(' per guest, each morning', ' за гостя каждое утро'))}
    ${option('sauna', sauna, money(price.sauna) + t(' for one 2-hour session', ' за один сеанс на 2 часа'))}
    </div>${summary}`;
  $('aside').insertAdjacentHTML('beforeend', `
    <button id="save" class="primary">${saved ? t('Save changes','Сохранить изменения') : t('Save preview','Сохранить план')}${icon('arrow')}</button>
    <p class="note">${t('Preview only. No booking or payment.', 'Пример поездки без бронирования и оплаты.')}</p>
    ${saved ? actionLink('trip.html',t('Discard changes','Вернуться без изменений'),'text-button') : ''}`);
  renderDates();
  guests(draft, updatePlan);
  for (const input of main.querySelectorAll('input')) {
    input.onchange = () => { draft[input.name] = input.checked; updatePlan(); };
  }
  $('#save').onclick = () => {
    saved = {...draft};
    storePreview();
    if (canPersist) location.assign(href('trip.html'));
    else receipt();
  };
}

function receipt() {
  if (!saved) {
    main.innerHTML = `<div><h1>${t('No stay planned','Поездок пока нет')}</h1>
      <p>${t('Choose dates and save a preview to manage your stay here in this tab.', 'Выберите даты и сохраните план поездки. Он останется в этой вкладке.')}</p>
      ${actionLink('stay.html',planLabel)}</div><img src="sleep.webp" alt="">`;
    return;
  }
  const storage = canPersist
    ? t('Saved in this tab.', 'Сохранено в этой вкладке.')
    : t('Storage is unavailable. This preview will reset on reload.', 'Хранилище недоступно. После перезагрузки пример сбросится.');
  main.innerHTML = `<div><h1>${t('My stay','Моя поездка')}</h1>
    ${dateFields(saved, null, true)}
    ${row(guestCount(saved.guests), '15:00 – 12:00')}
    <p class="notice">${storage} ${t('No reservation or payment has been made.', 'Бронирование и оплата не проводились.')}</p>
    </div>${summary}`;
  $('aside').insertAdjacentHTML('beforeend', `
    ${canPersist ? actionLink('stay.html',t('Edit stay','Изменить поездку')) : '<button id="edit" class="primary">'+t('Edit stay','Изменить поездку')+'</button>'}
    <button id="cancel" class="text-button">${t('Cancel stay','Отменить поездку')}</button>`);
  if (!canPersist) $('#edit').onclick = editor;
  breakdown(saved);
  $('#cancel').onclick = () => {
    panel(t('Cancel stay?', 'Отменить поездку?'), `
      ${dateFields(saved, null, true)}
      <p>${t('This will remove your saved preview from this tab.', 'Сохранённый пример поездки исчезнет из этой вкладки.')}</p>
    `, primary(t('Confirm cancellation','Подтвердить отмену')) + secondary(t('Keep stay','Оставить поездку')));
    $('#secondary').onclick = () => dialog.close();
    $('#primary').onclick = () => {
      const previous = saved;
      const persisted = canPersist;
      saved = null;
      storePreview();
      if (persisted && !canPersist) {
        saved = previous;
        body.textContent = t('Unable to remove the saved stay. Try again.', 'Не удалось удалить поездку. Попробуйте ещё раз.');
        return;
      }
      dialog.close();
      draft = initial();
      localeLink();
      receipt();
    };
  };
}

if (page === 'index') home();
if (page === 'stay') editor();
if (page === 'trip') receipt();
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
