const root = document.querySelector('#site-studio')
const standalone = document.body.classList.contains('atelier')
if (standalone) document.documentElement.lang=new URLSearchParams(location.search).get('lang')==='ru'?'ru':'en'
const ru = document.documentElement.lang==='ru'
const t = (en,rus) => ru?rus:en
if (standalone) {
  document.querySelector('.back').textContent=t('Back to work','К проектам')
  document.querySelectorAll('.studio-top a').forEach(el=>{el.href=ru?'../../ru/#work':'../../#work'})
}
const presets = [
  {name:'Altura',tag:t('Architecture','Архитектура'),image:'house',headline:t('Space shaped by light','Дом, полный света'),
    about:t('Private homes and interiors shaped around natural light, local materials and the way you live.','Проектируем частные дома и интерьеры. Учитываем естественный свет, местные материалы и привычки будущих жильцов.'),tone:0,layout:0,font:1},
  {name:'La Miette',tag:t('Bakery','Пекарня'),image:'bakery',headline:t('Baked at dawn','Свежая выпечка к завтраку'),
    about:t('Our croissants are rolled by hand and baked in small batches. Fresh from the oven every day at 8 am.','Вручную раскатываем слоёное тесто и выпекаем круассаны небольшими партиями. Первая партия готова каждый день к восьми утра.'),tone:2,layout:1,font:1},
  {name:'Phase',tag:t('Design studio','Дизайн-студия'),image:'chrome-660',headline:t('Objects in motion','Дизайн в движении'),
    about:t('We create moving identities, product films and interactive 3D experiences for independent brands.','Создаём айдентику, продуктовые ролики и интерактивные 3D-сцены для независимых брендов.'),tone:3,layout:2,font:0}
]
const layouts = [t('Split','Рядом'),t('Cover','Фон'),t('Center','Центр')]
const fonts = [t('Sans','Гротеск'),t('Serif','Антиква'),t('Mono','Моно')]
const tones = [
  ['#f2eee4','#322f25',t('Ivory','Слоновая кость')],['#151716','#f5f4ed',t('Ink','Графит')],
  ['#772218','#ffecca',t('Merlot','Вино')],['#2445ea','#fff',t('Cobalt','Кобальт')],['#d2ee98','#1d341e',t('Lime','Лайм')]
]
const button = (text,key,index)=>`<button type="button" data-${key}="${index}" aria-pressed="false">${text}</button>`
const control = (label,key,items)=>`<fieldset><legend>${label}</legend><div class="st-choice">${items.map((s,i)=>button(s,key,i)).join('')}</div></fieldset>`
const icon = d=>`<svg width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
root.innerHTML=`
<div class="st-tools" tabindex="-1">
  <div class="st-device">
    <button data-device="wide" aria-label="${t('Desktop','Компьютер')}" aria-pressed="true">${icon('<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>')}</button>
    <button data-device="phone" aria-label="${t('Phone','Телефон')}" aria-pressed="false">${icon('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 19h4"/>')}</button>
  </div>
  <button class="st-reset">${t('Reset','Сбросить')}</button>
  <button class="st-copy">${t('Copy brief','Скопировать бриф')}</button>
  <button class="st-download">${icon('<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>')} HTML</button>
</div>
<div class="st-stage">
  <div class="st-case">
    <div class="st-site">
      <div class="st-art"><img alt="" loading="lazy"></div>
      <div class="st-mast"><strong></strong><small></small></div>
      <div class="st-body">
        <h3></h3>
        <details><summary>${t('Learn more','Подробнее')} ${icon('<path d="M3 12h18m-8-8 8 8-8 8"/>')}</summary><p></p></details>
      </div>
    </div>
  </div>
