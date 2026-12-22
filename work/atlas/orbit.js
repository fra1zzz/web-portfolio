// Orthographic projection. Coordinates are measured in equatorial radii.
const {sqrt, sin, cos, abs, min, max, floor} = Math;
function generator(seed) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
}
const random = generator(2607);
const samples = Float32Array.from({length: 16384}, () => random() - .5);
function noise(x) {
  let i = floor(x), t = x-i;
  return samples[i & 16383] + (samples[(i+1)&16383]-samples[i&16383])*t*t*(3-2*t);
}
const palettes = [
  [185,170,152],[251,184,100],[95,163,211],[220,111,65],
  [243,190,152],[242,203,152],[148,227,233],[72,113,241]
];

const cache = new Map();
function sphere(id, radius, rings) {
  let key = id+'-'+radius+'-'+rings;
  if (cache.has(key)) return cache.get(key);
  let saturn = id === 5 && rings, gas = id >= 4;
  let canvas = document.createElement('canvas');
  canvas.width = radius * (saturn ? 5 : 2);
  canvas.height = radius * 2;
  let ctx = canvas.getContext('2d');
  let pixels = ctx.createImageData(canvas.width,canvas.height);
  let data = pixels.data, rng = generator(1600+id);
  const tilt=.255, axis=.967;
  const [red,green,blue] = palettes[id];
  for(let j=0,k=0; j<canvas.height; j++) {
    const y=(j+.5)/radius-1;
    for(let i=0; i<canvas.width; i++,k+=4) {
      let x=(i+.5-canvas.width/2)/radius;
      let d=x*x+y*y, ring=saturn?sqrt(x*x+y*y/(tilt*tilt)):0;
      if(d>1 && (ring<1.17 || ring>2.36)) continue;
      let grain=rng()-.5;
      if(d<=1) {
        const z=sqrt(1-d);
        const latitude=y*axis-z*tilt;
        let warp = noise(9*x+noise(y*14))*noise(8*y+z)+.18*noise(x*60+y*32);
        let b=latitude+warp*(saturn ? 0.012:.07);
        let band=noise(b*8)+.54*noise(b*26)+.25*noise(b*89)+.14*noise(b*290)+.09*noise(b*800);
        let cloud=noise(4*x+noise(4*y+z)*2+2*z)*noise(6*y+warp)+warp*.48;
        let detail=gas?band*(id===4 ? 0.76:id===5 ? 0.31:.13):cloud*.9+band*.16;
        let light=-.78*x-.53*y+.31*z;
        let shade=.036+1.05*Math.pow(max(0,light),.65);
        if(saturn && latitude>0) {
          // Projection of the annulus along the incident sunlight.
          let t=latitude/(.53*axis+.31*tilt);
          let dist=Math.hypot(x-.78*t,(z+.31*t)/axis);
          if(dist>1.24 && dist<2.31) shade*=dist>1.95&&dist<2 ? 0.92:dist<1.48 ? 0.8:.27;
        }
        let albedo=(1+detail+grain*.052)*shade;
        let rim=Math.exp(-z*12)*(max(0,light)*.6+.11);
        let white=rim*155;
        if(id===2) white+=max(0,band-.23)*350*shade;
        data[k]=red*albedo+white;
        data[k+1]=green*albedo+white;
        data[k+2]=blue*albedo+white+detail*shade*95+(1-shade)*7;
        data[k+3]=255;
      }
      if(ring<1.17 || ring>2.36 || (d<=1&&y<0)) continue;
      let r=ring;
      let alpha=r<1.48 ? 0.29:r<1.95 ? 0.97:r<2.035 ? 0.13:r<2.31 ? 0.77:.09;
      if(abs(r-2.235)<.006 || abs(r-1.82)<.003) alpha=.09;
      let value=158+noise(r*15)*53+noise(r*88)*59+noise(r*740)*71+noise(r*1700)*39+grain*21;
      if(r>1.54 && r<1.95) value+=45;
      let depth=-y*axis/tilt;
      let projection=.78*x+.53*y-.31*depth;
      if(projection>0 && r*r-projection*projection<1) value*=.12;
      if(d<=1) {
        data[k]=data[k]*(1-alpha)+value*alpha;
        data[k+1]=data[k+1]*(1-alpha)+value*alpha*.89;
        data[k+2]=data[k+2]*(1-alpha)+value*alpha*.76;
      } else {
        data[k]=value;
        data[k+1]=value*.89;
        data[k+2]=value*.76;
        data[k+3]=255*alpha;
      }
    }
  }
  ctx.putImageData(pixels,0,0);
  if(cache.size>=14) cache.delete(cache.keys().next().value);
  cache.set(key,canvas);
  return canvas;
}

function paint(node,id,size,rings=true) {
  let source=sphere(id,size,rings);
  let copy=source.cloneNode();
  copy.getContext('2d').drawImage(source,0,0);
  copy.className=id===5&&rings?'rings':'globe';
  node.replaceChildren(copy);
}

function sky() {
  const bg=document.querySelector('#sky'), ctx=bg.getContext('2d');
  let w=bg.width=innerWidth, h=bg.height=innerHeight, rnd=generator(6502);
  for(let i=0;i<w*h/580;i++){
    let x=rnd()*w,y=rnd()*h,r=.24+rnd()**6*.84;
    ctx.fillStyle='rgba(233,239,255,'+(.18+rnd()*.68)+')';
    ctx.beginPath();
    ctx.arc(x,y,r,0,7);
    ctx.fill();
    if(r>1.05){
      ctx.fillStyle='#ffeed92e';
      ctx.fillRect(x-4,y-.5,8,1);
      ctx.fillRect(x-.5,y-4,1,8);
    }
  }
}
sky();
addEventListener('resize',sky);
