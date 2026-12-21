import {prism,palettes,presetFor} from './render.js'
const $=s=>document.querySelector(s)
const ru=new URLSearchParams(location.search).get('lang')==='ru'
const t=(en,rus)=>ru?rus:en
if(ru){
  document.documentElement.lang='ru'
  document.title='Prism — Живые фоны для сайтов'
  document.querySelectorAll('[data-ru]').forEach(el=>{el.textContent=el.dataset.ru})
  $('#language').textContent='EN'
  $('#language').href='./'
  $('#back').href='../../ru/#work'
  $('#gallery').href='gallery.html?lang=ru'
}
const names=ru?['Закат','Лёд','Лайм','Жар','Серебро']:['Dusk','Ice','Lime','Fire','Silver']
const state={mode:0,colors:[...palettes[0]],time:4.7,bend:92,grain:18,speed:35,x:0,y:0,paused:matchMedia('(prefers-reduced-motion: reduce)').matches}
const preset=new URLSearchParams(location.search).get('design')
if(preset && /^[0-5]$/.test(preset)){
  const id=Number(preset)
  Object.assign(state,presetFor(id))
  $('#language').href='./?design='+id+(ru?'':'&lang=ru')
}
const update=prism($('canvas'),state)
const choices=Array.from($('#effects').children)
choices.forEach((btn,i)=>btn.onclick=()=>{state.mode=i;sync()})
palettes.forEach((set,i)=>{
  const btn=document.createElement('button')
  btn.style.background='linear-gradient(135deg,'+set.join(',')+')'
  btn.setAttribute('aria-label',names[i])
  btn.title=names[i]
  btn.onclick=()=>{state.colors=[...set];sync()}
  $('#palettes').append(btn)
})
state.colors.forEach((_,i)=>{
  const el=document.createElement('input')
  el.type='color'
  el.setAttribute('aria-label',t('Color ','Цвет ')+(i+1))
  el.oninput=()=>{state.colors[i]=el.value;sync()}
  $('#colors').append(el)
})
for(const key of ['speed','grain','bend']){
  const slider=$('#'+key)
  slider.oninput=()=>{state[key]=Number(slider.value);sync()}
}
function sync(){
  choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===state.mode)))
  Array.from($('#palettes').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(palettes[i].join()===state.colors.join())))
  Array.from($('#colors').children).forEach((el,i)=>{el.value=state.colors[i]})
  for(const key of ['speed','grain','bend']){
    const slider=$('#'+key)
    slider.value=state[key]
    slider.previousElementSibling.value=state[key]+'%'
  }
  $('#pause').textContent=state.paused||!state.speed?t('▶ Play','▶ Запустить'):t('Ⅱ Pause','Ⅱ Пауза')
  $('#headline').textContent=$('#title').value
  $('#headline').classList.toggle('long',$('#title').value.length>10)
  update()
}
$('#pause').onclick=()=>{
  state.paused=!!state.speed&&!state.paused
  if(!state.speed)state.speed=35
  sync()
}
$('#title').oninput=sync
$('#shuffle').onclick=()=>{
  state.colors=[...palettes[Math.floor(Math.random()*palettes.length)]]
  state.time=Math.random()*25
  state.mode=(state.mode+1+Math.floor(Math.random()*2))%3
  state.bend=Math.floor(Math.random()*100)
  state.x=state.y=0
  sync()
}
$('#expand').onclick=()=>{
  const big=$('#stage').classList.toggle('big')
  $('aside').inert=$('header').inert=$('.foot').inert=big
  $('#expand').textContent=big?t('Close','Закрыть'):t('Full screen','На весь экран')
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#stage').classList.contains('big'))$('#expand').click()})
function download(blob,ext){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download='prism.'+ext
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
let output
let exportState
$('#png').onclick=()=>{
  const status=$('[role=status]')
  status.textContent=t('Rendering…','Сохраняю…')
  $('#png').disabled=true
  function finish(blob){
    status.textContent=blob?'':t('Export failed','Не удалось сохранить')
    $('#png').disabled=false
    if(blob) download(blob,'png')
  }
  try{
    if(!output){
      output=document.createElement('canvas')
      output.width=3840
      output.height=2160
      exportState={...state}
      output.paint=prism(output,exportState,true)
    }
    Object.assign(exportState,state)
    output.paint()
    output.toBlob(finish)
  }catch{finish(null)}
}
$('#html').onclick=()=>{
  const heading=$('#headline').cloneNode(true)
  const markup=`<!doctype html><html lang="${ru?'ru':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prism</title><style>body{display:grid;place-items:center;background:#111;min-height:100svh;margin:0}canvas{position:fixed;inset:0;width:100%;height:100%;z-index:-1}#headline{max-width:90vw;font:600 16vw/1 Arial,sans-serif;letter-spacing:-.085em;color:white;text-shadow:0 3px 55px #0005;text-align:center;overflow-wrap:anywhere;pointer-events:none}#headline.long{font-size:8vw}</style><body><canvas></canvas>${heading.outerHTML}<script>const state=${JSON.stringify(state)};if(matchMedia('(prefers-reduced-motion: reduce)').matches)state.paused=true;(${prism.toString()})(document.querySelector('canvas'),state)</script></body></html>`
  download(new Blob([markup],{type:'text/html;charset=utf-8'}),'html')
}
sync()
