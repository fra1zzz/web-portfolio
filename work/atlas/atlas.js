const query = new URLSearchParams(location.search);
const ru = query.get('lang')==='ru';
const tr=(a,b)=>ru?b:a;
const page=document.body.dataset.page;
const main=document.querySelector('main');
document.documentElement.lang=tr('en','ru');
const names=tr('Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune','Меркурий Венера Земля Марс Юпитер Сатурн Уран Нептун').split(' ');
const diameter=[4879,12104,12742,6779,139820,116460,50724,49244];
const orbit=[88,225,365,687,4333,10759,30687,60190];
const facts=[
  tr('A solar day lasts two Mercury years.','Солнечные сутки длятся два местных года.'),
  tr('A thick atmosphere traps heat at the surface.','Плотная атмосфера удерживает тепло у поверхности.'),
  tr('Oceans cover about 71% of the surface.','Океаны покрывают около 71% поверхности.'),
  tr('Iron oxides give Martian dust its red colour.','Оксиды железа придают марсианской пыли красный цвет.'),
  tr('The Great Red Spot is a giant storm.','Большое Красное Пятно — гигантский шторм.'),
  tr('The rings are made mostly of water ice.','Кольца состоят в основном из водяного льда.'),
  tr('Its axis is tilted by nearly 98 degrees.','Ось вращения наклонена почти на 98 градусов.'),
  tr('Winds can exceed 2,000 kilometres per hour.','Скорость ветра может превышать 2 000 км/ч.')
];
const type=i=>i<4?tr('Terrestrial planet','Планета земной группы'):i<6?tr('Gas giant','Газовый гигант'):tr('Ice giant','Ледяной гигант');
const fmt=n=>n.toLocaleString(ru?'ru':'en-US');
const number=i=>'0'+(i+1);
const url=(p,i)=>p+'.html?'+(ru?'lang=ru&':'')+'planet='+i;
const requested=Number(query.get('planet')??5);
let active=names[requested]?requested:5;
const pages={index:tr('Orbit','Орбита'),explore:tr('Explore','Каталог'),compare:tr('Compare','Сравнение')};
document.title=pages[page]+' · ATLAS';
document.querySelector('header').innerHTML=`
<a class="brand" href="${url('index',5)}"><svg width="42" height="38" viewBox="0 0 42 38" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="21" cy="19" r="13"/><ellipse cx="21" cy="19" rx="22" ry="6" transform="rotate(-32 21 19)"/><circle cx="32" cy="6" r="2" fill="currentColor"/></svg>ATLAS</a>
<nav>${Object.entries(pages).map(([p,label])=>`<a data-nav="${p}" href="${url(p,active)}" ${page===p?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
<div class="tools"><a id="language">${tr('RU','EN')}</a>
<a href="../../${ru?'ru/':''}#index">↗ ${tr('Portfolio','Портфолио')}</a></div>`;
function sync() {
  const params=new URLSearchParams(location.search);
  params.set('lang',tr('ru','en'));
  document.querySelector('#language').href='?'+params;
  document.querySelectorAll('[data-nav]').forEach(a=>a.href=url(a.dataset.nav,active));
}
sync();
function select(i){
  if(active===i)return;
  active=i;
  history.replaceState(null,'',url(page,i));
  sync();
}
const km=tr(' km',' км');
const metric=(label,val)=>`<div><small>${label}</small><strong>${val}</strong></div>`;
if(page==='index'){
  main.innerHTML=`
  <div class="scene" aria-hidden="true"></div>
  <section class="intro" aria-live="polite"></section>
  <footer>
  <div class="arrows"><button aria-label="${tr('Previous planet','Предыдущая планета')}">←</button><button aria-label="${tr('Next planet','Следующая планета')}">→</button></div>
  <div class="track">${names.map((n,i)=>`<button aria-label="${n}" title="${n}"><span>${number(i)}</span></button>`).join('')}</div>
  <small>${tr('Solar system','Солнечная система')}</small>
  </footer>`;
  function show(i){
    select((i+8)%8);
    paint(main.querySelector('.scene'),active,Math.min(530,Math.ceil(innerWidth*.52)));
    main.querySelector('.intro').innerHTML=`
    <small>№ ${number(active)} &nbsp; / &nbsp; ${type(active)}</small>
    <h1 style="--letters:${Math.max(6,names[active].length)}">${names[active]}</h1>
    <a class="cta" href="${url('explore',active)}#details">${tr('Explore planet','О планете')} <span>↗</span></a>`;
    main.querySelectorAll('.track button').forEach((btn,j)=>btn.setAttribute('aria-pressed',j===active));
  }
  main.querySelectorAll('.arrows button').forEach((btn,i)=>btn.onclick=()=>show(active+(i?1:-1)));
  main.querySelectorAll('.track button').forEach((btn,i)=>btn.onclick=()=>show(i));
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowRight')show(active+1);
    if(e.key==='ArrowLeft')show(active-1);
  });
  show(active);
}
if(page==='explore'){
  main.innerHTML=`<h1>${tr('Planet gallery','Планеты')}</h1>
  <section id="details" aria-live="polite"></section>
  <div class="grid">${names.map((n,i)=>`<button><div class="mini"></div><small>${number(i)}</small> ${n}</button>`).join('')}</div>`;
  function details(i){
    select(i);
    const panel=document.querySelector('#details');
    panel.innerHTML=`<div class="portrait"></div><div><small>${type(i)}</small><h2>${names[i]}</h2><p>${facts[i]}</p>
    <div class="metrics">${metric(tr('Mean diameter','Средний диаметр'),fmt(diameter[i])+km)}
    ${metric(tr('Year in Earth days','Год в земных сутках'),fmt(orbit[i]))}</div>
    <a class="cta" href="${url('compare',i)}">${tr('Compare sizes','Сравнить размеры')} →</a></div>`;
    paint(panel.querySelector('.portrait'),i,300);
    main.querySelectorAll('.grid button').forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
  }
  main.querySelectorAll('.grid button').forEach((btn,i)=>{
    paint(btn.querySelector('.mini'),i,80);
    btn.onclick=()=>{
      details(i);
      document.querySelector('#details').scrollIntoView({block:'nearest'});
    };
  });
  details(active);
}
if(page==='compare'){
  const second=Number(query.get('with')??-1);
  const partner=names[second]?second:active===2?5:2;
  main.innerHTML=`<h1>${tr('True scale','В одном масштабе')}</h1>
  <div class="pair">${[active,partner].map((id,j)=>`<section>
  <select aria-label="${tr('Planet','Планета')} ${j+1}">${names.map((n,i)=>`<option value="${i}" ${i===id?'selected':''}>${n}</option>`).join('')}</select>
  <div class="stage"><div></div></div><strong></strong></section>`).join('')}</div>
  <output aria-live="polite"></output><p>${tr('Mean diameters, excluding rings.','Средние диаметры без учёта колец.')}</p>`;
  const inputs=[...main.querySelectorAll('select')];
  function compare(event){
    const ids=inputs.map(s=>Number(s.value));
    const sizes=ids.map(i=>diameter[i]);
    const maxSize=Math.max(...sizes);
    main.querySelectorAll('section').forEach((col,i)=>{
      const body=col.querySelector('.stage div');
      body.style.width=(100*sizes[i]/maxSize)+'%';
      paint(body,ids[i],280,false);
      col.querySelector('strong').textContent=fmt(sizes[i])+km;
    });
    let big=sizes.indexOf(maxSize);
    const ratio=fmt(Number((maxSize/Math.min(...sizes)).toFixed(2)));
    main.querySelector('output').textContent=ids[0]===ids[1]?tr('Equal diameters','Одинаковые диаметры'):
      names[ids[big]]+' / '+names[ids[1-big]]+' = '+ratio+' ×';
    active=ids[0];
    if(event)history.replaceState(null,'',url(page,active)+'&with='+ids[1]);
    sync();
  }
  inputs.forEach(s=>s.onchange=compare);
  compare();
}
