const page = document.body.dataset.page
const query = new URLSearchParams(location.search)
const ru = query.get('lang') === 'ru'
const t = (en, rus) => ru ? rus : en
document.documentElement.lang = t('en','ru')
const pages = {index:t('Pizzeria','Пиццерия'),menu:t('Menu','Меню'),build:t('Build your own','Своя пицца'),cart:t('Bag','Корзина'),status:t('Order status','Статус заказа')}
document.title = 'FORNO — '+ pages[page]
const $ = s => document.querySelector(s)
const money = x => '€'+x
const pizzas = [
  ['pepperoni',t('Pepperoni','Пепперони'),14,t('Spicy salami, tomato, mozzarella, oregano','Острая салями, томаты, моцарелла, орегано')],
  ['margherita',t('Margherita','Маргарита'),11,t('Tomato, fior di latte, basil, olive oil','Томаты, моцарелла, базилик, оливковое масло')],
  ['funghi',t('Funghi','Фунги'),13,t('Mushrooms, cream, mozzarella, thyme','Шампиньоны, сливки, моцарелла, тимьян')],
  ['pesto',t('Pesto','Песто'),15,t('Basil pesto, cherry tomatoes, mozzarella, pine nuts','Песто, черри, моцарелла, кедровые орехи')]
]
const extras = [[t('Black olives','Маслины'),1],[t('Red onion','Красный лук'),1],[t('Extra mozzarella','Больше сыра'),2]]
const pic = i => `<img class="pizza" src="${pizzas[i][0]}.webp" alt="${pizzas[i][1]}" width="640" height="640">`
const go = (dest,params={}) => {
  const search = new URLSearchParams(params)
  if(ru) search.set('lang','ru')
  return dest+'.html'+(search.size?'?'+search:'')
}
const langLink = () => {
  const u = new URL(location.href)
  if(ru) u.searchParams.delete('lang')
  else u.searchParams.set('lang','ru')
  $('#lang').href = u.href
}
const main = $('main')
const mascot = '<img class="mascot" alt="" src="slice.svg">'
const logo = '<img class="logo" src="forno.svg" alt="FORNO">'
const size = n => n+t(' cm',' см')
const qty = rows => rows.reduce((a,b)=>a+b.count,0)
const unit = r => pizzas[r.base][2]+(r.cm===36?4:0)+r.extra.reduce((a,i)=>a+extras[i][1],0)
const total = rows => rows.reduce((a,r)=>a+unit(r)*r.count,0)
const validRows = rows => Array.isArray(rows) && rows.every(r=>r && Number.isInteger(r.base) && pizzas[r.base] && [30,36].includes(r.cm) && Array.isArray(r.extra) && r.extra.every(i=>Number.isInteger(i)&&extras[i]) && Number.isSafeInteger(r.count) && r.count>0)
const key = 'forno-v1'
function read(){
  try{
    const data = JSON.parse(localStorage.getItem(key))
    if(validRows(data?.bag) && (!data.order || validRows(data.order.items) && Number.isSafeInteger(data.order.start) && [20,40,60].includes(data.order.wait))) return data
  }catch{}
  return {bag:[]}
}
let state = read()
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{
    alert(t('Enable local storage to save your bag.','Разрешите локальное хранение для сохранения корзины.'))
    state=read()
    return false
  }
  $('#count').textContent=qty(state.bag)
  return true
}
function add(r){
  const found=state.bag.find(x=>r.base===x.base && r.cm===x.cm && r.extra.join()===x.extra.join())
  if(found) found.count++
  else state.bag.push({...r,count:1})
  return save()
}
const portfolio=t('../../#index','../../ru/#index')
const nav = name => `<a ${page===name?'aria-current="page"':''} href="${go(name)}">${pages[name]}</a>`
$('header').innerHTML=`
  <a class="home" href="${go('index')}">${page==='index'?'<span>✳ '+pages.index+'</span>':logo}</a>
  <nav>${nav('menu')}${nav('build')}${state.order ? nav('status'):''}</nav>
  <a id="lang">${t('RU','EN')}</a>
  <a class="btn bag" href="${go('cart')}">${pages.cart} <b id="count">${qty(state.bag)}</b></a>`
langLink()
$('footer').innerHTML=`<a href="${portfolio}">↖ ${t('Portfolio','Портфолио')}</a><span>FORNO ✳ Milano</span><a href="${go('menu')}">${pages.menu} ↑</a>`
window.addEventListener('pageshow',e=>{ if(e.persisted) location.reload() })
window.addEventListener('storage',e=>{if(e.key===key)location.reload()})

