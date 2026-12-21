'use strict'

const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const ru = new URLSearchParams(location.search).get('lang') === 'ru'
const t = (en, russian) => ru ? russian : en
const colors = { silver: t('Silver', 'Серебро'), graphite: t('Graphite', 'Графит'), sand: t('Sand', 'Песок') }
const options = [
  { id: 'case', title: t('Travel case', 'Дорожный футляр'), price: 49 },
  { id: 'pads', title: t('Ear cushions', 'Запасные амбушюры'), price: 35 }
]
const money = amount => '$' + amount.toLocaleString('en-US')
const basePrice = 349
const maxItems = 99
const room = $('dialog')
const head = $('#panelTitle')
const body = $('#content')
const foot = $('#actions')
const photo = $('#product')
const bagKey = 'forma-f01:bag:1'
let saved = true
let bag = readBag()
let stereo
let panel

const order = $('.order')
const checkout = order?.dataset.page === 'checkout'
const selectionKey = 'forma-f01:selection'
const route = page => page + (ru ? '?lang=ru' : '')

if (ru) {
  document.documentElement.lang = 'ru'
  document.title = 'FORMA · ' + ($('h1').dataset.ru || (photo ? 'Собрать F–01' : 'Беспроводные наушники'))
  $('#language').href = location.pathname
  for (const link of $$('a:not(#back, #language)')) {
    const url = new URL(link.href)
    url.searchParams.set('lang', 'ru')
    link.href = url.href
  }
  $('#back').href = '../../ru/#work'
  $$('[data-ru]').forEach(node => { node.textContent = node.dataset.ru })
  $$('[data-aria-ru]').forEach(node => node.setAttribute('aria-label', node.dataset.ariaRu))
}

// Build every price and display label from the catalog, including restored sets.
function makeSet(color, values, qty = 1) {
  const extras = options.filter(item => values.includes(item.id))
  const price = basePrice + extras.reduce((sum, item) => sum + item.price, 0)
  const id = [color, ...extras.map(extra => extra.id)].join('.')
  return { id, color, extras, price, qty }
}

function selection() {
  const color = $('input[name="finish"]:checked').value
  return makeSet(color, $$('.extras input:checked').map(node => node.value))
}

function readBag() {
  try {
    const data = JSON.parse(localStorage.getItem(bagKey) || '[]')
    if (!Array.isArray(data)) return []
    const result = []
    for (const entry of data) {
      if (typeof entry?.id !== 'string' || !Number.isInteger(entry.qty) || entry.qty < 1 || entry.qty > maxItems) continue
      const [color, ...extras] = entry.id.split('.')
      if (!Object.hasOwn(colors, color)) continue
      const item = makeSet(color, extras, entry.qty)
      if (item.id === entry.id && !result.some(other => other.id === item.id)) result.push(item)
    }
    return result
  } catch {
    saved = false
    return []
  }
}

function counter() {
  $('#count').textContent = bag.reduce((count, item) => count + item.qty, 0)
}

function writeBag() {
  try {
    localStorage.setItem(bagKey, JSON.stringify(bag.map(({ id, qty }) => ({ id, qty }))))
    saved = true
  } catch {
    saved = false
  }
  counter()
  if ($('#notice')) $('#notice').textContent = saved ? '' : t('Enable browser storage and try again.', 'Разрешите хранение данных в браузере и повторите попытку.')
  return saved
}

function updateSet() {
  const item = selection()
  try {
    sessionStorage.setItem(selectionKey, item.id)
  } catch {
    $('#notice').textContent = t('Selection cannot be saved in this browser.', 'Браузер не сохраняет выбор.')
  }
  const file = item.color + '.webp'
  if (file !== photo.getAttribute('src')) {
    photo.src = file
    $('.stage').style.setProperty('--photo', 'url(' + file + ')')
  }
  photo.alt = 'FORMA F–01, ' + colors[item.color]
  $('#finish').textContent = colors[item.color]
  $('#total').textContent = money(item.price)
}

function node(tag, value = '', classes = '') {
  const element = document.createElement(tag)
  element.textContent = value
  if (classes) element.className = classes
  return element
}

