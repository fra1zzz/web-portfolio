import {writeFileSync} from 'node:fs'

const home = 'https://fra1zzz.github.io/web-portfolio/'
const email = 'iifraiziid@gmail.com'
const examples = [
  ['vetta','VETTA','Automotive atelier','Автомобильное ателье',
    'Choose a coupe and specify its paint, trim and suspension. Save the finished build as a link or print it.',
    'Выберите купе, подберите цвет кузова, отделку салона и подвеску. Готовую сборку можно распечатать или отправить по ссылке.'],
  ['forno','FORNO','Pizzeria · Click and collect','Пиццерия с самовывозом',
    'Pick a pizza, customise the toppings and follow your demo order from the oven to the counter.',
    'Соберите пиццу, выберите добавки и проследите за пробным заказом от печи до выдачи.'],
  ['atlas','ATLAS','Interactive planetarium','Интерактивный планетарий',
    'Explore eight planets. Pick a pair to compare their diameters in the same scale.',
    'Исследуйте восемь планет. Выберите любую пару, чтобы увидеть разницу в диаметрах в одном масштабе.'],
  ['glyph','GLYPH','Visual identity studio','Студия айдентики',
    'Design a mark, see it on packaging and export it as a vector or transparent image.',
    'Создайте знак, примерьте его на упаковку и скачайте в векторе или на прозрачном фоне.']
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
    'I design and build websites, online stores and web apps. Explore a car configurator, a pizzeria, a planetarium and a logo studio.',
    'Данила Дометов, веб-дизайнер и разработчик. Делаю сайты, интернет-магазины и веб-приложения. Автоателье, пиццерия, планетарий, студия айдентики и техпаки FRA1Z.')
  const name = t('Danila Dometov', 'Данила Дометов')
  const source=(id)=>base+'work/'+id+'/'
  const demo=(id,file='')=>source(id)+file+(ru?'?lang=ru':'')
  const cover=(id)=>a+id+(ru?'-ru':'')
  const topics=[
    t('Brand website','Сайт бренда'),t('Online store','Интернет-магазин'),t('Web app','Веб-приложение'),t('Redesign','Редизайн')
  ]
  const logo=`<a class="wordmark" href="./"><svg viewBox="0 0 57 36" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M7 1H22A17 17 0 0 1 22 35H0ZM14 9L10 27H21A9 9 0 0 0 21 9ZM38 1H40A17 17 0 0 1 40 35H34L36 27H40A9 9 0 0 0 40 9H43Z"/></svg><span>${name}<small>${t('Web design &amp; development','Веб-дизайн и разработка')}</small></span></a>`
  const telegram='https://t.me/fra1zsesign'
  const launch=t('Open demo','Открыть демо')
  const contact=t('Start a project','Обсудить проект')
  const workTitle=t('Selected work','Избранные работы')
  const nav=[['index',t('Work','Работы')],['services',t('Services','Услуги')],['archive',t('Archive','Архив')],['contact',t('Contact','Контакты')]]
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
  <meta name="theme-color" content="#101613">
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