function home(){
  main.innerHTML=`
    <section class="poster">
      <h1>${logo}</h1>
      <div class="buddy">${mascot}<em>Buon appetito!</em></div>
      <div class="feature"></div>
      <div class="intro">
        <h2>${t('Straight<br> from the<br> oven.','Сразу<br> из печи.')}</h2>
        <p>${t('48-hour dough. Wood fire.<br> Pick up in 20 minutes.','Тесто зреет 48 часов.<br> Самовывоз за 20 минут.')}</p>
        <a class="btn" href="${go('menu')}">${t('See menu','К меню')} ↗</a>
      </div>
    </section>
    <div class="switcher">
      <button aria-label="${t('Previous pizza','Предыдущая пицца')}">←</button>
      <a aria-live="polite"></a>
      <button aria-label="${t('Next pizza','Следующая пицца')}">→</button>
    </div>
    <section class="banner">${mascot}<h2>${t('Make it yours.','Собери свою.')}</h2><a class="btn" href="${go('build')}">${pages.build} ↗</a></section>`
  let i=Math.max(0,pizzas.findIndex(p=>p[0]===query.get('pizza')))
  function rotate(delta){
    i=(i+delta+pizzas.length)%pizzas.length
    $('.feature').innerHTML=`${pic(i)}<div class="seal"><small>${size(30)}</small>${money(pizzas[i][2])}</div>`
    $('.switcher a').textContent=pizzas[i][1]+' ↗'
    $('.switcher a').href=go('build',{base:i})
    if(delta){
      history.replaceState(null,'',go('index',{pizza:pizzas[i][0]}))
      langLink()
    }
  }
  $('.switcher button:first-child').onclick=()=>rotate(-1)
  $('.switcher button:last-child').onclick=()=>rotate(1)
  rotate(0)
}

function menu(){
  main.innerHTML=`
    <div class="title"><h1>${t('Our menu','Меню')}</h1>${mascot}</div>
    <div class="catalog">${pizzas.map(([slug,name,price,desc],i)=>`
      <article>
        <a href="${go('build',{base:i})}">${pic(i)}</a>
        <div><small>№ 0${i+1} ✳ ${size(30)}</small><h2>${name}</h2>
          <p>${desc}</p>
          <button class="btn" data-add="${i}">+ ${t('Add','В корзину')} · ${money(price)}</button>
          <a class="edit" href="${go('build',{base:i})}">${t('Customize','Изменить')} ↗</a>
        </div>
      </article>`).join('')}</div>
    <div id="toast" role="status"></div>`
  let timer
  main.querySelectorAll('[data-add]').forEach(btn=>btn.onclick=()=>{
    const base=Number(btn.dataset.add)
    if(!add({base,cm:30,extra:[]}))return
    $('#toast').innerHTML=`<a href="${go('cart')}">✓ ${pizzas[base][1]} · ${pages.cart} (${qty(state.bag)}) →</a>`
    clearTimeout(timer)
    timer=setTimeout(()=>$('#toast').replaceChildren(),2700)
  })
}

