// Standalone renderer is shared with the downloaded HTML.
export function prism(canvas,state,still=false) {
  const gl=canvas.getContext('webgl',{preserveDrawingBuffer:still,alpha:false})
  const ctx=gl?null:canvas.getContext('2d')
  let program
  if(gl){
    program=gl.createProgram()
    function compile(type,src){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      gl.attachShader(program,shader)
    }
    compile(gl.VERTEX_SHADER,'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}')
    compile(gl.FRAGMENT_SHADER,`precision highp float;
      uniform vec2 size,focus;
      uniform vec3 a,b,c,d;
      uniform float bend,grit,t,mode;
      float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
      vec3 ramp(float x) {
        vec3 base=mix(a,b,smoothstep(.04,.62,x));
        base=mix(base,c,smoothstep(.55,.93,x));
        return mix(base,d,smoothstep(.9,1.,x));
      }
      void main(){
        vec2 uv=gl_FragCoord.xy/size;
        vec2 p=uv-.5;
        p.x*=size.x/size.y;
        p-=focus*.37;
        float glass=0.;
        if(mode==1.){
          float rib=fract(uv.x*46.);
          p.x+=.04*pow(rib,2.);
          p.y+=.043*sqrt(1.-rib);
          glass=.16*pow(rib,5.)-.09*(1.-rib);
        }
        float r=length(p);
        float angle=.42+bend*.55*sin(p.x*3.+t*.67)+.15*sin(t*.4);
        if(mode==2.) angle+=r*(5.2+bend*4.)-t*.4;
        p=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
        float x=p.x,y=p.y;
        float wave=y+.24*sin(3.2*x+t*.47)+.13*cos(4.1*y-1.6*x+t*.7);
        float fold=sin(4.1*wave+.8*sin(2.6*x+t*.38)+.3*t);
        float lines=wave*5.5+bend*2.*fold+1.3*sin(1.9*y-t*.5)+.6*x;
        float val=.5+.5*cos(lines);
        vec3 col=ramp(.1+.86*val);
        float edge=pow(.5+.5*sin(lines+.28),14.);
        col=mix(col,c,edge*.67);
        col+=d*.32*pow(.5+.5*cos(lines*2.-.62),28.);
        col*=.78+.22*cos(3.6*x+2.3*y+t*.48);
        col+=glass+grit*.33*(hash(gl_FragCoord.xy)-.5);
        gl_FragColor=vec4(col,1.);
      }`)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('Shader unavailable')
    gl.useProgram(program)
    const p=gl.getAttribLocation(program,'p')
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
  }
  const loc=gl?Object.fromEntries('size focus a b c d bend grit t mode'.split(' ').map(k=>[k,gl.getUniformLocation(program,k)])):{}
  const rgb=color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255)
  function draw(){
    const w=canvas.width,h=canvas.height
    const {colors,mode,bend,grain,time,x,y}=state
    if(gl){
      gl.viewport(0,0,w,h)
      gl.uniform2f(loc.size,w,h)
      gl.uniform2f(loc.focus,x,y)
      gl.uniform1f(loc.t,time)
      gl.uniform1f(loc.mode,mode)
      gl.uniform1f(loc.bend,bend/100)
      gl.uniform1f(loc.grit,grain/100)
      colors.forEach((v,i)=>gl.uniform3fv(loc['abcd'[i]],rgb(v)))
      gl.drawArrays(gl.TRIANGLES,0,3)
    }else{
      ctx.fillStyle=colors[0]
      ctx.fillRect(0,0,w,h)
      for(let i=1;i<=3;i++){
        const phase=time*.4+i*2
        const u=w*(.5+.34*Math.cos(phase)+x*.3),v=h*(.5+.45*Math.sin(phase)-y*.3)
        const gradient=ctx.createRadialGradient(u,v,0,u,v,w*(.3+bend*.004))
        gradient.addColorStop(0,colors[i])
        gradient.addColorStop(1,colors[i]+'00')
        ctx.fillStyle=gradient
        ctx.fillRect(0,0,w,h)
      }
      if(mode===1){
        ctx.fillStyle='#ffffff1a'
        for(let i=0;i<45;i++)ctx.fillRect(i*w/45,0,w/120,h)
      }
      if(mode===2){
        ctx.strokeStyle=colors[3]+'88'
        ctx.lineWidth=w*.015
        for(let i=0;i<12;i++){
          ctx.beginPath()
          ctx.arc(w/2,h/2,w*(i+1)/25,time+i*.4,time+i*.4+3.4)
          ctx.stroke()
        }
      }
      ctx.fillStyle='#ffffff24'
      for(let i=0;i<grain*200;i++)ctx.fillRect((i*149.23)%w,(i*i*17.35)%h,1,1)
    }
  }
  if(still) return draw
  let frame,last=0
  function loop(now){
    if(now-last>32){
      state.time+=Math.min(.08,(now-last)/1000)*state.speed/55
      last=now
      draw()
    }
    frame=requestAnimationFrame(loop)
  }
  function update(){
    cancelAnimationFrame(frame)
    draw()
    if(!state.paused && state.speed && !document.hidden){
      last=performance.now()
      frame=requestAnimationFrame(loop)
    }
  }
  function resize(){
    const scale=Math.min(devicePixelRatio,1.6,1600/canvas.clientWidth)
    canvas.width=Math.round(canvas.clientWidth*scale)
    canvas.height=Math.round(canvas.clientHeight*scale)
    update()
  }
  canvas.addEventListener('pointerdown',e=>canvas.setPointerCapture(e.pointerId))
  canvas.addEventListener('pointermove',e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return
    state.x=e.offsetX/canvas.clientWidth-.5
    state.y=.5-e.offsetY/canvas.clientHeight
    if(state.paused || !state.speed)draw()
  })
  document.addEventListener('visibilitychange',update)
  new ResizeObserver(resize).observe(canvas)
  resize()
  return update
}

export const palettes=[
  ['#090915','#4020c4','#ff517c','#ffdf96'],
  ['#020621','#0d3fd8','#56cbfa','#fffedf'],
  ['#001d20','#168a70','#c0ff66','#fffec3'],
  ['#300414','#de2834','#ff8a30','#fff5dc'],
  ['#09070b','#535563','#b4b8c5','#ffffff']
]
export function presetFor(id){
  return {mode:id%3,colors:[...palettes[id%5]],time:1+id*1.6,bend:25+id*14,grain:18,x:0,y:0}
}
