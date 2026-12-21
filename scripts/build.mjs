import {writeFileSync} from 'node:fs'

const home = 'https://fra1zzz.github.io/web-portfolio/'
const email = 'iifraiziid@gmail.com'
const examples = [
  ['sova','SOVA','Cabin reservations','Бронирование домов',
    'Pick dates and guests, add a sauna session and check the total before booking.',
    'Выберите даты и число гостей, добавьте баню и посмотрите, как меняется стоимость поездки.'],
  ['forma','FORMA','Audio store','Магазин наушников',
    'Choose a finish, build a headphone bundle and try the full checkout flow.',
    'Подберите цвет наушников и аксессуары, измените комплект в корзине и оформите пробный заказ.'],
  ['tempo','Tempo','Project workspace','Управление проектами',
    'Add a design task, assign a teammate and drag it across the board. The changes stay in your browser.',
    'Создайте задачу, назначьте исполнителя и перенесите её в соседний столбец. Изменения сохранятся в браузере.'],
  ['prism','Prism','Motion backgrounds','Живые фоны для сайтов',
    'Mix colors and motion, try a headline over your background and save a PNG or an animated web page.',
    'Настройте цвет и движение фона, примерьте свой заголовок и скачайте картинку или анимированную страницу.']
]

const packs = [
  ['wingfold',[1,2,3,4,5,6,9,10,12],2,'Wing-fold trousers','Брюки со складками-крыльями','FZ-TRS-001-WF'],
  ['awtee',[1,2,3,4,5],1,'Archive White tee','Футболка Archive White','FRA1Z-TS-001'],
  ['applique',[1,2,3,4,8],2,'3D appliqué tee','Футболка с объёмной аппликацией','Draft 01'],
  ['balloon',[1,2,4,6,7,9],1,'Pleated balloon jeans','Джинсы-баллоны','FZ-JN-001'],
  ['western',[1,2,3,4,7],1,'Western shirt','Укороченная рубашка вестерн','FZ-WS-01'],
  ['blazer',[1,2,3,4],1,'Cropped blazer','Укороченный пиджак','FRZ-BL-01'],
  ['gloves',[1,2,5],1,'Winter gloves 03','Зимние перчатки 03','FRZ-GL-03-W'],
  ['label',[1,2],1,'Jacket label &amp; logo','Этикетка и логотип куртки','FRA1Z-JKT-DETAIL-01']
]

const services = [
  ['Landing pages &amp; brand sites','Лендинги и сайты брендов',
    'Product launches, portfolios and company websites. I design the layout, build responsive pages and connect enquiry forms.',
    'Сайты компаний, портфолио и страницы для запуска продукта. Продумываю структуру, делаю дизайн и вёрстку под телефон и компьютер, подключаю формы заявок.'],
  ['Online stores','Интернет-магазины',
    'Catalogs with search and filters, product pages, carts and checkout. I can connect payment and delivery services.',
    'Каталоги с поиском и фильтрами, карточки товаров, корзина и оформление заказа. Могу подключить оплату и доставку.'],
  ['Web apps &amp; dashboards','Веб-приложения и дашборды',
    'Booking calendars, calculators, customer accounts and team dashboards. I turn your workflow into a prototype you can test.',
    'Календари бронирования, калькуляторы, личные кабинеты и панели управления. Соберу прототип, чтобы вы могли проверить рабочий сценарий до разработки.']
]

const icons = {
  arrow:'<path d="M5 19 19 5M5 5h14v14"/>',
  down:'<path d="M12 3v18m-8-8 8 8 8-8"/>',
  right:'<path d="M3 12h18m-8-8 8 8-8 8"/>',
  grid:'<path stroke="none" fill="currentColor" d="M2 2h8.5v8.5H2zm11.5 0H22v8.5h-8.5zM2 13.5h8.5V22H2zm11.5 0H22V22h-8.5z"/>',
  list:'<path d="M2 5h20M2 12h20M2 19h20"/>',
  close:'<path d="M5 5l14 14m0-14L5 19"/>',
  enlarge:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16q-1-1-1-3V6q0-3 3-3h7q2 0 3 1"/>',
  star:'<path stroke="none" fill="currentColor" d="M12 0C13.6 9.5 14.5 10.4 24 12 14.5 13.6 13.6 14.5 12 24 10.4 14.5 9.5 13.6 0 12 9.5 10.4 10.4 9.5 12 0Z"/>',
  menu:'<path d="M2 8h20M2 16h20"/>'
}
const icon = name => `<svg aria-hidden="true" class="i i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${icons[name]}</svg>`

