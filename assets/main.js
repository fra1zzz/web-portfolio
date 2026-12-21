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
  const anchors = ['#work','#archive','#techpacks','#services','#contact']
  for (const link of document.querySelectorAll('.langs a')) {
    link.hash = anchors.includes(location.hash) ? location.hash : ''
  }
}
setLanguageLinks()
window.addEventListener('hashchange',setLanguageLinks)

function choose(selector,apply) {
  const buttons = document.querySelectorAll(selector)
  for (const button of buttons) button.addEventListener('click',() => {
    for (const item of buttons) item.setAttribute('aria-pressed',String(item===button))
    apply(button.dataset)
  })
}
choose('[data-layout]',({layout}) => $('.projects').classList.toggle('list',layout==='list'))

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

const clock=document.querySelector('.local-time time')
const localeClock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})
function updateClock(){clock.textContent=localeClock.format(new Date())}
updateClock()
setInterval(updateClock,15000)
const chat=$('.contact-actions .blue')
const chatUrl=chat.href
const mail=$('.email')
const emailUrl=mail.href
const draft=$('.draft')
for(const topic of document.querySelectorAll('.topics button')) topic.addEventListener('click',()=>{
  const selected=topic.getAttribute('aria-pressed')!=='true'
  for(const btn of document.querySelectorAll('.topics button')) btn.setAttribute('aria-pressed',String(selected && topic===btn))
  const message=selected?topic.dataset.brief:''
  draft.textContent=message
  draft.hidden=!selected
  chat.href=chatUrl+(selected?'?text='+encodeURIComponent(message):'')
  mail.href=emailUrl+(selected?'?body='+encodeURIComponent(message):'')
})