</div>
<div class="st-editor">
  <label>${t('Template','Шаблон')}<select id="st-preset">${presets.map((p,i)=>`<option value="${i}">${p.tag}</option>`).join('')}</select></label>
  <label>${t('Brand','Название')}<input type="text" id="st-brand" maxlength="24" autocomplete="off"></label>
  <label>${t('Headline','Заголовок')}<textarea id="st-title" rows="2" maxlength="56"></textarea></label>
  ${control(t('Layout','Композиция'),'layout',layouts)}
  ${control(t('Type','Шрифт'),'font',fonts)}
  <fieldset><legend>${t('Color','Палитра')}</legend><div class="st-tones">
    ${tones.map(([bg,fg,label],i)=>`<button data-theme="${i}" style="background:linear-gradient(135deg,${bg} 60%,${fg} 60%)" aria-label="${label}" title="${label}" aria-pressed="false"></button>`).join('')}
  </div></fieldset>
  <details class="st-more"><summary>${t('Business, image and intro','Сфера, фото и описание')}</summary>
    <label>${t('Your business','Сфера бизнеса')}<input id="st-tag" maxlength="24" autocomplete="off"></label>
    <label>${t('Description','Описание')}<textarea id="st-about" rows="4" maxlength="240"></textarea></label>
    <label>${t('Your image, up to 6 MB','Своё фото до 6 МБ')}<input id="st-upload" type="file" accept="image/png,image/jpeg,image/webp"></label>
    <button class="st-default">${t('Use original photo','Вернуть исходное фото')}</button>
  </details>
  <button class="st-preview">${t('View design','Посмотреть макет')} ↑</button>
</div>
<div class="st-contact">
  <span>${t('Opens an email draft with your brief. Photos stay on your device.','Откроется черновик письма с описанием макета. Фото останется у вас.')}</span>
  <a>${t('Discuss this design','Обсудить макет')} ↗</a>