for (const lang of ['en','ru']) {
  const ru = lang === 'ru'
  const t = (en, localized) => ru ? localized : en
  const path = ru ? 'ru/' : ''
  const base = ru ? '../' : './'
  const a = base + 'assets/'
  const title = t('Danila Dometov — Web Designer & Developer | FRA1Z', 'Данила Дометов — дизайн и разработка сайтов | FRA1Z')
  const description = t(
    'I design and build websites, online stores and web apps. Try a booking site, an audio store, a project board and a motion background editor.',
    'Данила Дометов, веб-дизайнер и разработчик. Делаю сайты, интернет-магазины и веб-приложения. Четыре интерактивных примера, редактор анимированных фонов и техпаки FRA1Z.')
  const name = t('Danila Dometov', 'Данила Дометов')
  const nav = [['work',t('Work','Проекты')],['services',t('Services','Услуги')],['archive',t('Archive','Архив')]]
  const topics = [
    ['Brand site','Сайт бренда','a brand website','сайт бренда'],
    ['Online store','Магазин','an online store','интернет-магазин'],
    ['Web app','Веб-приложение','a web app','веб-приложение'],
    ['Redesign','Редизайн','a redesign','редизайн сайта']
  ]
  const logo = `<a class="wordmark" href="#top" aria-label="FRA1Z — ${t('Back to top','В начало')}">fra1z${icon('star')}</a>`
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title.replaceAll('&','&amp;')}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#f7f8fa">
  <link rel="canonical" href="${home}${path}">
  <link rel="alternate" hreflang="en" href="${home}">
  <link rel="alternate" hreflang="ru" href="${home}ru/">
  <link rel="alternate" hreflang="x-default" href="${home}">
  <meta property="og:url" content="${home}${path}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title.replaceAll('&','&amp;')}">
  <meta property="og:description" content="${description}">
  <meta property="og:locale" content="${t('en_US','ru_RU')}">
  <meta property="og:image" content="${home}assets/share${t('','-ru')}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${name} · FRA1Z">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${a}mark.svg" type="image/svg+xml">
  <link rel="preload" href="${a}fonts/manrope-${t('latin','cyrillic')}.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${a}style.css">
  <script type="application/ld+json">${JSON.stringify({
    '@context':'https://schema.org','@type':'ProfilePage', url:home+path, name:title, inLanguage:lang,
    mainEntity:{'@type':'Person',name,alternateName:'fra1z',url:home,jobTitle:t('Web designer and developer','Веб-дизайнер и разработчик'),sameAs:['https://t.me/fra1zsesign']}
  })}</script>
  <script type="module" src="${a}main.js"></script>
  <script type="module" src="${a}sculpture.js"></script>
