'use strict';
const $ = selector => document.querySelector(selector);
const page = document.body.dataset.page;
const ru = new URLSearchParams(location.search).get('lang') === 'ru';
const t = (en, rus) => ru ? rus : en;
const url = name => name + '.html' + t('', '?lang=ru');
const pages = { index: t('Studio','Студия'), mockups: t('Mockups','Мокапы'), library: t('Library','Библиотека') };
const fonts = ['Arial, sans-serif','Georgia, serif','Courier New, monospace','Times New Roman, serif'];
const colors = [
  ['#ed3a18','#fff0d6'], ['#d4eb5a','#172413'], ['#2826b7','#ebeaf7'],
  ['#381129','#ffb8cb'], ['#eee7db','#192e27'], ['#171717','#f7f6f1']
];
const samples = [
  {name:'Orra', count:16, twist:36, form:0, font:0, bg:colors[0][0], ink:colors[0][1]},
  {name:'Alder', count:8, twist:14, form:2, font:1, bg:colors[4][0], ink:colors[4][1]},
  {name:'AXIS', count:28, twist:-20, form:1, font:2, bg:colors[2][0], ink:colors[2][1]},
  {name:'Muse', count:10, twist:18, form:3, font:3, bg:colors[3][0], ink:colors[3][1]}
];
const bounds = {count:[4,32], twist:[-60,60], form:[0,3], font:[0,3]};
function valid(d) {
  return d && typeof d.name === 'string' && d.name.length <= 20 &&
    [d.bg,d.ink].every(c => typeof c === 'string' && /^#[\da-f]{6}$/i.test(c)) &&
    Object.entries(bounds).every(([key,[lo,hi]]) => Number.isInteger(d[key]) && d[key]>=lo && d[key]<=hi);
}
function read(key) {
  try { return JSON.parse(localStorage.getItem('glyph-v1-' + key)); }
  catch { return null; }
}
let timer;
function notify(msg) {
  clearTimeout(timer);
  $('#notice').textContent = msg;
  timer = setTimeout(() => { $('#notice').textContent = ''; }, 2500);
}
function store(key, value) {
  try { localStorage.setItem('glyph-v1-' + key, JSON.stringify(value)); return true; }
  catch { notify(t('Enable browser storage to save.','Разрешите сохранение данных в браузере.')); return false; }
}
const draft = read('draft');
let design = valid(draft) ? draft : {...samples[0]};
function getLibrary() {
  const saved = read('library');
  return Array.isArray(saved) ? saved.filter(valid) : [];
}
const escapeText = str => str.replace(/[\u0000-\u001f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const nameOf = d => d.name.trim() || t('Untitled','Без имени');

// A petal follows a twisted radius. Its width scales with the sector angle.
function mark(d, color = d.ink) {
  const point = (r, offset) => {
    const a = (d.twist * (r-19)/79 + offset * 360/d.count) * Math.PI/180;
    return (r*Math.sin(a)).toFixed(2)+' '+(-r*Math.cos(a)).toFixed(2);
  };
  const path = [
    `M${point(19,0)} Q${point(51,-.26)} ${point(98,0)} L${point(98,.62)} Q${point(65,.78)} ${point(19,.12)}Z`,
    `M${point(38,0)} L${point(98,0)} L${point(98,.45)} L${point(38,.45)}Z`,
    `M0 0 Q${point(78,-.72)} ${point(98,0)} Q${point(78,.72)} 0 0Z`,
    `M${point(16,0)} C${point(98,-.84)} ${point(117,.67)} ${point(66,.42)} Q${point(41,.24)} ${point(16,0)}Z`
  ][d.form];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-101 -101 202 202" fill="${color}" aria-hidden="true">${Array.from({length:d.count},(_,i) => `<path transform="rotate(${i*360/d.count})" d="${path}"/>`).join('')}</svg>`;
}
const context = document.createElement('canvas').getContext('2d');
function signature(d, background = false, symbol = false) {
  const text = nameOf(d);
  const family = fonts[d.font];
  const style = d.font === 3 ? 'italic' : 'normal';
  const weight = [700,400,700,400][d.font];
  context.font = `${style} ${weight} 100px ${family}`;
  const width = Math.max(100, context.measureText(text).width - (text.length-1)*5);
  const k = Math.min(1, 485/width);
  const left = (680-144-width*k)/2;
  const w = symbol ? 200 : 680;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 200" width="${w*3}" height="600" role="img" aria-label="${escapeText(text)}">
    ${background ? '<rect width="100%" height="100%" fill="'+d.bg+'"/>' : ''}
    <g transform="translate(${symbol ? 100 : left+60} 100) scale(${symbol ? .87 : .60})">${mark(d).replace('viewBox=', 'x="-101" y="-101" width="202" height="202" viewBox=')}</g>
    ${symbol ? '' : `<text fill="${d.ink}" x="0" y="0" transform="translate(${left+137} ${100+34*k}) scale(${k})" font-family="${family}" font-style="${style}" font-size="100" font-weight="${weight}" letter-spacing="-5">${escapeText(text)}</text>`}
  </svg>`;
}

const scenes = [t('Business cards','Визитки'),t('Packaging','Упаковка'),t('Posters','Плакаты')];
function scene(i,d) {
  const logotype = signature(d);
  const glyph = mark(d);
  const inverse = {...d, ink:d.bg, bg:d.ink};
  const edition = t('Series','Серия')+' 01 &nbsp; / &nbsp; 26';
  const art = [
    `<div class="card reverse">${mark(inverse)}<small>${edition}</small></div>
     <div class="card front">${logotype}</div>`,
    `<div class="box"><div class="lid"></div><div class="side"><i></i></div>
      <div class="face">${signature(inverse)}${mark(inverse)}<small>${edition} &nbsp; · &nbsp; 100 g</small></div></div>`,
    `<div class="sheet one">${logotype}${glyph}<small>${edition}</small></div>
     <div class="sheet two">${signature(inverse)}${mark(inverse)}<small>${edition}</small></div>`
  ][i];
  return `<div aria-hidden="true" class="scene s${i}" style="--paper:${d.bg};--ink:${d.ink}"><div class="stage">${art}</div></div>`;
}

document.documentElement.lang = t('en','ru');
document.title = pages[page] + ' · GLYPH';
$('header').innerHTML = `
  <div class="home"><a class="back" aria-label="${t('Back to portfolio','В портфолио')}" href="../../${t('','ru/')}#index">←</a>
  <a class="brand" href="${url('index')}">${mark(samples[2],'currentColor')}GLYPH</a></div>
  <nav>${Object.entries(pages).map(([id,label])=>`<a href="${url(id)}" ${page===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
  <div class="actions"><a href="${page}.html${t('?lang=ru','')}" lang="${t('ru','en')}">${t('RU','EN')}</a>
  <button class="primary" id="save">${t('Save','Сохранить')} ＋</button></div>`;
$('#save').onclick = () => {
  const saved = getLibrary();
  if (saved.some(d=>JSON.stringify(d)===JSON.stringify(design))) {
    notify(t('Already in library','Уже в библиотеке'));
    return;
  }
  if (store('library',[design,...saved])) {
    notify(t('Saved to library','Сохранено в библиотеке'));
    if (page==='library') library();
  }
};

function range(id,label) {
  return `<label class="range">${label}<input type="range" id="${id}" min="${bounds[id][0]}" max="${bounds[id][1]}" value="${design[id]}"><output for="${id}"></output></label>`;
}
function studio() {
  const forms = [t('Spiral','Спираль'),t('Rays','Лучи'),t('Leaf','Лист'),t('Bloom','Цветок')];
  $('main').innerHTML = `
    <section class="canvas" aria-label="${t('Identity preview','Предпросмотр')}">
      <div class="proof"><div id="art"></div>
        <div class="proof-nav"><button id="full">${t('Logo','Логотип')}</button><button id="symbol">${t('Mark','Знак')}</button></div>
        <a href="${url('mockups')}">${pages.mockups} ↗</a>
      </div>
    </section>
    <aside><div class="title"><h1>${t('Identity','Айдентика')}</h1><button id="shuffle">⤨ &nbsp;${t('Shuffle','Случайно')}</button></div>
      <label>${t('Brand name','Название')}<input id="name" type="text" maxlength="20" value="${escapeText(design.name)}" autocomplete="off"></label>
      <fieldset><legend>${t('Typeface','Шрифт')}</legend>
        <div class="row">${fonts.map((f,i)=>`<button data-font="${i}" aria-label="${f.split(',')[0]}" style="font-family:${f}">${t('Aa','Аа')}</button>`).join('')}</div>
      </fieldset>
      <fieldset><legend>${t('Geometry','Геометрия')}</legend>
        <div class="row">${forms.map((label,i)=>`<button data-form="${i}" aria-label="${label}">${mark({...samples[0],form:i,count:12,twist:18},'currentColor')}</button>`).join('')}</div>
        ${range('count',t('Repeat','Повторы'))}${range('twist',t('Twist','Изгиб'))}
      </fieldset>
      <fieldset><legend>${t('Palette','Палитра')}</legend>
        <div class="row">${colors.map(([a,b],i)=>`<button class="chip" data-color="${i}" aria-label="${t('Palette','Палитра')} ${i+1}" style="background:linear-gradient(120deg,${a} 54%,${b} 55%)"></button>`).join('')}</div>
        <div class="inks"><label><input id="bg" type="color" aria-label="${t('Paper','Фон')}"><span></span></label>
        <button id="swap" aria-label="${t('Swap colors','Поменять цвета местами')}">⇄</button>
        <label><input id="ink" type="color" aria-label="${t('Ink','Знак')}"><span></span></label></div>
      </fieldset>
      <label class="check"><input type="checkbox" id="transparent">${t('Transparent background','Прозрачный фон')}</label>
      <div class="row"><button id="svg">SVG ↓</button><button id="png" class="primary">PNG ↓</button></div>
    </aside>
    <div class="tiles"></div>`;
  let symbol = false;
  function paint() {
    $('#art').innerHTML = signature(design,false,symbol);
    $('.proof').style.background = design.bg;
    $('.proof').style.color = design.ink;
    $('#full').setAttribute('aria-pressed',!symbol);
    $('#symbol').setAttribute('aria-pressed',symbol);
    for(const key of ['count','twist','bg','ink']) {
      const field = $('#'+key);
      field.value = design[key];
      field.nextElementSibling.textContent = String(design[key]).toUpperCase()+(key==='twist'?'°':'');
    }
    for(const key of ['font','form','color']) {
      document.querySelectorAll('[data-'+key+']').forEach((el,i) => {
        const active = key==='color' ? colors[i].join('')===design.bg+design.ink : i===design[key];
        el.setAttribute('aria-pressed',active);
      });
    }
    $('.tiles').innerHTML = [0,1].map(i=>`<a href="${url('mockups')}#${i}" aria-label="${scenes[i]}">${scene(i,design)}</a>`).join('');
  }
  function change(patch) {
    Object.assign(design,patch);
    paint();
    store('draft',design);
  }
  for(const key of ['name','count','twist','bg','ink']) {
    $('#'+key).oninput = e => change({[key]:bounds[key] ? +e.target.value : e.target.value});
  }
  for(const key of ['font','form','color']) {
    document.querySelectorAll('[data-'+key+']').forEach((el,i) => {
      el.onclick = () => change(key==='color' ? {bg:colors[i][0],ink:colors[i][1]} : {[key]:i});
    });
  }
  $('#swap').onclick = () => change({bg:design.ink,ink:design.bg});
  $('#full').onclick = () => { symbol=false; paint(); };
  $('#symbol').onclick = () => { symbol=true; paint(); };
  $('#shuffle').onclick = () => {
    const random = n => Math.floor(Math.random()*n);
    const [bg,ink] = colors[random(colors.length)];
    change({bg,ink,count:6+random(24),twist:random(101)-50,font:random(4),form:random(4)});
  };
  for (const format of ['svg','png']) $('#'+format).onclick = () => download(format,symbol);
  paint();
}

async function download(format,symbol) {
  const blob = new Blob([signature(design,!$('#transparent').checked,symbol)],{type:'image/svg+xml;charset=utf-8'});
  const src = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.download = 'glyph-'+(symbol?'mark':'logo')+'.'+format;
  try {
    a.href = src;
    if(format==='png') {
      const img = new Image();
      img.src = src;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img,0,0);
      a.href = canvas.toDataURL('image/png');
    }
    a.click();
  } catch {
    notify(t('Could not export. Try SVG.','Ошибка экспорта. Попробуйте SVG.'));
  } finally { setTimeout(()=>URL.revokeObjectURL(src),10000); }
}

function mockups() {
  const i = ['#0','#1','#2'].indexOf(location.hash);
  const current = i < 0 ? 0 : i;
  $('main').innerHTML = `<div class="exhibit">${scene(current,design)}</div>
  <div class="rail"><h1>${escapeText(nameOf(design))}</h1>
    ${scenes.map((label,j)=>`<a href="#${j}" ${current===j?'aria-current="true"':''}>${label}</a>`).join('')}
    <a class="edit" href="${url('index')}">${t('Edit','Изменить')} ↗</a></div>`;
  $('header .actions a').hash = location.hash;
}

function library() {
  const saved = getLibrary();
  const tile = (d,i,removable) => `<article>
    <button class="open" data-design="${i}" style="background:${d.bg}">${signature(d)}</button>
    <div><button data-design="${i}">${escapeText(nameOf(d))} ↗</button>
    ${removable ? `<button data-remove="${i}">${t('Remove','Убрать')}</button>` : ''}</div>
    </article>`;
  $('main').innerHTML = `<h1>${t('Your library','Библиотека')} <sup>${saved.length}</sup></h1>
    <p>${t('Saved on this browser. Open a version to edit it in the studio.','Версии хранятся в этом браузере. Откройте любую для работы в студии.')}</p>
    <section>${saved.map((d,i)=>tile(d,i,true)).join('')}
    <a href="${url('index')}" class="resume">＋ ${t('Continue in studio','Вернуться в студию')}</a></section>
    <h2>${t('Starting points','Готовые стили')}</h2>
    <section>${samples.map((d,i)=>tile(d,i+saved.length,false)).join('')}</section>`;
  document.querySelectorAll('[data-design]').forEach(button => {
    button.onclick = () => {
      if(store('draft',[...saved,...samples][+button.dataset.design])) location.href = url('index');
    };
  });
  document.querySelectorAll('[data-remove]').forEach(button => {
    button.onclick = () => {
      if(!confirm(t('Remove this version?','Убрать эту версию?'))) return;
      const item = JSON.stringify(saved[+button.dataset.remove]);
      if(store('library',getLibrary().filter(d=>JSON.stringify(d)!==item))) library();
    };
  });
}

if (page==='index') studio();
if (page==='mockups') {
  mockups();
  window.addEventListener('hashchange',mockups);
}
if (page==='library') library();
window.addEventListener('pageshow', event => { if(event.persisted) location.reload(); });