</div>
<span role="status" class="st-notice"></span>
<textarea readonly hidden class="st-manual" aria-label="${t('Brief','Бриф')}"></textarea>`

const get = sel=>root.querySelector(sel)
const scene=get('.st-site'), preview=get('.st-case'), art=get('.st-art img')
const brand=get('#st-brand'), headline=get('#st-title'), intro=get('#st-about'), upload=get('#st-upload')
const category=get('#st-tag')
const settings={layout:0,font:0,theme:0}
let preset,custom,noticeTimer,job=0
function notice(text){
  clearTimeout(noticeTimer)
  get('.st-notice').textContent=text
  noticeTimer=setTimeout(()=>{get('.st-notice').textContent=''},4000)
}
function render(){
  const [bg,ink]=tones[settings.theme]
  scene.style.setProperty('--paper',bg)
  scene.style.setProperty('--type',ink)
  scene.dataset.layout=settings.layout
  scene.dataset.font=settings.font
  scene.classList.toggle('cutout',!custom && preset.image==='chrome-660')
  scene.querySelector('strong').textContent=brand.value.trim()||preset.name
  scene.querySelector('small').textContent=category.value.trim()||preset.tag
  const heading=headline.value.trim()||preset.headline
  scene.querySelector('h3').textContent=heading
  scene.classList.toggle('st-long',heading.length>24)
  scene.querySelector('p').textContent=intro.value.trim()||preset.about
  for(const key of Object.keys(settings)) {
    root.querySelectorAll('[data-'+key+']').forEach(item=>{
      if(item.tagName==='BUTTON') item.setAttribute('aria-pressed',String(+item.dataset[key]===settings[key]))
    })
  }
  get('.st-manual').hidden=true
  const subject=t('Website design','Дизайн сайта')
  const body=designBrief().replace(/[\uD800-\uDFFF]/gu,'�')
  get('.st-contact a').href='mailto:iifraiziid@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
}
function original(){
  job++
  get('.st-download').disabled=false
  custom=null
  upload.value=''
  art.src=new URL(preset.image+'.webp',import.meta.url).href
  render()
}
function selectPreset(keepBrand=false) {
  const personal=keepBrand && brand.value.trim()!==preset?.name
  preset=presets[+get('#st-preset').value]
  if (!personal) brand.value=preset.name
  category.value=preset.tag
  headline.value=preset.headline
  intro.value=preset.about
  scene.querySelector('details').open=false
  Object.assign(settings,{layout:preset.layout,font:preset.font,theme:preset.tone})
  original()
}
function device(mode) {
  preview.classList.toggle('st-phone',mode==='phone')
  preview.classList.toggle('st-wide',mode==='wide')
  root.querySelectorAll('[data-device]').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.device===mode)))
}
get('#st-preset').addEventListener('change',()=>selectPreset(true))
for(const item of [brand,headline,intro,category]) item.addEventListener('input',render)
get('.st-reset').addEventListener('click',()=>{
  get('#st-preset').value='0'
  device('wide')
  selectPreset()
  get('.st-more').open=false
})
get('.st-default').addEventListener('click',original)
get('.st-preview').addEventListener('click',()=>{
  const tools=get('.st-tools')
  tools.focus({preventScroll:true})
  tools.scrollIntoView({block:'start'})
})
root.addEventListener('click',event=>{
  const btn=event.target.closest('button')
  if(!btn) return
  if (btn.dataset.device) device(btn.dataset.device)
  for(const key of Object.keys(settings)) if(key in btn.dataset){
    settings[key]=Number(btn.dataset[key])
    render()
  }
})
function asData(blob){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=()=>reject(reader.error)
    reader.readAsDataURL(blob)
  })
}
upload.addEventListener('change',async()=>{
  const file=upload.files[0]
  if(!file) return
  const ticket=++job
  get('.st-download').disabled=true
  try {
    if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>6*1024*1024) throw Error()
    // Export only rendered pixels. Discard the original file and its metadata.
    const img=await createImageBitmap(file)
    if(ticket!==job) { img.close();return }
    const c=document.createElement('canvas')
    const scale=Math.min(1,1920/Math.max(img.width,img.height))
    c.width=Math.max(1,Math.round(img.width*scale))
    c.height=Math.max(1,Math.round(img.height*scale))
    const ctx=c.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(img,0,0,c.width,c.height)
    img.close()
    custom=c.toDataURL('image/webp',.9)
    art.src=custom
    render()
  } catch {
    if (ticket!==job) return
    upload.value=''
    notice(t('Choose a valid JPG, PNG or WebP under 6 MB.','Выберите JPG, PNG или WebP до 6 МБ.'))
    get('.st-tools').scrollIntoView({block:'start'})
  } finally {
    if(ticket===job) get('.st-download').disabled=false
  }
})
function designBrief(){
  const parts=[scene.querySelector('strong').textContent,scene.querySelector('small').textContent,scene.querySelector('h3').textContent,layouts[settings.layout],fonts[settings.font],tones[settings.theme].slice(0,2).join(' / '),scene.querySelector('p').textContent]
  return t('Website brief','Макет сайта')+' — '+parts.join('\n')
}
get('.st-copy').addEventListener('click',async()=>{
  const brief=designBrief()
  try {
    await navigator.clipboard.writeText(brief)
    notice(t('Brief copied','Бриф скопирован'))
  } catch {
    const field=get('.st-manual')
    field.value=brief
    field.hidden=false
    field.select()
    notice(t('Copy the selected brief.','Скопируйте выделенный бриф.'))
  }
})
get('.st-download').addEventListener('click',async event=>{
  const btn=event.currentTarget
  const ticket=job
  btn.disabled=true
  try {
    const copy=preview.cloneNode(true)
    copy.classList.remove('st-phone','st-wide')
    copy.querySelector('details').open=false
    const picture=copy.querySelector('img')
    if (!picture.src.startsWith('data:')) {
      const response=await fetch(picture.src)
      if(!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw Error()
      picture.src=await asData(await response.blob())
    }
    picture.removeAttribute('loading')
    const css=await fetch(new URL('./mockup.css',import.meta.url))
    if(!css.ok) throw Error()
    const html=`<!doctype html><html lang="${ru?'ru':'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${copy.querySelector('strong').innerHTML}</title><style>body{margin:0}${await css.text()}</style></head><body>${copy.outerHTML}</body></html>`
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
    link.download='site-studio.html'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  } catch {
    notice(t('Download failed. Reload the page and try again.','Не удалось скачать макет. Обновите страницу и повторите.'))
  } finally {if(ticket===job) btn.disabled=false}
})
device(window.innerWidth<=610?'phone':'wide')
selectPreset()
