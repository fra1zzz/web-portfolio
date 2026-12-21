const {sin,cos,hypot,pow,max,min}=Math
const canvas = document.getElementById('sculpture')
const holder = canvas.closest('.showpiece')
const ru = document.documentElement.lang === 'ru'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const names = ru ? ['Шип','Орбита','Волна'] : ['Thorn','Orbit','Wave']
const finishes = {silver:[.93,.96,1],blue:[.12,.31,.98],rose:[1,.64,.48]}
let width,height,worker,renderer,latest
let busy=false
let x=.27,y=-.38,kind=0,dx=0,dy=0,active,frame,prevTime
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
  const cx=cos(x),sx=sin(x),cy=cos(y),sy=sin(y)
  latest={width,height,kind,matrix:[cy,sx*sy,-cx*sy, 0,cx,sx, sy,-sx*cy,cx*cy],
    tone:finishes[holder.dataset.finish],scale:[.84,.98,1.06][kind]}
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
function glide(time){
  const k=min(2,(time-prevTime)/16.67)
  prevTime=time
  x+=dx*k; y+=dy*k
  dx*=pow(.93,k); dy*=pow(.93,k)
  draw()
  if(hypot(dx,dy)>.0005 && !active && !reduced.matches) frame=requestAnimationFrame(glide)
}
function stop(){cancelAnimationFrame(frame);dx=dy=0}
function reset(){stop();x=.27;y=-.38;draw()}
canvas.addEventListener('pointerdown',e=>{
  if (active || e.button!==0) return
  stop()
  canvas.setPointerCapture(e.pointerId)
  active={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
  canvas.classList.add('grabbing')
})
canvas.addEventListener('pointermove',e=>{
  if(active?.id!==e.pointerId) return
  const factor=5/canvas.clientWidth
  const vx=(e.clientY-active.y)*factor,vy=(e.clientX-active.x)*factor
  const speed=16/max(12,e.timeStamp-active.time)
  x+=vx; y+=vy
  dx=max(-.085,min(.085,vx*speed));dy=max(-.085,min(.085,vy*speed))
  active={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
  draw()
})
canvas.addEventListener('lostpointercapture',e=>{
  if(active?.id!==e.pointerId) return
  canvas.classList.remove('grabbing')
  if(!reduced.matches && e.timeStamp-active.time<90) {
    prevTime=performance.now()
    frame=requestAnimationFrame(glide)
  }
  active=null
})
canvas.addEventListener('keydown',e=>{
  if(e.key==='Home') reset()
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)) return
  e.preventDefault();stop()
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
holder.querySelector('[data-reset]').addEventListener('click',reset)
startRenderer()
size()
