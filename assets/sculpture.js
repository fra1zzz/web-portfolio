const {sin,cos,max,min}=Math
const canvas = document.getElementById('sculpture')
const holder = canvas.closest('.showpiece')
const ru = document.documentElement.lang === 'ru'

const names = ru ? ['Шип','Нова','Волна'] : ['Thorn','Nova','Wave']
const finishes = {silver:[.93,.96,1],blue:[.12,.31,.98],rose:[1,.64,.48]}
let width,height,worker,renderer,latest
let busy=false
let x=.27,y=-.38,kind=1,active
const view=canvas.getContext('2d')
async function useLocalRenderer(){
  worker?.terminate()
  worker=null
  const {createRenderer}=await import('./renderer.js')
  const surface=document.createElement('canvas')
  const paint=createRenderer(surface)
  renderer=state=>{
    const method=paint(state)
    present(surface,method)
  }
  draw()
}
function present(surface,method) {
  if (surface.width!==width || surface.height!==height) return
  if (canvas.width!==width) canvas.width=width
  if (canvas.height!==height) canvas.height=height
  view.clearRect(0,0,width,height)
  view.drawImage(surface,0,0)
  canvas.dataset.renderer=method
}
function startRenderer(){
  if(!window.Worker || !window.OffscreenCanvas) return useLocalRenderer()
  try {
    worker=new Worker(new URL('./renderer.js',import.meta.url),{type:'module'})
    worker.onerror=useLocalRenderer
    worker.onmessage=({data})=>{
      present(data.frame,data.renderer)
      data.frame.close()
      busy=false
      if(latest) draw()
    }
  } catch {
    useLocalRenderer()
  }
}
function draw() {
  const px=x, py=y
  const cx=cos(px),sx=sin(px),cy=cos(py),sy=sin(py)
  latest={width,height,kind,matrix:[cy,sx*sy,-cx*sy, 0,cx,sx, sy,-sx*cy,cx*cy],
    tone:finishes[holder.dataset.finish],scale:[.84,.96,1.06][kind]}
  // Only queue the newest pointer position when the GPU is busy.
  if(renderer) renderer(latest)
  else if(worker && !busy) {
    busy=true
    worker.postMessage(latest)
    latest=null
  }
}
function size() {
  const dpr=min(window.devicePixelRatio||1,2,1220/max(1,canvas.clientWidth))
  const w=Math.round(canvas.clientWidth*dpr), h=Math.round(canvas.clientHeight*dpr)
  if (!w || !h || (width===w && height===h)) return
  width=w
  height=h
  draw()
}
new ResizeObserver(size).observe(canvas)
function reset(){x=.27;y=-.38;draw()}
canvas.addEventListener('pointerdown',e=>{
  if (active || e.button!==0) return
  canvas.setPointerCapture(e.pointerId)
  active={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
  canvas.classList.add('grabbing')
})
canvas.addEventListener('pointermove',e=>{
  if(active?.id!==e.pointerId) return
  const factor=5/canvas.clientWidth
  const vx=(e.clientY-active.y)*factor,vy=(e.clientX-active.x)*factor
  x+=vx; y+=vy
  active={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
  draw()
})
canvas.addEventListener('lostpointercapture',e=>{
  if(active?.id!==e.pointerId) return
  canvas.classList.remove('grabbing')
  active=null
})
canvas.addEventListener('keydown',e=>{
  if(e.key==='Home') {e.preventDefault();reset();return}
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)) return
  e.preventDefault()
  y+=e.key==='ArrowRight' ? 0.24 : e.key==='ArrowLeft' ? -0.24 : 0
  x+=e.key==='ArrowDown' ? 0.24 : e.key==='ArrowUp' ? -0.24 : 0
  draw()
})
for(const el of holder.querySelectorAll('[data-tone]')) {
  el.addEventListener('click',()=>{
    holder.dataset.finish=el.dataset.tone

    for (const item of holder.querySelectorAll('[data-tone]')) item.setAttribute('aria-pressed',String(item===el))
    draw()
  })
}
for(const btn of holder.querySelectorAll('[data-model]')) btn.addEventListener('click',()=>{
  kind=(kind+Number(btn.dataset.model)+names.length)%names.length
  holder.querySelector('output').textContent=names[kind]
  reset()
})

startRenderer()
size()