function control(title, callback, classes, label) {
  const button = node('button', title, classes)
  if (label) button.setAttribute('aria-label', label)
  button.addEventListener('click', callback)
  return button
}

function openPanel(mode, title) {
  stopTest()
  panel = mode
  head.textContent = title
  body.replaceChildren()
  foot.replaceChildren()
  room.className = mode
  room.scrollTop = 0
  if (room.open) head.focus({ preventScroll: true })
  else room.showModal()
}

function showInfo(type) {
  openPanel('info', $('#' + type).textContent)
  const specs = [
    [t('Driver', 'Динамик'), t('40 mm dynamic', 'Динамический, 40 мм')],
    [t('Listening time', 'Время работы'), t('Up to 48 hours', 'До 48 часов')],
    [t('Noise control', 'Шумоподавление'), t('Adaptive ANC', 'Адаптивное ANC')],
    [t('Connection', 'Подключение'), 'Bluetooth 5.3 / USB-C'],
    [t('Weight', 'Вес'), t('295 g', '295 г')],
    [t('Housing', 'Корпус'), t('Anodized aluminum', 'Анодированный алюминий')]
  ]
  const contents = [
    [t('F–01 headphones', 'Наушники F–01'), colors[selection().color]],
    [t('Charging cable', 'Кабель для зарядки'), 'USB-C / USB-C'],
    [t('Quick start guide', 'Инструкция'), t('Print', 'Печатная')]
  ]
  const list = node('dl')
  for (const [label, value] of type === 'specs' ? specs : contents) {
    const row = node('div', '', 'row')
    row.append(node('dt', label), node('dd', value))
    list.append(row)
  }
  body.append(list)
  if (type === 'included') {
    body.append(node('p', t('The travel case and an extra pair of ear cushions are sold separately.', 'Дорожный футляр и запасная пара амбушюр продаются отдельно.')))
  }
  foot.append(control(t('Back to F–01', 'К модели F–01'), () => room.close(), 'primary'))
}

function inspect(index) {
  openPanel('viewer', photo.alt)
  const image = node('img')
  image.src = photo.src
  image.alt = photo.alt
  body.append(image)
  const nav = node('div', '', 'detailNav')
  const labels = [t('Full view', 'Общий вид'), t('Dial', 'Регулятор'), t('Cushion', 'Амбушюра'), t('Headband', 'Оголовье')]
  function focusOn(i) {
    image.dataset.detail = i
    image.style.setProperty('--scale', i === 0 ? 1 : 2.5)
    Array.from(nav.children).forEach((item, n) => item.setAttribute('aria-pressed', n === i))
  }
  labels.forEach((name, i) => nav.append(control(name, () => focusOn(i))))
  foot.append(nav)
  focusOn(index)
}

function changeQty(item, step, trigger) {
  const next = item.qty + step
  if (next < 1 || next > maxItems) return
  item.qty = next
  const line = trigger.closest('article')
  line.querySelector('.quantity span').textContent = next
  line.querySelector('strong').textContent = money(item.price * next)
  line.querySelector('.plus').disabled = next === maxItems
  line.querySelector('.minus').disabled = next === 1
  if (trigger.disabled) line.querySelector('.quantity button:enabled').focus()
  writeBag()
  updateAmount()
}

function bagLine(item, editable) {
  const line = node('article', '', 'line')
  const image = node('img')
  image.src = item.color + '.webp'
  image.alt = ''
  const info = node('div')
  const row = node('div', '', 'row')
  const name = 'F–01 · ' + colors[item.color]
  row.append(node('h3', name), node('strong', money(item.price * item.qty)))
  info.append(row)
  for (const extra of item.extras) info.append(node('small', '+ ' + extra.title))
  if (editable) {
    const controls = node('div', '', 'controls')
    const qty = node('div', '', 'quantity')
    const minus = control('−', event => changeQty(item, -1, event.currentTarget), 'minus', t('Decrease quantity of ', 'Уменьшить количество ') + name)
    const plus = control('+', event => changeQty(item, 1, event.currentTarget), 'plus', t('Increase quantity of ', 'Увеличить количество ') + name)
    minus.disabled = item.qty === 1
    plus.disabled = item.qty === maxItems
    qty.append(minus, node('span', item.qty), plus)
    const remove = t('Remove', 'Удалить')
    controls.append(qty, control(remove, () => {
      bag = bag.filter(other => other.id !== item.id)
      writeBag()
      showBag()
    }, 'remove', remove + ' ' + name))
    info.append(controls)
  } else info.append(node('small', item.qty + ' × ' + money(item.price)))
  line.append(image, info)
  return line
}

