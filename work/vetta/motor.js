const $=s=>document.querySelector(s)
const query=new URLSearchParams(location.search)
const ru=query.get('lang')==='ru'
const t=(a,b)=>ru?b:a
const view=document.body.dataset.view
document.documentElement.lang=t('en','ru')
const cars=[
  {name:'Strada',photo:'road',studio:'rosso',power:342,weight:1140,engine:'3.2 L · I6',time:'4.6',price:248000,
   title:t('Built for the long way home.','Для длинной дороги домой.'),
   note:t('A low roof, a long bonnet and an inline six. A six-speed manual keeps the engine in its sweet spot on a climbing road.','Низкая крыша, длинный капот и рядная шестёрка. На затяжных подъёмах шестиступенчатая механика помогает держать мотор в рабочем диапазоне.')},
  {name:'Corsa',photo:'coast',studio:'paint',power:285,weight:980,engine:'2.4 L · I4',time:'4.9',price:215000,
   title:t('Short wheelbase. Sharp turns.','Короткая база. Точные повороты.'),
   note:t('A compact four-cylinder coupe with a close-ratio gearbox. Less than a tonne of mass makes a coastal switchback its natural habitat.','Компактное купе с четырёхцилиндровым мотором и сближенными передачами. Вес меньше тонны особенно чувствуется в связках крутых поворотов.')},
]
const groups=[
  [t('Paint','Окраска'),[
    ['Rosso',0,'#a31d1a',0,1],['Argento',4200,'#a6a6a3',0,0],['Bosco',5300,'#1b493b',158,.48],['Blu notte',5300,'#233657',219,.65],['Oro',6500,'#c38c38',36,.78]]],
  [t('Interior','Салон'),[[t('Tobacco leather','Кожа табачного цвета'),0],[t('Graphite suede','Графитовая замша'),3700],[t('Bordeaux leather','Бордовая кожа'),4600]]],
  [t('Chassis','Шасси'),[[t('Touring · road suspension','Touring · дорожная подвеска'),0],[t('Sport · adjustable dampers','Sport · регулируемые амортизаторы'),8200]]]
]
const key='vetta.build.v1'
let data
try{data=localStorage.getItem(key)}catch{}
const saved=query.get('v')||data
const raw=/^[01][0-4][0-2][01]$/.test(saved)?saved:'0000'
const options=[cars,...groups.map(g=>g[1])].map((group,i)=>group[raw[i]]?Number(raw[i]):0)
const money=n=>'€'+n.toLocaleString(ru?'ru-RU':'en-GB')
function total(){return cars[options[0]].price+groups.reduce((sum,g,i)=>sum+g[1][options[i+1]][1],0)}
const url=(page,v=options.join(''),lang=ru)=>(page==='index'?'./':page+'.html')+'?v='+v+(lang?'&lang=ru':'')
const link=(page,title,cls='')=>`<a class="${cls}" data-page="${page}" href="${url(page)}">${title}</a>`
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h19M13 4l8 8-8 8" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>'
const pages={index:t('Atelier','Ателье'),series:t('Models','Модели'),configure:t('Configure','Конфигуратор'),spec:t('Build sheet','Спецификация')}
document.title='VETTA — '+pages[view]
const head=$('header')
const logo=document.createElement('a')
logo.className='brand'
logo.dataset.page='index'
const badge=document.createElement('img')
badge.src='v.svg'
badge.alt=''
logo.append(badge,'VETTA')
const nav=document.createElement('nav')
for(const [id,title] of Object.entries(pages)){
  const a=document.createElement('a')
  a.dataset.page=id
  a.textContent=title
  if(view===id){
    a.className='active'
    a.setAttribute('aria-current','page')
  }
  nav.append(a)
}
const utils=document.createElement('div')
utils.className='utils'
const back=document.createElement('a')
back.href=t('../../#index','../../ru/#index')
back.textContent='← '+t('Portfolio','Портфолио')
const language=document.createElement('a')
language.id='language'
language.textContent=t('RU','EN')
utils.append(back,language)
head.append(logo,nav,utils)
const main=$('main')
const build=t('Build yours','Собрать свою')
function sync(){
  const code=options.join('')
  try{localStorage.setItem(key,code)}catch{}
  for(const a of document.querySelectorAll('[data-page]'))a.href=url(a.dataset.page)
  $('#language').href=url(view,code,!ru)
  if(view!=='index'||query.has('v')||code!=='0000')history.replaceState(null,'',url(view))
}
function stats(c){
  return [[t('Engine','Двигатель'),c.engine],[t('Power','Мощность'),c.power+t(' hp',' л.с.')],[t('Weight','Масса'),c.weight+t(' kg',' кг')],[t('0–100 km/h','0–100 км/ч'),c.time+t(' s',' с')]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')
}
function showCar(){
  const id=options[0],car=cars[id]
  if(view==='index'){
    main.innerHTML=`<img class="road" src="${car.photo}.webp" alt="Vetta ${car.name}">
      <div class="lead"><small>VETTA MOTOR WORKS &nbsp; / &nbsp; 0${id+1}</small><h1>${car.name}</h1>
      ${link('series',t('Explore the model','Смотреть модель')+arrow,'cta')}</div>
      <div class="switch"><button id="prev" aria-label="${t('Previous car','Предыдущая модель')}">${arrow}</button><span>0${id+1} &nbsp; / &nbsp; 02</span><button id="next" aria-label="${t('Next car','Следующая модель')}">${arrow}</button></div>
      <div class="ruler"></div>`
    main.querySelectorAll('button').forEach(button=>button.onclick=()=>{
      options[0]=1-id;showCar();sync();$('#'+button.id).focus({preventScroll:true})
    })
  }else if(view==='series'){
    main.innerHTML=`<section class="spread">
      <div class="models">${cars.map((c,i)=>`<button aria-pressed="${id===i}" data-id="${i}">0${i+1} &nbsp; ${c.name}</button>`).join('')}</div>
      <div class="about"><div><h1>${car.name}</h1><h2>${car.title}</h2><p>${car.note}</p>${link('configure',build+arrow,'cta')}</div>
      <img src="${car.photo}.webp" alt="Vetta ${car.name}"></div>
      <div class="stats">${stats(car)}</div>
      <div class="about detail"><img src="cabin.webp" alt="${t('Interior','Салон')}"><div><small>02 / ${t('Craft','Отделка')}</small><h2>${t('A tactile cockpit','Аналоговый салон')}</h2><p>${t('Three spokes, mechanical dials and hand-finished leather. Choose the trim, paint and chassis to create a personal build sheet.','Трёхспицевый руль, механические приборы и ручная отделка. Подберите обивку, окраску и шасси, чтобы сохранить персональную спецификацию.')}</p>${link('configure',build+arrow,'cta')}</div></div></section>`
    main.querySelectorAll('button').forEach(button=>button.onclick=()=>{
      options[0]=Number(button.dataset.id);showCar();sync();$('.models [aria-pressed=true]').focus({preventScroll:true})
    })
  }
}
function renderPaint(){
  const canvas=$('canvas')
  const c=canvas.getContext('2d')
  const img=new Image()
  img.onload=()=>{
    if(!canvas.isConnected)return
    const inside=canvas.dataset.mode==='inside'
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
    c.drawImage(img,0,0)
    if(inside){
      canvas.style.filter=['none','grayscale(1) brightness(.66)','hue-rotate(-36deg) saturate(1.3)'][options[2]]
      return
    }
    const index=options[1]
    if(!index)return
    const [,,,h,s]=groups[0][1][index]
    const pixels=c.getImageData(0,0,canvas.width,canvas.height),a=pixels.data
    const factor=[0,8,4].map(n=>Math.max(-1,Math.min(1,Math.min((n+h/30)%12-3,9-(n+h/30)%12))))
    for(let i=0;i<a.length;i+=4){
      const r=a[i],g=a[i+1],b=a[i+2]
      const strength=Math.min(1,(r-Math.max(g,b)-5)/30)
      if(strength<=0||g-b>r*.38)continue
      let l=(r+Math.min(g,b))/510
      l=Math.pow(l,index===1 ? 0.59:index===4 ? 0.81:1)
      const amp=s*Math.min(l,1-l)*(r-Math.min(g,b))/Math.max(r,1)
      for(let j=0;j<3;j++)a[i+j]+=strength*(255*(l-amp*factor[j])-a[i+j])
    }
    c.putImageData(pixels,0,0)
  }
  img.src=canvas.dataset.mode==='inside'?'cabin.webp':cars[options[0]].studio+'.webp'
}
function studio(inside=false){
  const summary=view==='spec'
  const car=cars[options[0]]
  const rows=groups.map(([label,choices],i)=>{
    const selected=options[i+1],name=choices[selected][0]
    if(summary)return `<div class="row"><span>${label} · ${name}</span><b>${money(choices[selected][1])}</b></div>`
    return `<fieldset><legend>${label} ${i===0?' / '+name:''}</legend>
      ${choices.map(([text,cost,color],j)=>`<button data-group="${i}" data-option="${j}" aria-label="${text}" title="${text}" aria-pressed="${selected===j}" ${color?'class="swatch" style="--paint:'+color+'"':''}>${color?'':text+'<b>'+(cost?'+'+money(cost):'—')+'</b>'}</button>`).join('')}</fieldset>`
  }).join('')
  main.innerHTML=`<section class="studio"><div class="viewer">
    <small>VETTA &nbsp; / &nbsp; ${t('Series','Серия')} 0${options[0]+1}</small>
    <h1>${car.name}</h1>
    <canvas role="img" aria-label="${inside?groups[1][1][options[2]][0]:car.name+' '+groups[0][1][options[1]][0]}" data-mode="${inside?'inside':'outside'}"></canvas>
    ${summary?'':`<div class="tabs"><button aria-pressed="${!inside}">${t('Exterior','Кузов')}</button><button aria-pressed="${inside}">${t('Interior','Салон')}</button></div>`}
    </div><aside><small>${summary?'VT / '+options.join(''):pages.configure}</small><h2>${summary?pages.spec:t('Personalise','Комплектация')}</h2>
    ${summary?'<div class="row"><span>'+car.name+'</span><b>'+money(car.price)+'</b></div>':link('series',t('Change model','Сменить модель')+' ↗','change')}
    ${rows}
    <div class="total" aria-live="polite"><span>${t('Total','Итого')}</span><strong>${money(total())}</strong></div>
    ${summary?`<button id="print" class="cta">${t('Print / PDF','Печать / PDF')} ${arrow}</button>
      <button id="share">${t('Copy build link','Скопировать ссылку')}</button>${link('configure',t('Edit','Изменить'),'change')}<output></output>`:link('spec',pages.spec+arrow,'cta')}
    <p class="fine">${t('Concept series. Illustrative pricing only.','Демонстрационная серия. Цены условные.')}</p>
    </aside></section>`
  renderPaint()
  if(summary){
    $('#print').onclick=()=>window.print()
    $('#share').onclick=async()=>{
      try{await navigator.clipboard.writeText(location.href);$('output').textContent=t('Link copied','Ссылка скопирована')}
      catch{$('output').textContent=location.href}
    }
    return
  }
  document.querySelectorAll('.tabs button').forEach((el,i)=>el.onclick=()=>{studio(Boolean(i));$('.tabs [aria-pressed=true]').focus({preventScroll:true})})
  document.querySelectorAll('[data-group]').forEach(el=>el.onclick=()=>{
    const i=Number(el.dataset.group)
    options[i+1]=Number(el.dataset.option)
    sync();studio(i===1)
    $('[data-group="'+i+'"][aria-pressed=true]').focus({preventScroll:true})
  })
}
sync()
if(['series','index'].includes(view))showCar()
else studio()