</head>
<body id="top">
  <a class="skip" href="#work">${t('Skip to work','К проектам')}</a>
  <header class="wrap topbar">
    ${logo}
    <span class="local-time">${t('Moscow','Москва')} <time></time></span>
    <nav id="nav" aria-label="${t('Main navigation','Навигация')}">
      ${nav.map(([id,text])=>`<a href="#${id}">${text}</a>`).join('\n      ')}
    </nav>
    <div class="top-tools">
      <div class="langs" role="group" aria-label="${t('Language','Язык')}">
        <a lang="en" hreflang="en" href="${base}" ${ru?'':'aria-current="page"'}>EN</a><span>/</span><a lang="ru" hreflang="ru" href="${base}ru/" ${ru?'aria-current="page"':''}>RU</a>
      </div>
      <a class="pill dark" href="#contact">${t('Let’s talk','Связаться')} ${icon('arrow')}</a>
      <button class="menu" aria-label="${t('Menu','Меню')}" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>
    </div>
  </header>
  <main>
    <section class="wrap hero" aria-labelledby="name">
      <div class="intro">
        <a href="#contact" class="available">${t('Available for projects','Открыт для проектов')}</a>
        <h1 id="name">${name.replace(' ','<br><em>')+'</em>'}<span>.</span></h1>
        <p>${t('I design and build websites, online stores and web apps, from first sketch to launch.','Проектирую и разрабатываю сайты, магазины и веб-приложения. От первого эскиза до запуска.')}</p>
        <div class="hero-actions">
          <a class="pill blue" href="#contact">${t('Start a project','Обсудить проект')} ${icon('arrow')}</a>
          <a class="see-work" href="#work">${t('View work','К проектам')} ${icon('down')}</a>
        </div>
      </div>
      <div class="showpiece" data-finish="silver">
        <svg class="orbit" viewBox="0 0 600 530" aria-hidden="true">
          <circle cx="300" cy="265" r="209" stroke-dasharray="1 9" stroke-width="4"/>
          <ellipse cx="300" cy="265" rx="299" ry="115" transform="rotate(-27 300 265)"/>
          <path d="M32 392h20m-10-10v20M548 138h20m-10-10v20" stroke-width="1.5"/>
          <circle cx="300" cy="265" r="220" stroke-dasharray="100 23 1 36 25 200"/>
        </svg>
        <canvas id="sculpture" width="640" height="600" tabindex="0" role="img" aria-label="${t('3D sculpture. Drag or use arrow keys to rotate. Home resets the view.','3D-скульптура. Вращайте мышью, пальцем или стрелками. Home сбрасывает вид.')}"></canvas>
        <div class="model-tools">
          <div class="model-select">
            <button data-model="-1" aria-label="${t('Previous shape','Предыдущая форма')}">${icon('right')}</button>
            <output>${t('Nova','Нова')}</output>
            <button data-model="1" aria-label="${t('Next shape','Следующая форма')}">${icon('right')}</button>
          </div>
          <div class="swatches" role="group" aria-label="${t('Sculpture finish','Материал скульптуры')}">
          ${[['silver',t('Chrome','Хром')],['blue',t('Cobalt','Кобальт')],['rose',t('Rose gold','Розовое золото')]].map(([key,label])=>`<button data-tone="${key}" title="${label}" aria-label="${label}" aria-pressed="${key==='silver'}"></button>`).join('')}
          </div>
          <span class="drag-hint">${t('Drag to rotate','Вращайте в 3D')}</span>
        </div>
      </div>
    </section>
    <section class="wrap work" id="work" aria-labelledby="work-title">
      <div class="section-bar">
        <h2 id="work-title">${t('Selected work','Избранные проекты')}<sup>04</sup></h2>
        <div class="switch" role="group" aria-label="${t('Work layout','Вид проектов')}">
          <button data-layout="grid" aria-label="${t('Grid','Сетка')}" aria-pressed="true">${icon('grid')}</button>
          <button data-layout="list" aria-label="${t('List','Список')}" aria-pressed="false">${icon('list')}</button>
        </div>
      </div>
      <div class="projects">
        ${examples.map(([key,title,enType,ruType,enText,ruText])=>`<article>
          <a class="project" href="${base}work/${key}/${ru?'?lang=ru':''}">
            <div class="caption">
              <h3>${title}</h3>
              <span class="type">${t(enType,ruType)}</span>
              <span class="launch-link">${t('Try demo','Открыть демо')} ${icon('arrow')}</span>
            </div>
            <div class="preview ${key}"><img width="1440" height="900" src="${a}${key}${ru?'-ru':''}.webp" srcset="${a}${key}${ru?'-ru':''}-720.webp 720w, ${a}${key}${ru?'-ru':''}.webp 1440w" sizes="(max-width: 700px) 90vw, min(44vw, 744px)" loading="lazy" alt=""></div>
            <p>${t(enText,ruText)}</p>
          </a>
        </article>`).join('\n        ')}
      </div>
      <p class="demo-note">${t('These are working concepts. Bookings and orders are simulated.','Это интерактивные концепты. Бронь и заказы тестовые, деньги не списываются.')}</p>
    </section>
    <section id="services" class="wrap services" aria-labelledby="services-title">
      <div>
        <h2 id="services-title">${t('What I do','Что я делаю')}</h2>
        <p>${t('Web projects start at $400. Tell me what you need. I’ll outline the work, price and timeline before we start.', 'Веб-проекты от $400. Опишите задачу в двух словах. Предложу, с чего начать, и оценю сроки и стоимость.')}</p>
        <a class="text-link" href="#contact">${t('Discuss a project','Обсудить проект')} ${icon('arrow')}</a>
      </div>
      <div class="offers">
        ${services.map(([en,ru,enText,ruText],i)=>`<div><span class="service-index" aria-hidden="true">0${i+1}</span><h3>${t(en,ru)}</h3><p>${t(enText,ruText)}</p></div>`).join('\n        ')}
      </div>
    </section>
    <section id="archive" class="archive" aria-labelledby="archive-title">
      <div class="film">
        <video playsinline muted loop preload="none" width="1280" height="720" poster="${a}video/studio.webp" src="${a}video/studio.mp4" aria-hidden="true"></video>
        <div class="wrap film-front">
          <h2 id="archive-title">${t('FRA1Z archive','Архив FRA1Z')}</h2>
          <a class="film-link" href="#techpacks">${t('Explore tech packs','Смотреть техпаки')} ${icon('down')}</a>
        </div>
      </div>
      <div class="wrap" id="techpacks">
        <div class="archive-heading">
          <h2>${t('Tech packs','Техпаки')}<sup>08</sup></h2>
          <p>${t('I design clothing for my label, FRA1Z. Explore the construction, measurements and finishes in my sample specifications.', 'Я разрабатываю одежду для своего бренда FRA1Z. В техпаках для пошива образцов показываю конструкцию, мерки и обработку деталей.')}</p>
        </div>
        <div class="packs">
        ${packs.map(([id,pages,cover,en,ru,code])=>{
          const file = n=>`${a}tp/${id}_${String(n).padStart(2,'0')}.webp`
          return `<a href="${file(cover)}" class="pack" data-pages="${pages.map(file).join(' ')}" aria-haspopup="dialog">
            <div><img src="${file(cover)}" loading="lazy" alt="">${icon('enlarge')}</div>
            <h3>${t(en,ru)}</h3><span>${code}</span>
          </a>`
        }).join('\n        ')}
      </div>
      </div>
    </section>
  </main>
  <footer id="contact">
    <div class="wrap">
      <h2>${t('Let’s talk','Обсудим проект')}<span>${t('.','?')}</span></h2>
      <p>${t('Pick a project type to start a draft, or tell me about your idea in your own words.','Выберите тип проекта, чтобы начать сообщение, или сразу напишите мне. Расскажите, что хотите запустить и к какому сроку.')}</p>
      <div class="topics" role="group" aria-label="${t('Project type','Тип проекта')}">
        ${topics.map(([en,rus,briefEn,briefRu])=>`<button aria-pressed="false" data-brief="${t('Hi Danila! I’d like to discuss '+briefEn+'.','Привет, Данила! Хочу обсудить '+briefRu+'.')}">${t(en,rus)}</button>`).join('')}
      </div>
      <div class="draft" role="status" hidden></div>
      <div class="contact-actions">
        <a class="pill blue" target="_blank" rel="noopener" href="https://t.me/fra1zsesign">Telegram ${icon('arrow')}</a>
        <a class="email" href="mailto:${email}">${email}</a>
        <button id="copy" aria-label="${t('Copy email','Копировать почту')}">${icon('copy')}</button>
        <span id="feedback" role="status"></span>
      </div>
      <div class="end">${logo}<span>© 2026 ${name}</span><a href="#top">${t('Back to top','Наверх')} ${icon('down')}</a></div>
    </div>
  </footer>
  <dialog id="reader" aria-labelledby="pack-title">
    <div class="reader-top">
      <h2 id="pack-title"></h2>
      <button id="zoom" aria-label="${t('Zoom','Увеличить')}" aria-pressed="false">${icon('enlarge')}</button>
      <button id="exit" aria-label="${t('Close','Закрыть')}">${icon('close')}</button>
    </div>
    <div class="sheet" tabindex="0"><img alt=""></div>
    <div class="pager">
      <button id="prev" aria-label="${t('Previous page','Предыдущий лист')}">${icon('right')}</button>
      <span id="counter" aria-live="polite"></span>
      <button id="next" aria-label="${t('Next page','Следующий лист')}">${icon('right')}</button>
    </div>
  </dialog>
</body>
</html>`
  writeFileSync(path+'index.html', html+'\n')
}
