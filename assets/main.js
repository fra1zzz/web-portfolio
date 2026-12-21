const $ = selector => document.querySelector(selector)
const ru = document.documentElement.lang === 'ru'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

const menu = $('.menu')
const nav = $('#nav')
function openNav(open) {
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
}
menu.addEventListener('click', () => {
  openNav(!nav.classList.contains('open'))
  if (nav.classList.contains('open')) nav.querySelector('a').focus({preventScroll:true})
})
document.addEventListener('click',event => {
  if (!menu.contains(event.target)) openNav(false)
})
document.addEventListener('focusin',event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) openNav(false)
})
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    openNav(false)
    menu.focus()
  }
})
function setLanguageLinks() {
  const anchors = ['#index','#work','#archive','#techpacks','#services','#contact']
  for (const link of document.querySelectorAll('.langs a')) {
    link.hash = anchors.includes(location.hash) ? location.hash : ''
  }
}
setLanguageLinks()
window.addEventListener('hashchange',setLanguageLinks)

let feedbackTimer
$('#copy').addEventListener('click',async () => {
  const email = $('.email')
  const feedback = $('#feedback')
  try {
    await navigator.clipboard.writeText(email.textContent)
    feedback.textContent = ru ? 'Почта скопирована' : 'Email copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(email)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    feedback.textContent = ru ? 'Скопируйте выделенный адрес' : 'Copy the selected email address'
  }
  clearTimeout(feedbackTimer)
  feedbackTimer = setTimeout(()=> {feedback.textContent=''},4000)
})

function initArchive(){
const dialog = $('#reader')
const sheet = $('.sheet')
const image = sheet.querySelector('img')
const zoom = $('#zoom')
let pages = []
let current = 0

function setZoom(isZoomed) {
  sheet.classList.toggle('zoomed',isZoomed)
  zoom.setAttribute('aria-pressed',String(isZoomed))
  zoom.setAttribute('aria-label', isZoomed ? (ru?'Уменьшить':'Zoom out') : (ru?'Увеличить':'Zoom in'))
  sheet.scrollTop = sheet.scrollLeft = 0
}

function showPage(index) {
  if (index < 0 || index >= pages.length) return
  current = index
  setZoom(false)
  const count = `${index+1} / ${pages.length}`
  image.alt = `${$('#pack-title').textContent} · ${count}`
  image.src = pages[index]
  $('#counter').textContent = count
  const active = document.activeElement
  $('#prev').disabled = index===0
  $('#next').disabled = index===pages.length-1
  if (dialog.open && active === $('#next') && active.disabled) $('#prev').focus()
  if (dialog.open && active === $('#prev') && active.disabled) $('#next').focus()
}
for (const pack of document.querySelectorAll('.pack')) {
  pack.addEventListener('click',event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !dialog.showModal) return
    event.preventDefault()
    pages = pack.dataset.pages.split(' ')
    $('#pack-title').textContent = pack.querySelector('h3').textContent
    showPage(0)
    dialog.showModal()
    $('#exit').focus()
  })
}
$('#exit').addEventListener('click',()=>dialog.close())
$('#prev').addEventListener('click',()=>showPage(current-1))
$('#next').addEventListener('click',()=>showPage(current+1))
dialog.addEventListener('click',event=>{
  if (event.target!==dialog) return
  const {left,top,right,bottom}=dialog.getBoundingClientRect()
  if (event.clientX<left || event.clientX>right || event.clientY<top || event.clientY>bottom) dialog.close()
})
dialog.addEventListener('keydown',event=>{
  if (sheet.classList.contains('zoomed') && event.target===sheet) return
  if (event.key==='ArrowRight') showPage(current+1)
  if (event.key==='ArrowLeft') showPage(current-1)
})
zoom.addEventListener('click',()=>setZoom(!sheet.classList.contains('zoomed')))
image.addEventListener('click',()=>zoom.click())
let start
sheet.addEventListener('touchstart',event=>{
  start = event.touches.length===1 ? event.touches[0] : null
},{passive:true})
sheet.addEventListener('touchend',event=>{
  if (!start || sheet.classList.contains('zoomed')) return
  const end = event.changedTouches[0]
  const dx = end.clientX-start.clientX
  if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5) showPage(current-Math.sign(dx))
  start = null
},{passive:true})

const video = $('video')
const motionAllowed=()=>!reduced.matches && !navigator.connection?.saveData
let inView=false
function runFilm(){
  if(!motionAllowed() || !inView || document.hidden) video.pause()
  else video.play().catch(()=>{ /* The poster remains visible when autoplay is blocked. */ })
}
document.addEventListener('visibilitychange',runFilm)
reduced.addEventListener('change',runFilm)
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting
    runFilm()
  }).observe(video)
} else {
  inView=true
  runFilm()
}
}
if($('#reader'))initArchive()

function cinema(){
  const slides=[...document.querySelectorAll('.scene')]
  const tabs=[...document.querySelectorAll('[data-slide]')]
  let current=0
  function select(index){
    $('.slides').classList.add('switched')
    current=(index+slides.length)%slides.length
    slides.forEach((s,i)=>{s.hidden=i!==current;tabs[i].setAttribute('aria-pressed',String(i===current))})
    $('.steps output').textContent='0'+(current+1)+' / 04'
  }
  tabs.forEach((btn,i)=>btn.onclick=()=>select(i))
  for(const btn of document.querySelectorAll('[data-step]'))btn.onclick=()=>select(current+Number(btn.dataset.step))
  let touch
  const stage=$('.cinema')
  stage.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true})
  stage.addEventListener('touchend',e=>{
    if(!touch)return
    const end=e.changedTouches[0], dx=touch.clientX-end.clientX
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(touch.clientY-end.clientY)*1.6)select(current+Math.sign(dx))
    touch=null
  },{passive:true})
  document.addEventListener('keydown',e=>{
    if(stage.getBoundingClientRect().bottom<innerHeight/2||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      const focused=document.activeElement.closest('.scene')
      select(current+(e.key==='ArrowRight'?1:-1))
      if(focused)slides[current].querySelector('a').focus({preventScroll:true})
    }
  })
}
if($('.cinema'))cinema()

function brief(){
  const choices=[...document.querySelectorAll('[data-brief]')]
  const fields=['goal','timing','budget'].map(key=>$('#'+key))
  const send=$('#send'),mail=$('#mail')
  const chat=send.href,email=mail.href
  const type=new URLSearchParams(location.search).get('type')
  let selected=choices.find(btn=>btn.dataset.brief===type)
  const labels=ru?['Задача','Срок','Бюджет']:['Goal','Deadline','Budget']
  function compose(){
    for(const choice of choices)choice.setAttribute('aria-pressed',String(selected===choice))
    const intro=ru?'Привет, Данила! Хочу обсудить проект.':'Hi Danila! I’d like to discuss a project.'
    const parts=[intro,selected?.textContent,...fields.map((el,i)=>el.value.trim()?labels[i]+' — '+el.value.trim():'')]
    const text=parts.filter(Boolean).join('\n')
    $('#draft').textContent=text
    const enc=encodeURIComponent(text.replace(/[\uD800-\uDFFF]/gu,'�'))
    send.href=chat+'?text='+enc
    mail.href=email+'?body='+enc
  }
  for(const el of fields)el.addEventListener('input',compose)
  for(const btn of choices)btn.addEventListener('click',()=>{selected=selected===btn?null:btn;compose()})
  compose()
}
if($('#draft'))brief()