function amount() {
  return money(bag.reduce((sum, item) => sum + item.price * item.qty, 0))
}

function updateAmount() {
  $('#amount').textContent = amount()
}

function action(label, page, style = 'primary') {
  const link = node('a', label, style)
  link.href = route(page)
  foot.append(link)
}

function showBag() {
  body.replaceChildren()
  foot.replaceChildren()
  if (!saved) $('#notice').textContent = t('Could not read the saved bag. Check browser storage.', 'Не удалось прочитать корзину. Проверьте настройки браузера.')
  if (!bag.length) {
    body.append(node('p', t('Your bag is empty', 'Корзина пуста'), 'tall'))
    action(t('Choose a finish', 'Выбрать отделку'), 'product.html')
    return
  }
  bag.forEach(item => body.append(bagLine(item, !checkout)))
  const total = node('div', '', 'row')
  const sum = node('strong', amount())
  sum.id = 'amount'
  sum.setAttribute('aria-live', 'polite')
  total.append(node('span', t('Total', 'Итого')), sum)
  foot.append(total)
  if (checkout) {
    body.append(node('p', t('This is a test checkout. Nothing will be charged or shipped.', 'Это тестовое оформление. Оплаты и доставки не будет.')))
    foot.append(control(t('Place test order', 'Подтвердить тестовый заказ'), complete, 'primary'))
    action(t('Back to bag', 'Вернуться в корзину'), 'bag.html', 'secondary')
  } else {
    action(t('Checkout', 'Оформить заказ'), 'checkout.html')
    action(t('Continue shopping', 'Продолжить покупки'), 'product.html', 'secondary')
  }
}

function complete() {
  const total = amount()
  const previous = bag
  bag = []
  if (!writeBag()) {
    bag = previous
    counter()
    return
  }
  const title = $('h1')
  title.tabIndex = -1
  title.textContent = t('Test order complete', 'Тестовый заказ оформлен')
  title.focus()
  body.replaceChildren(node('p', t('Order total ', 'Сумма заказа ') + total, 'tall'))
  body.append(node('p', t('No payment was taken. The order stayed on this device.', 'Деньги не списаны. Заказ остался на этом устройстве.')))
  foot.replaceChildren()
  action(t('Back to F–01', 'К модели F–01'), 'product.html')
}

function addSet() {
  const item = selection()
  const existing = bag.find(other => other.id === item.id)
  if (existing?.qty === maxItems) {
    $('#notice').textContent = t('You can add up to 99 of each set.', 'В корзине может быть до 99 одинаковых комплектов.')
    return
  }
  if (existing) existing.qty++
  else bag.push(item)
  if (writeBag()) location.assign(route('bag.html'))
  else {
    bag = readBag()
    counter()
  }
}