</head>
<body id="top" class="${file?'inner':'home'}">
  <a class="skip" href="#content">${t('Skip to content','К содержанию')}</a>
  <header class="wrap topbar">
    ${logo}
    <nav id="nav" aria-label="${t('Main navigation','Разделы')}">
      ${nav.map(([key,text])=>`<a href="${key==='contact'?'':to}#${key}">${text}</a>`).join('')}
    </nav>
    <div class="langs"><a lang="en" href="${base}${file}" ${ru?'':'aria-current="page"'}>EN</a><span>/</span><a lang="ru" href="${base}ru/${file}" ${ru?'aria-current="page"':''}>RU</a></div>
    <a class="talk" href="${file==='brief.html'?'#contact':'brief.html'}">${contact} ${icon('arrow')}</a>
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
  const covers=examples.map(([key])=>a+key+'-1680.webp')
  const types=[t('Automotive · Configurator','Автоателье · Конфигуратор'),t('Pizzeria · Online ordering','Пиццерия · Онлайн-заказ'),t('Science · Planetarium','Космос · Планетарий'),t('Creative tool · Brand identity','Инструмент дизайнера · Айдентика')]
  const hero=`<section class="cinema" id="work" aria-label="${workTitle}">
    <h1 class="skip">${title.replaceAll('&','&amp;')}</h1>
    <div class="slides" aria-live="polite">
    ${examples.map(([key,label],i)=>`<article class="scene" ${i?'hidden':''}>
      <picture><source media="(max-width: 700px) and (max-aspect-ratio: 4/5)" srcset="${a}${key}-700.webp"><img class="art" alt="" src="${covers[i]}" loading="${i?'lazy':'eager'}" fetchpriority="${i?'low':'high'}"></picture>
      <div class="credits">
        <p>${types[i]}</p>
        <h2><a href="${demo(key)}">${label}</a></h2>
        <div class="choices"><a class="play" href="${demo(key)}">${launch} ${icon('arrow')}</a><a href="${key}.html">${t('Case study','О проекте')} ${icon('right')}</a></div>
      </div>
    </article>`).join('')}
    </div>
    <div class="reel wrap">
      <div class="reel-top"><a href="#index">${workTitle} ${icon('down')}</a>
      <div class="steps"><button data-step="-1" aria-label="${t('Previous project','Предыдущий проект')}">${icon('right')}</button>
      <output>01 / 04</output><button data-step="1" aria-label="${t('Next project','Следующий проект')}">${icon('right')}</button></div></div>
      <div class="strip">${examples.map(([key,label],i)=>`<button aria-pressed="${!i}" data-slide="${i}"><img src="${a}${key}-192.webp" alt="" fetchpriority="low"><span>${label}</span></button>`).join('')}</div>
    </div>
  </section>`
  const shot=key=>`<img src="${cover(key)}.webp" srcset="${cover(key)}-720.webp 720w, ${cover(key)}.webp 1440w" sizes="(max-width:760px) 90vw, 55vw" width="1440" height="900" loading="lazy" alt="">`
  const story=[
    [t('Two coupes, one build sheet','От модели к спецификации'),t('For a bespoke car the first question is how it will look. Switching between Strada and Corsa updates the photography, performance figures and base price.','Клиенту ателье важно представить свою машину до встречи с мастером. У каждой модели свои фотографии, характеристики и базовая стоимость.'),
    t('Paint changes appear directly on the bodywork. The link encodes every choice so a second person can open the same spec on another screen.','Конфигуратор меняет окраску кузова, сохраняя свет и отражения на металле. Параметры записываются в ссылку, поэтому на другом устройстве откроется та же комплектация.')],
    [t('The pickup counter','На кухне FORNO'),t('Four recipes anchor a menu that can be personalised. Choose a size and add toppings without losing sight of the price.','В основе меню четыре рецепта. Посетитель меняет размер, выбирает добавки и сразу видит, во сколько обойдётся пицца.'),
    t('The basket remembers each recipe. A separate tracking page shows the demo order moving through the kitchen.','Корзина запоминает состав каждой пиццы. После оформления открывается страница со статусом пробного заказа.')],
    [t('A sense of scale','Почувствовать масштаб'),t('A diameter in kilometres is hard to picture. Two planets side by side make the difference visible at a glance.','Диаметр планеты в километрах трудно представить. В планетарии можно поставить рядом Землю и Юпитер и увидеть разницу в масштабе.'),
    t('The browser renders the planets and their rings. Their textures are illustrations, while the comparison uses rounded mean diameters.','Браузер рисует планеты и кольца. Текстуры художественные, а для сравнения используются округлённые средние диаметры.')],
    [t('From symbol to print','От знака к упаковке'),t('Start with a name, then shape a mark by adjusting the number and angle of its parts. Colour and typography stay in sync across mockups.','Введите имя бренда и настройте геометрию знака. Палитра и шрифт сразу меняются на визитках, упаковке и плакатах.'),
    t('Keep iterations in a personal library on this device. Download your favourite in SVG for print or PNG for the web.','Варианты сохраняются в библиотеке на этом устройстве. Готовый знак можно скачать в SVG для печати или в PNG для сайта.')]
  ]
  const work=`<section class="wrap index" id="index">
    <div class="folio"><h2>${t('From concept to launch','От идеи до запуска')}</h2>
    <p>${t('I’m Danila. I design and develop websites and web apps. Start with a live demo or see how each project works.','Я Данила. Проектирую сайты и веб-приложения и сам пишу код. В каждом проекте можно попробовать сервис в действии или посмотреть, как он устроен.')}</p></div>
    ${examples.map(([key,label,en,rus,ctaEn,ctaRu],i)=>`<article class="entry">
      <a class="project" href="${demo(key)}" aria-label="${launch} · ${label}">${shot(key)}</a>
      <div><small>0${i+1} / ${t(en,rus)}</small><h3><a href="${demo(key)}">${label}</a></h3>
      <p>${t(ctaEn,ctaRu)}</p>
      <div class="choices"><a class="play" href="${demo(key)}">${launch} ${icon('arrow')}</a><a href="${key}.html">${t('Case study','О проекте')} ${icon('right')}</a></div></div>
    </article>`).join('')}
    <p class="note">${t('Independent concepts. Demo orders only.','Все проекты — интерактивные концепты. Заказы тестовые.')}</p></section>`
  const offer=`<section class="services" id="services">
    <div><h2>${t('Services','Услуги')}</h2>
    <p>${t('Projects from $400. Tell me what you need and I’ll estimate the cost and timeline.','Проекты от $400. Расскажите о задаче, и я оценю сроки и стоимость.')}</p>
    <a class="under" href="brief.html">${t('Tell me about your project','Рассказать о проекте')} ${icon('arrow')}</a></div>
    <div class="offers">${services.map(([en,rus,enText,ruText])=>`<div><h3>${t(en,rus)}</h3><p>${t(enText,ruText)}</p></div>`).join('')}</div>
  </section>`
  page('','',hero+work+offer+archive)
  const features=[
    ['configure',t('Configure a car','Собрать купе')],
    ['menu',t('Browse the menu','Открыть меню')],
    ['explore',t('Explore planets','К планетам')],
    ['mockups',t('View mockups','Смотреть мокапы')]
  ]
  const routes=[
    [['series','Models','Модели'],['configure','Configure','Конфигуратор'],['spec','Build sheet','Спецификация']],
    [['menu','Menu','Меню'],['build','Build a pizza','Своя пицца'],['cart','Basket','Корзина'],['status','Order status','Статус заказа']],
    [['explore','Catalogue','Каталог'],['compare','Compare planets','Сравнение']],
    [['mockups','Mockups','Мокапы'],['library','Library','Библиотека']]
  ]
  examples.forEach(([key,label,en,rus,ctaEn,ctaRu],i)=>{
    const [feature,action]=features[i]
    const [subtitle,problem,solution]=story[i]
    const [next,nextLabel]=examples[(i+1)%examples.length]
    page(key+'.html',label,`<div class="wrap case">
      <a class="back" href="./#index">← ${workTitle}</a>
      <div class="case-head"><div><span class="micro">0${i+1} / ${t(en,rus)}</span><h1>${label}</h1></div>
        <div><p>${t(ctaEn,ctaRu)}</p><a class="cta" href="${demo(key)}">${launch} ${icon('arrow')}</a></div>
      </div>
      <a href="${demo(key)}" class="preview ${key}" aria-label="${launch}">${shot(key)}</a>
      <nav class="route-links" aria-label="${t('Demo pages','Страницы демо')}">
        ${[['',t('Home','Главная')],...routes[i].map(([slug,en,rus])=>[slug+'.html',t(en,rus)])].map(([slug,title],n)=>`<a href="${demo(key,slug)}"><small>0${n+1}</small> ${title} ${icon('arrow')}</a>`).join('')}
      </nav>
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
