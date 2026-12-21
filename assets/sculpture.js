/* Closed parametric surfaces. All coordinates, normals and materials are local. */
const {sin,cos,hypot,PI,pow,max,min} = Math
const tau = PI * 2
const canvas = document.getElementById('sculpture')
const holder = canvas.closest('.showpiece')
const ru = document.documentElement.lang === 'ru'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const names = ru ? ['Шип','Орбита','Волна'] : ['Thorn','Orbit','Wave']
const finishes = {silver:[.93,.96,1],blue:[.12,.31,.98],rose:[1,.64,.48]}
const unit = a => {const d = hypot(...a)||1;return a.map(x=>x/d)}
const sub = (a,b) => a.map((x,i)=>x-b[i])
const cross = ([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const ring = (r,a,z)=>[r*cos(a),r*sin(a),z]

function center(t,kind) {
  if (kind===0) return ring(.48+.19*cos(5*t), 2*t+.86, .215*sin(5*t))
  if (kind===1) return ring(.61+.075*sin(4*t), t, .245*sin(3*t))
  return ring(.52+.20*cos(5*t), 2*t+.15, .252*sin(5*t))
}

function mesh(kind,m,n) {
  const pos = [], vertices = [], indices = []
  for (let i=0;i<m;i++) {
    const t=i/m*tau
    const p=center(t,kind)
    const tangent=unit(sub(center(t+.001,kind),center(t-.001,kind)))
    const outward=unit(cross(tangent,[0,0,1]))
    const up=cross(outward,tangent)
    for (let j=0;j<n;j++) {
      const v=j/n*tau
      let x,y
      if (kind===0) {
        const a=v+.48*sin(5*t)
        const r=.105+.024*sin(10*t)+.02*cos(3*a+5*t)+.013*cos(2*a)
        const horn=pow(max(0,1-Math.sqrt(2-cos(5*t)-cos(v))*1.3),3)
        const rim=pow(max(0,1-Math.sqrt(2-cos(5*t-1.4)-cos(v+.45))*1.25),3)
        x=r*cos(v)+.32*horn+.17*rim
        y=r*sin(v)+.1*horn-.08*rim
      } else if (kind===1) {
        const w=t*2
        const a=.27*cos(v), b=.088*sin(v)
        x=a*cos(w)-b*sin(w)
        y=b*cos(w)+a*sin(w)
      } else {
        const r=.122+.025*cos(5*t+2*v)
        x=r*cos(v)
        y=r*sin(v)
      }
      pos.push(p.map((q,k)=>q+x*outward[k]+y*up[k]))
    }
  }
  const at = (i,j) => (i+m)%m*n+(j+n)%n
  for(let i=0;i<m;i++) for(let j=0;j<n;j++){
    const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1)
    const normal=unit(cross(sub(pos[b],pos[at(i-1,j)]),sub(pos[d],pos[at(i,j-1)])))
    vertices.push(...pos[a],...normal)
    indices.push(a,b,c,c,d,a)
  }
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)}
}
const vs = `
attribute vec3 p;
attribute vec3 normal;
uniform mat3 turn;
uniform vec2 ratio;
varying vec3 N;
varying vec3 P;
void main(){
  P=turn*p;
  N=turn*normal;
  float w=1.0-P.z*.135;
  gl_Position=vec4(P.xy*ratio,-P.z*.65,w);
}`
const fs = `
precision highp float;
varying vec3 N;
varying vec3 P;
uniform vec3 metal;
float band(float x,float w,float blur){
  return 1.-smoothstep(w,w+blur,abs(x));
}
void main(){
  vec3 n=normalize(N);
  vec3 v=normalize(vec3(0.,0.,7.4)-P);
  vec3 r=reflect(-v,n);
  float h=r.y+.15*r.x-.14*sin(3.2*r.z+P.x);
  float fres=pow(1.-abs(dot(v,n)),3.);
  vec3 steel=mix(metal,vec3(1.),fres*.86);
  vec3 env=mix(vec3(.045,.054,.072),vec3(.76,.815,.9),smoothstep(.0,.44,h));
  env=mix(env,vec3(.96,.975,1.),smoothstep(.34,1.,h));
  env+=vec3(.77,.80,.85)*smoothstep(.11,.9,-h);
  env*=1.-.94*band(r.x+.28*r.y-.28*r.z+.26,.12,.19)*smoothstep(-.4,.6,r.z);
  env*=1.-.84*band(h+.41,.038,.12)*smoothstep(-.1,.5,r.x);
  env+=vec3(.74)*band(h+.2,.018,.052)*smoothstep(-.88,-.08,r.z);
  float soft=band(dot(r,normalize(vec3(.89,.43,.13)))-.41,.054,.052)*smoothstep(-.22,.3,r.z);
  soft+=band(h-.66,.12,.1)*smoothstep(.05,.87,-r.x);
  soft+=.8*band(h+.74,.1,.11)*smoothstep(-.3,.28,r.z);
  float shade=.68+.32*smoothstep(-.44,.35,P.z);
  vec3 color=env*steel*shade;
  color=mix(color,mix(steel,vec3(1.),.78),clamp(soft,0.,1.));
  color+=1.3*pow(max(0.,dot(r,normalize(vec3(.15,.83,.4)))),90.);
  color+=.75*pow(max(0.,dot(r,normalize(vec3(-.69,.45,-.58)))),125.);
  color=mix(color,steel*.69,fres*.59);
  gl_FragColor=vec4(color,1.);
}`