function setupProduct() {
  let stored
  try {
    stored = sessionStorage.getItem(selectionKey)
  } catch {
    stored = null
  }
  const [last, ...extras] = (stored || 'silver').split('.')
  const requested = new URLSearchParams(location.search).get('finish')
  const color = Object.hasOwn(colors, requested) ? requested : last
  for (const radio of $$('.swatches input')) radio.checked = radio.value === (Object.hasOwn(colors, color) ? color : 'silver')
  for (const box of $$('.extras input')) box.checked = extras.includes(box.value)
  updateSet()
  $('#add').addEventListener('click', addSet)
  $('#specs').addEventListener('click', () => showInfo('specs'))
  $('#included').addEventListener('click', () => showInfo('included'))
  $('#zoom').addEventListener('click', () => inspect(0))
  $$('#details button').forEach(button => button.addEventListener('click', () => inspect(Number(button.dataset.detail))))
  $$('input').forEach(input => input.addEventListener('change', updateSet))
  $('#close').addEventListener('click', () => room.close())
  room.addEventListener('click', event => {
    if (event.target === room) room.close()
  })
  room.addEventListener('keydown', event => {
    if (panel !== 'viewer' || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return
    event.preventDefault()
    const views = $$('.detailNav button')
    const index = views.findIndex(button => button.getAttribute('aria-pressed') === 'true')
    const step = event.key === 'ArrowRight' ? 1 : -1
    const next = views[(index + step + views.length) % views.length]
    next.click()
    next.focus()
  })
}

function refresh() {
  bag = readBag()
  counter()
  if (order) {
    $('h1').textContent = checkout ? t('Test order', 'Тестовый заказ') : t('Shopping bag', 'Корзина')
    showBag()
  }
}
window.addEventListener('storage', event => {
  if (event.key === bagKey || event.key === null) refresh()
})
window.addEventListener('pageshow', event => { if (event.persisted) refresh() })

// Three stereo positions, each held for four seconds. No audio files or network requests.
const wave = $('#wave')
const player = $('#stereo')
const played = $('#testLabel')
const testLabel = played?.textContent
const clock = $('#clock')
player?.setAttribute('aria-label', testLabel)
const bars = wave && Array.from({ length: 52 }, (_, i) => {
  const bar = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const h = Math.round(2 + 13 * Math.abs(Math.sin(i * 3.4) * Math.cos(i * 1.53)))
  bar.setAttribute('d', 'M' + (i * 4 + 2) + ' ' + (16 - h) + 'v' + (h * 2))
  wave.append(bar)
  return bar
})

function stopTest() {
  if (!stereo) return
  clearInterval(stereo.tick)
  stereo.context.close()
  stereo = null
  player.setAttribute('aria-pressed', 'false')
  player?.setAttribute('aria-label', testLabel)
  clock.textContent = '0:12'
  played.textContent = testLabel
  bars.forEach(bar => bar.removeAttribute('stroke'))
}

function playTest() {
  if (stereo) return stopTest()
  try {
    const context = new AudioContext()
    stereo = { context }
    const start = context.currentTime
    const names = [t('Left', 'Слева'), t('Right', 'Справа'), t('Center', 'По центру')]
    const notes = [220, 329.63, 440, 493.88, 392, 329.63, 293.66, 246.94]
    for (const [channel, pan] of [-1, 1, 0].entries()) {
      const panner = context.createStereoPanner()
      panner.pan.value = pan
      panner.connect(context.destination)
      notes.forEach((frequency, index) => {
        const at = start + channel * 4 + index * .5
        const tone = context.createOscillator()
        const gain = context.createGain()
        tone.frequency.value = frequency
        tone.type = 'triangle'
        gain.gain.setValueAtTime(0, at)
        gain.gain.linearRampToValueAtTime(.08, at + .025)
        gain.gain.exponentialRampToValueAtTime(.0001, at + .48)
        tone.connect(gain).connect(panner)
        tone.start(at)
        tone.stop(at + .49)
      })
    }
    player.setAttribute('aria-pressed', 'true')
    player.setAttribute('aria-label', t('Stop stereo test', 'Остановить стереотест'))
    played.textContent = names[0]
    stereo.tick = setInterval(() => {
      const elapsed = context.currentTime - start
      if (elapsed >= 12) return stopTest()
      played.textContent = names[Math.floor(elapsed / 4)]
      clock.textContent = '0:' + String(Math.ceil(12 - elapsed)).padStart(2, '0')
      bars[Math.floor(elapsed * bars.length / 12)].setAttribute('stroke', 'var(--accent)')
    }, 75)
  } catch {
    stopTest()
    played.textContent = t('Audio unavailable', 'Нет звука')
  }
}
player?.addEventListener('click', playTest)
window.addEventListener('pagehide', stopTest)
document.addEventListener('visibilitychange', () => { if (document.hidden) stopTest() })

counter()
if (photo) setupProduct()
if (order) showBag()