function toppings(selection){
  return selection.map(i=>Array.from({length:9},(_,j)=>{
    const a=2.4*j+2.1*i
    const radius=9+j*3
    return `<i class="extra x${i}" style="left:${50+radius*Math.cos(a)}%;top:${50+radius*Math.sin(a)}%;transform:translate(-50%,-50%) rotate(${a}rad)"></i>`
  }).join('')).join('')
}
function build(){
  const init=pizzas.findIndex((p,i)=>String(i)===query.get('base'))
  const row={base:Math.max(init,0),cm:query.get('cm')==='36'?36:30,extra:extras.map((_,i)=>i).filter(i=>(query.get('extra')||'').split(',').includes(String(i)))}
  const choice=(name,id,label,checked)=>`<label><input type="${name==='extra'?'checkbox':'radio'}" name="${name}" value="${id}" ${checked?'checked':''}><span>${label}</span></label>`
  main.innerHTML=`<section class="split builder">
    <div class="preview"></div>
    <div class="panel">
      <h1>${pages.build}</h1>
      <fieldset><legend>01 / ${t('Pizza','Пицца')}</legend>
        ${pizzas.map((p,i)=>choice('base',i,p[1],row.base===i)).join('')}
        <p id="desc"></p>
      </fieldset>
      <fieldset><legend>02 / ${t('Size','Размер')}</legend>
        ${[30,36].map(cm=>choice('cm',cm,size(cm)+(cm===36?' +€4':''),row.cm===cm)).join('')}
      </fieldset>
      <fieldset><legend>03 / ${t('Extras','Добавки')}</legend>
        ${extras.map(([name,price],i)=>choice('extra',i,name+' +€'+price,row.extra.includes(i))).join('')}
      </fieldset>
      <button id="submit" class="btn" aria-live="polite"></button>
    </div></section>`
  function update(){
    row.base=Number($('[name=base]:checked').value)
    row.cm=Number($('[name=cm]:checked').value)
    row.extra=[...main.querySelectorAll('[name=extra]:checked')].map(e=>Number(e.value))
    $('.preview').innerHTML=`<div class="size-${row.cm}">${pic(row.base)}${toppings(row.extra)}</div>`
    $('#desc').textContent=pizzas[row.base][3]
    $('#submit').textContent=t('Add to bag','В корзину')+' · '+money(unit(row))+' →'
    history.replaceState(null,'',go('build',row))
    langLink()
  }
  main.onchange=update
  $('#submit').onclick=()=>{if(add(row))location.href=go('cart')}
  update()
}
const note=t('Simulated order. No payment or order is sent.','Тестовый заказ. Без оплаты и отправки в пиццерию.')
function ticket(rows,editable){
  return rows.map((r,i)=>{
    const name=pizzas[r.base][1]
    return `<div class="line">${pic(r.base)}<div>
      <h3>${editable?'':r.count+' × '}${name}</h3>
      <p>${[size(r.cm),...r.extra.map(k=>extras[k][0])].join(' · ')}</p>
      ${editable?`<div class="counter"><button data-row="${i}" data-change="-1" aria-label="${t('Remove one','Убрать одну')} ${name}">−</button>
        ${r.count}
        <button data-row="${i}" data-change="1" aria-label="${t('Add one','Добавить одну')} ${name}">+</button></div>`:''}</div>
      <b>${money(unit(r)*r.count)}</b></div>`
  }).join('')+`<div class="total">${t('Total','Итого')}<strong>${money(total(rows))}</strong></div>`
}
function empty(text){
  main.innerHTML=`<section class="empty">${mascot}<h1>${text}</h1><a class="btn" href="${go('menu')}">${pages.menu} ↗</a></section>`
}
function cart(){
  if(!state.bag.length)return empty(t('Empty bag','Корзина пуста'))
  main.innerHTML=`<section class="split">
    <div><h1>${t('Your bag','Корзина')}</h1>
      <div id="rows"></div>
      <a class="edit" href="${go('menu')}">+ ${t('More pizza','Ещё пицца')}</a>
    </div>
    <div class="panel">
      <h2>${t('Pickup','Самовывоз')}</h2>
      <p>FORNO ✳ Via del Forno 8, Milano</p>
      <fieldset><legend>${t('Ready in','Будет готово через')}</legend>
        ${[20,40,60].map(n=>`<label><input type="radio" name="wait" value="${n}" ${n===Number(query.get('wait'))?'checked':''}><span>${n} ${t('min','мин')}</span></label>`).join('')}
      </fieldset>
      <p>${t('Pay at the counter. Show your order number when you arrive.','Оплата на кассе. При получении покажите номер заказа.')}</p>
      <button id="submit" class="btn">${t('Place order','Оформить заказ')} →</button>
      <p class="note">${note}</p>
    </div>
  </section>`
  if(!$('[name=wait]:checked'))$('[name=wait]').checked=true
  main.onchange=()=>{
    history.replaceState(null,'',go('cart',{wait:$('[name=wait]:checked').value}))
    langLink()
  }
  $('#rows').innerHTML=ticket(state.bag,true)
  $('#rows').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const index=Number(b.dataset.row)
    state.bag[index].count+=Number(b.dataset.change)
    if(!state.bag[index].count)state.bag.splice(index,1)
    if(!save())return
    if(!state.bag.length)return cart()
    $('#rows').innerHTML=ticket(state.bag,true)
    $(`[data-row="${Math.min(index,state.bag.length-1)}"][data-change="${b.dataset.change}"]`).focus({preventScroll:true})
  }
  $('#submit').onclick=()=>{
    if(!state.bag.length)return
    state.order={items:state.bag,start:Date.now(),wait:Number($('[name=wait]:checked').value)}
    state.bag=[]
    if(save()) location.href=go('status')
  }
}
function statusPage(){
  const o=state.order
  if(!o)return empty(t('No order yet','Пока нет заказа'))
  const end=o.start+o.wait*60000
  const steps=[t('Accepted','Принят'),t('Preparing','Готовим'),t('In the oven','В печи'),t('Ready','Готов')]
  const time=new Date(end).toLocaleTimeString('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'})
  main.innerHTML=`<section class="split">
    <div><small>${pages.status} / № ${String(o.start).slice(-4)}</small>
      <h1 id="eta" aria-live="polite"></h1>
      <p>${t('Pickup at','Самовывоз в')} ${time} · Via del Forno 8, Milano</p>
      <ol>${steps.map(step=>`<li>${step}</li>`).join('')}</ol>
      <p class="note">${note}</p>
      <a class="edit" href="${go('menu')}">${t('Back to menu','В меню')} ↗</a>
    </div><div class="panel">
      <h2>${t('Your order','Ваш заказ')}</h2>
      ${ticket(o.items,false)}
    </div></section>`
  function tick(){
    const left=Math.ceil((end-Date.now())/60000)
    const step=left<=0?3:left<=5?2:left<=15?1:0
    const text=step===3?t('Ready!','Готово!'):left+t(' min',' мин')
    if($('#eta').textContent===text)return
    $('#eta').textContent=text
    main.querySelectorAll('li').forEach((el,i)=>{
      el.classList.toggle('done',i<=step)
      el.setAttribute('aria-current',i===step?'step':'false')
    })
  }
  tick()
  setInterval(tick,1000)
}
const views={index:home,menu,build,cart,status:statusPage}
views[page]()
