import {writeFileSync} from 'node:fs'

const home = 'https://fra1zzz.github.io/web-portfolio/'
const email = 'iifraiziid@gmail.com'
const examples = [
  ['sova','SOVA','Lakeside retreat','Загородный отель',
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
  const source=(id)=>base+'work/'+id+'/'
  const demo=(id,file='')=>source(id)+file+(ru?'?lang=ru':'')
  const cover=(id)=>a+id+(ru?'-ru':'')
  const red=`<svg class="burst" viewBox="0 0 100 100" aria-hidden="true">${Array.from({length:6},(_,i)=>`<path d="M50 0V100" transform="rotate(${i*30} 50 50)" stroke="currentColor" stroke-width="12"/>`).join('')}</svg>`
  const topics=[
    t('Brand website','Сайт бренда'),t('Online store','Интернет-магазин'),t('Web app','Веб-приложение'),t('Redesign','Редизайн')
  ]
  const logo=`<a class="wordmark" aria-label="FRA1Z" href="./">fra1z${red}</a>`
  const telegram='https://t.me/fra1zsesign'
  const launch=t('Open demo','Открыть демо')
  const contact=t('Start a project','Обсудить проект')
  const workTitle=t('Selected work','Избранные работы')
  const nav=[['work',t('Work','Работы')],['services',t('Services','Услуги')],['archive',t('Archive','Архив')]]
  function page(file,label,content){
    const pageTitle=label?label+' — '+name+' | FRA1Z':title
    const example=examples.find(([key])=>file===key+'.html')
    const summary=example ? t(example[4],example[5]) : file ? t('Tell me about your project and prepare a message for Telegram or email.','Опишите проект, сроки и бюджет. Составьте сообщение для Telegram или почты.') : description
    const to=file?'./':''
    const html=`<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${pageTitle.replaceAll('&','&amp;')}</title>
  <meta name="description" content="${summary}">
  <meta name="theme-color" content="#f6f5f1">
  <link rel="canonical" href="${home}${path}${file}">
  <link rel="alternate" hreflang="en" href="${home}${file}">
  <link rel="alternate" hreflang="ru" href="${home}ru/${file}">
  <link rel="alternate" hreflang="x-default" href="${home}${file}">
  <meta property="og:url" content="${home}${path}${file}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${pageTitle.replaceAll('&','&amp;')}">
  <meta property="og:description" content="${summary}">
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
    '@context':'https://schema.org','@type':file?'WebPage':'ProfilePage', url:home+path+file, name:pageTitle, inLanguage:lang,
    mainEntity:{'@type':'Person',name,alternateName:'fra1z',url:home,jobTitle:t('Web designer and developer','Веб-дизайнер и разработчик'),sameAs:['https://t.me/fra1zsesign']}
  })}</script>
  <script type="module" src="${a}main.js"></script>

  ${file?'':`<script type="module" src="${a}sculpture.js"></script>`}
</head>
<body id="top">
  <a class="skip" href="#content">${t('Skip to content','К содержанию')}</a>
  <header class="wrap topbar">
    ${logo}
    <nav id="nav" aria-label="${t('Main navigation','Разделы')}">
      ${nav.map(([key,text])=>`<a href="${to}#${key}">${text}</a>`).join('')}
    </nav>
    <div class="langs"><a lang="en" href="${base}${file}" ${ru?'':'aria-current="page"'}>EN</a><span>/</span><a lang="ru" href="${base}ru/${file}" ${ru?'aria-current="page"':''}>RU</a></div>
    <a class="talk" href="#contact">${t('Get in touch','Связаться')} ${icon('arrow')}</a>
    <button class="menu" aria-label="${t('Menu','Меню')}" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>
  </header>
  <main id="content">${content}</main>
  <footer id="contact">
    <div class="wrap">
      <div class="foot-start">
        <h2>${t('Let’s talk','Обсудим проект?')}</h2>
        <a class="cta light" href="${file==='brief.html'?'#content':'brief.html'}">${file==='brief.html'?t('Back to brief','К черновику'):t('Build a brief','Составить бриф')} ${icon('arrow')}</a>
      </div>
      <p>${t('Send me the idea, a target date and a rough budget. I’ll get back to you with a scope and a quote.','Напишите, что хотите запустить, в какие сроки и на какой бюджет рассчитываете. Я предложу план и оценю стоимость.')}</p>
      <div class="contact-actions">
        <a class="chat" href="${telegram}" rel="noopener" target="_blank">Telegram ${icon('arrow')}</a>
        <a class="email" href="mailto:${email}">${email}</a>
        <button id="copy" aria-label="${t('Copy email','Копировать почту')}">${icon('copy')}</button>
        <span id="feedback" role="status"></span>
      </div>
      <div class="end">${logo}<span>© 2026 ${name}</span><a href="#top">${t('Top','Наверх')} ↑</a></div>
    </div>
  </footer>
  ${file?'':reader}
</body>
</html>`
    writeFileSync(path+(file||'index.html'),html.replace(/[ \t]+$/gm,'')+'\n')
  }
  const reader=`  <dialog id="reader" aria-labelledby="pack-title">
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
`
  const archive=`    <section id="archive" class="archive" aria-labelledby="archive-title">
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
`
  const channels=examples.map(([key,title])=>`<a hidden class="broadcast" href="${demo(key)}" aria-label="${launch} · ${title}">
    <img alt="" loading="lazy" src="${cover(key)}-720.webp">
    <span>${title} ${icon('arrow')}</span></a>`).join('')
  const hero=`<section class="wrap hero" aria-labelledby="name">
    <div class="statement">
      <div class="byline"><span>${name}</span><span class="available">${t('Available','Беру проекты')}</span></div>
      <h1 id="name">${t('Design','Дизайн')}<br> ${t('&amp; code','и код')}<span>.</span></h1>
      <p>${t('I build websites, online stores and web apps. One person from the first sketch to launch.','Создаю сайты, магазины и веб-приложения. Сам веду проект от первого эскиза до запуска.')}</p>
      <div class="actions"><a href="brief.html" class="cta">${contact} ${icon('arrow')}</a><a href="#work" class="see-work">${t('View work','К работам')} ${icon('down')}</a></div>
    </div>
    <div class="showpiece" data-finish="silver">
      <div class="device">
        <img class="shell" width="1254" height="1254" src="${a}monitor-1254.webp" srcset="${a}monitor-730.webp 730w, ${a}monitor-1254.webp 1254w" sizes="(max-width:760px) 90vw, 46vw" fetchpriority="high" alt="">
        <div class="screen">
          <div class="sculpt">
            <canvas id="sculpture" tabindex="0" role="img" aria-label="${t('3D sculpture. Drag or use arrow keys to rotate. Home resets the view.','3D-скульптура. Вращайте перетаскиванием или стрелками. Home сбрасывает поворот.')}"></canvas>
            <div class="hud"><span>FRA1Z</span><span>3D / <output>${t('Nova','Нова')}</output></span></div>
            <button data-model="1" aria-label="${t('Change sculpture','Другая фигура')}">${icon('right')}</button>
            <div class="tones" role="group" aria-label="${t('Material','Материал')}">
              ${[['silver',t('Chrome','Хром')],['blue',t('Blue','Синий')],['rose',t('Copper','Медь')]].map(([key,title])=>`<button data-tone="${key}" aria-label="${title}" aria-pressed="${key==='silver'}"></button>`).join('')}
            </div>
          </div>
          ${channels}
        </div>
        <button class="power" aria-label="${t('Monitor power','Питание монитора')}" title="${t('Monitor power','Питание монитора')}" aria-pressed="true"></button>
      </div>
      <div class="deck">
        <button data-channel="-1" aria-label="${t('Previous channel','Предыдущий канал')}">${icon('right')}</button>
        <span id="tuner" aria-live="polite" data-title="${t('Drag to rotate','Вращайте в 3D')}">${t('Drag to rotate','Вращайте в 3D')}</span>
        <button data-channel="1" aria-label="${t('Next channel','Следующий канал')}">${icon('right')}</button>
      </div>
    </div>
  </section>`
  const shot=key=>`<img src="${cover(key)}.webp" srcset="${cover(key)}-720.webp 720w, ${cover(key)}.webp 1440w" sizes="(max-width:760px) 90vw, 55vw" width="1440" height="900" loading="lazy" alt="">`
  const story=[
    [t('Cabin by the lake','Дом у озера'),t('Guests want to see where they’ll wake up, who fits and what the trip will cost. The house, the extras and the calendar each have their own page.','До бронирования важно понять, где проснёшься, кто поместится и во сколько обойдётся поездка. Для дома, отдыха и календаря я сделал отдельные страницы.'),
      t('The stay total follows your dates and extras. You can reopen a trip, change the plan or cancel.','Календарь учитывает даты и дополнительные услуги. К поездке можно вернуться, изменить планы или отменить бронь.')],
    [t('Listen before checkout','Сначала послушать'),t('An online audio shop has to convey more than a specification sheet. I put materials, close-ups and a stereo test alongside the product.','Наушники сложно выбирать по одной таблице характеристик. На странице товара можно рассмотреть детали вблизи, сравнить отделку и проверить стереозвук.'),
      t('Each configuration stays together in the bag, so different finishes and accessories never get mixed up.','В корзине наушники и аксессуары остаются единым комплектом. Можно сравнить два варианта и убрать лишний перед оформлением.')],
    [t('A studio in sync','Будни дизайн-студии'),t('The team needs to see both the whole week and one person’s tasks. A shared set of cards feeds the board, project views and deadlines.','Команде важно видеть и всю неделю, и задачи отдельного дизайнера. Одни и те же карточки используются на доске, в обзоре проектов и в календаре.'),
      t('Move a card and filter by project or owner. Your edits stay in this browser, even after reloading.','Перетащите карточку в другой столбец или выберите исполнителя. После перезагрузки изменения останутся в этом браузере.')],
    [t('Motion you can use','Живой фон для сайта'),t('A designer can explore a different art direction without opening a 3D package. Start with a preset, change the palette and try a real headline.','Чтобы попробовать новое оформление сайта, не нужно открывать 3D-редактор. Выберите готовый фон, настройте палитру и примерьте свой заголовок.'),
      t('Export a 4K still or an offline HTML page. The artwork is generated locally.','Скачайте фон в 4K или сохраните страницу с анимацией. Всё собирается в браузере, HTML открывается без сети.')]
  ]
  const work=`<section class="wrap section" id="work">
    <div class="section-bar">
      <h2>${workTitle}<sup>04</sup></h2>
      <div class="switch" role="group" aria-label="${t('View','Вид')}">
        <button data-layout="grid" aria-label="${t('Grid','Сетка')}" aria-pressed="true">${icon('grid')}</button>
        <button data-layout="list" aria-label="${t('List','Список')}" aria-pressed="false">${icon('list')}</button>
      </div>
    </div>
    <div class="projects">${examples.map(([key,label,en,rus],i)=>`
      <article>
        <a class="project" href="${demo(key)}">
          <div class="caption"><span>0${i+1}</span><h3>${label}</h3><span class="launch-link">${launch} ${icon('arrow')}</span></div>
          <div class="preview ${key}">${shot(key)}</div>
        </a>
        <div class="info"><span>${t(en,rus)}</span><a href="${key}.html">${t('Case study','О проекте')} ${icon('right')}</a></div>
      </article>`).join('')}</div>
    <p class="note">${t('Independent concepts. Demo orders and bookings only.','Все проекты — интерактивные концепты. Заказы и бронирования тестовые.')}</p>
  </section>`
  const offer=`<section class="wrap section services" id="services">
    <div><h2>${t('Services','Услуги')}</h2>
    <p>${t('Projects from $400. Tell me what you need and I’ll estimate the cost and timeline.','Проекты от $400. Расскажите о задаче, и я оценю сроки и стоимость.')}</p>
    <a class="under" href="brief.html">${t('Tell me about your project','Рассказать о проекте')} ${icon('arrow')}</a></div>
    <div class="offers">${services.map(([en,rus,enText,ruText])=>`<div><h3>${t(en,rus)}</h3><p>${t(enText,ruText)}</p></div>`).join('')}</div>
  </section>`
  page('','',hero+work+offer+archive)
  const features=[
    ['cabin',t('Explore the cabin','Осмотреть дом')],
    ['product',t('Build a bundle','Собрать комплект')],
    ['calendar',t('Try the calendar','Открыть календарь')],
    ['gallery',t('Pick a preset','Выбрать фон')]
  ]
  examples.forEach(([key,label,en,rus,ctaEn,ctaRu],i)=>{
    const [feature,action]=features[i]
    const [subtitle,problem,solution]=story[i]
    const [next,nextLabel]=examples[(i+1)%examples.length]
    page(key+'.html',label,`<div class="wrap case">
      <a class="back" href="./#work">← ${workTitle}</a>
      <div class="case-head"><div><span class="micro">0${i+1} / ${t(en,rus)}</span><h1>${label}</h1></div>
        <div><p>${t(ctaEn,ctaRu)}</p><a class="cta" href="${demo(key)}">${launch} ${icon('arrow')}</a></div>
      </div>
      <a href="${demo(key)}" class="preview ${key}" aria-label="${launch}">${shot(key)}</a>
      <div class="story">
        <a class="phone ${key}" href="${demo(key,feature+'.html')}">
          <img alt="" src="${cover(key)}-mobile.webp" loading="lazy" width="720" height="1440">
          <span>${action} ${icon('arrow')}</span>
        </a>
        <div><h2>${subtitle}</h2><p>${problem}</p><p>${solution}</p>
        <a class="under" href="brief.html?type=${[0,1,2,2][i]}">${t('Discuss a similar project','Хочу похожий проект')} ${icon('arrow')}</a></div>
      </div>
      <a href="${next}.html" class="next"><span>${t('Next project','Следующая работа')}</span>${nextLabel} ${icon('right')}</a>
    </div>`)
  })
  const field=(id,caption,placeholder)=>`<label>${caption}<input id="${id}" maxlength="64" placeholder="${placeholder}"></label>`
  page('brief.html',contact,`<section class="wrap brief">
    <a class="back" href="./">← ${t('Back home','На главную')}</a>
    <h1>${contact}<span>.</span></h1>
    <div class="brief-grid">
      <div class="fields">
        <h2>${t('What do you need?','Что вам нужно?')}</h2>
        <div class="topics">${topics.map((topic,i)=>`<button data-brief="${i}" aria-pressed="false">${topic}</button>`).join('')}</div>
        <label>${t('Goal','Задача')}<textarea id="goal" maxlength="400" rows="4" placeholder="${t('For example, take bookings for a new studio','Например, принимать заявки на аренду студии')}"></textarea></label>
        ${field('timing',t('Launch date','Когда запустить'),t('In September','В сентябре'))}
        ${field('budget',t('Budget','Бюджет'),t('Still deciding','Пока не определился'))}
      </div>
      <div class="paper">
        <h2>${t('Your message','Ваше сообщение')}</h2>
        <p id="draft" dir="auto"></p>
        <div class="actions"><a class="cta" id="send" href="${telegram}" target="_blank" rel="noopener">Telegram ${icon('arrow')}</a>
          <a id="mail" href="mailto:${email}">Email ${icon('arrow')}</a></div>
        <small>${t('Review the draft and send it yourself in your preferred app.','Откроется черновик. Отправьте его сами в выбранном приложении.')}</small>
      </div>
    </div>
  </section>`)
}

const addresses=['','ru/'].flatMap(prefix=>['','brief.html',...examples.map(([key])=>key+'.html')].map(file=>home+prefix+file))
writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${addresses.map(address=>'  <url><loc>'+address+'</loc></url>').join('\n')}
</urlset>
`)
