import {prism,presetFor} from './render.js'
const ru=new URLSearchParams(location.search).get('lang')==='ru'
if(ru){
  document.documentElement.lang='ru'
  document.title='Prism — Галерея'
  document.querySelectorAll('[data-ru]').forEach(el=>{el.textContent=el.dataset.ru})
  const lang=document.querySelector('#language')
  lang.textContent='EN'
  lang.href='gallery.html'
  document.querySelector('#gallery').href='./?lang=ru'
  document.querySelector('#back').href='../../ru/#work'
}
const names=ru?['Сумерки','Ледник','Спираль','Лава','Ртуть','Затмение']:['Twilight','Glacier','Helix','Lava','Mercury','Eclipse']
const tile=document.createElement('canvas')
tile.width=760
tile.height=475
const state={}
const paint=prism(tile,state,true)
names.forEach((name,id)=>{
  const link=document.createElement('a')
  link.href='./?design='+id+(ru?'&lang=ru':'')
  Object.assign(state,presetFor(id))
  paint()
  const image=document.createElement('img')
  image.alt=''
  image.src=tile.toDataURL('image/webp',.94)
  link.append(image,name+' ↗')
  document.querySelector('#presets').append(link)
})