function gpu(gl) {
  const program=gl.createProgram()
  for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
    const shader=gl.createShader(type)
    gl.shaderSource(shader,src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  for(const [key,offset] of [['p',0],['normal',12]]) {
    const loc=gl.getAttribLocation(program,key)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset)
  }
  const loc=key=>gl.getUniformLocation(program,key)
  const turn=loc('turn'),color=loc('metal'),ratio=loc('ratio')
  let previous,count
  return (kind,matrix,tone,scale)=>{
    if (kind!==previous) {
      const {vertices,indices}=mesh(kind,440,64)
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
      count=indices.length
      previous=kind
    }
    const width=canvas.width,height=canvas.height,size=min(width,height)*scale
    gl.viewport(0,0,width,height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix3fv(turn,false,matrix)
    gl.uniform3fv(color,tone)
    gl.uniform2f(ratio,size/width,size/height)
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
  }
}

// A lower-resolution 3D software renderer for devices without WebGL.
function software() {
  const ctx=canvas.getContext('2d')
  let last,shape
  return (kind,mat,tone,scale)=>{
    if(last!==kind){shape=mesh(kind,150,24);last=kind}
    const {vertices:vs,indices:ids}=shape
    const w=canvas.width,h=canvas.height,d=min(w,h)*scale/2
    const points=[],faces=[]
    const transform=i=>[0,1,2].map(j=>mat[j]*vs[i]+mat[j+3]*vs[i+1]+mat[j+6]*vs[i+2])
    for(let i=0;i<vs.length;i+=6) {
      const [x,y,z]=transform(i)
      const normal=transform(i+3)
      points.push([w/2+x*d/(1-z*.135),h/2-y*d/(1-z*.135),z,normal])
    }
    for(let i=0;i<ids.length;i+=3) {
      const a=points[ids[i]],b=points[ids[i+1]],c=points[ids[i+2]]
      if ((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0])) continue
      faces.push([a[2]+b[2]+c[2],a,b,c])
    }
    ctx.clearRect(0,0,w,h)
    ctx.lineWidth=1.3
    for (const [,a,b,c] of faces.sort((x,y)=>x[0]-y[0])){
      const n=unit(a[3].map((x,i)=>x+b[3][i]+c[3][i]))
      const v=2*dot(n,[.13,1,0])*n[2]
      const light=.08+.82*min(1,Math.abs(v+.1)*1.6)+.34*pow(cos(v*7),14)
      ctx.fillStyle=ctx.strokeStyle='rgb('+tone.map(t=>Math.round(t*light*255)).join(',')+')'
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath()
      ctx.stroke();ctx.fill()
    }
  }
}

const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'})
let paint=gl?gpu(gl):software()
canvas.dataset.renderer=gl?'webgl':'software'
let x=.27,y=-.38,kind=0,dx=0,dy=0,active,frame,prevTime
function draw() {
  const cx=cos(x),sx=sin(x),cy=cos(y),sy=sin(y)
  paint(kind,[cy,sx*sy,-cx*sy, 0,cx,sx, sy,-sx*cy,cx*cy],
    finishes[holder.dataset.finish],[.84,.98,1.06][kind])
}
function size() {
  const dpr=min(window.devicePixelRatio||1,2,1220/max(1,canvas.clientWidth))
  canvas.width=Math.round(canvas.clientWidth*dpr)
  canvas.height=Math.round(canvas.clientHeight*dpr)
  draw()
}
new ResizeObserver(size).observe(canvas)
canvas.addEventListener('webglcontextlost',event=>event.preventDefault())
canvas.addEventListener('webglcontextrestored',()=>{paint=gpu(gl);size()})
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
  y+=e.key==='ArrowRight'?.24:e.key==='ArrowLeft'?-.24:0
  x+=e.key==='ArrowDown'?.24:e.key==='ArrowUp'?-.24:0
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
size()
