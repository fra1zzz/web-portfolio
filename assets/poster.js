const ru = document.documentElement.lang === 'ru';
const lab = document.querySelector('#poster-lab');
const styles = ru ? ['Хром', 'Эхо', 'Виток'] : ['Chrome', 'Echo', 'Orbit'];
const palettes = [
  ['#254fff', '#f8faff', ru ? 'Кобальт' : 'Cobalt'],
  ['#161719', '#f1f3f6', ru ? 'Графит' : 'Graphite'],
  ['#d3fa4d', '#161719', ru ? 'Лайм' : 'Lime'],
  ['#ffc9df', '#710d36', ru ? 'Роза' : 'Rose'],
  ['#ff552d', '#170e0a', ru ? 'Киноварь' : 'Vermilion'],
];

const icons = [
  '<path d="M12 1C13.5 9 15 10.5 23 12 15 13.5 13.5 15 12 23 10.5 15 9 13.5 1 12 9 10.5 10.5 9 12 1Z"/>',
  '<path d="M2 7Q7 2 12 6T22 5M2 13Q7 8 12 12T22 11M2 19Q7 14 12 18T22 17"/>',
  '<ellipse cx="12" cy="12" rx="5" ry="11" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="5" ry="11" transform="rotate(-45 12 12)"/>',
];
const icon = content => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;

lab.innerHTML = `
  <div class="pl-stage">
    <canvas width="1080" height="1350" role="img"></canvas>
  </div>
  <div class="pl-editor">
    <h3>${ru ? 'Собери постер для своего бренда' : 'Make a poster for your brand'}</h3>
    <div>
      <label for="pl-name">${ru ? 'Название бренда' : 'Brand name'}</label>
      <div class="pl-text">
        <input id="pl-name" type="text" value="FRA1Z" placeholder="FRA1Z" maxlength="18" aria-describedby="pl-count"
          autocapitalize="off" autocomplete="off" spellcheck="false">
        <span id="pl-count"></span>
      </div>
    </div>
    <fieldset>
      <legend>${ru ? 'Стиль' : 'Style'}</legend>
      <div class="pl-styles">
        ${styles.map((name, i) => `<label>
          <input type="radio" name="pl-style" value="${i}" ${i === 0 ? 'checked' : ''}>
          <span>${icon(icons[i])}${name}</span>
        </label>`).join('')}
      </div>
    </fieldset>
    <fieldset>
      <legend>${ru ? 'Палитра' : 'Palette'}</legend>
      <div class="pl-colors">
        ${palettes.map(([, , name], i) => `<label title="${name}">
          <input type="radio" name="pl-color" value="${i}" aria-label="${name}" ${i === 0 ? 'checked' : ''}>
          <span></span>
        </label>`).join('')}
      </div>
    </fieldset>
    <div>
      <button type="button" disabled>
        ${icon('<path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/>')}
        ${ru ? 'Скачать PNG' : 'Download PNG'} <span>1080 × 1350</span>
      </button>
      <p role="status"></p>
    </div>
  </div>`;

lab.querySelectorAll('.pl-colors span').forEach((swatch, i) => {
  const [paper, ink] = palettes[i];
  swatch.style.background = `linear-gradient(135deg, ${paper} 64%, ${ink} 65%)`;
});

const canvas = lab.querySelector('canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const name = lab.querySelector('#pl-name');
const count = lab.querySelector('#pl-count');
const save = lab.querySelector('button');
const message = lab.querySelector('[role=status]');
const sculpture = new Image();
const { width, height } = canvas;

// Fit the ink bounds, including the accents and descenders of the actual name.
function title(c, word, top, maxHeight, stroke = false) {
  c.save();
  c.font = '800 300px Manrope, sans-serif';
  c.letterSpacing = '-12px';
  const m = c.measureText(word);
  const w = Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
  const h = Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
  const sx = Math.min((width - 88) / w, 2 * maxHeight / h);
  const sy = Math.min(maxHeight / h, Math.max(sx * 2.8, 0.6 * maxHeight / h));
  c.translate((width - w * sx) / 2, top + (maxHeight - h * sy) / 2);
  c.scale(sx, sy);
  if (stroke) {
    c.lineWidth = 10;
    c.lineJoin = 'round';
    c.strokeText(word, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  } else {
    c.fillText(word, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  }
  c.restore();
}

function chrome(word) {
  title(ctx, word, 44, 410);
  if (sculpture.complete && sculpture.naturalWidth) {
    ctx.drawImage(sculpture, -95, 162, 1270, 1270);
  }
}

// Repeat on a flat sheet, then bend single-pixel strips around a wave.
// Retain the buffer only after the visitor first selects Echo.
let flat;
function echo(word) {
  if (!flat) {
    const sheet = document.createElement('canvas');
    sheet.width = width;
    sheet.height = height + 400;
    flat = sheet.getContext('2d');
  }
  flat.clearRect(0, 0, width, flat.canvas.height);
  flat.fillStyle = flat.strokeStyle = ctx.fillStyle;
  for (let row = -4; row <= 4; row++) {
    title(flat, word, 785 + row * 200, 180, row % 3 !== 0);
  }
  for (let x = 0; x < width; x++) {
    const bend = 128 * Math.sin(x / width * Math.PI * 2 - 0.65);
    ctx.drawImage(flat.canvas, x, 200 + bend, 1, height, x, 0, 1, height);
  }
}

function orbit(word) {
  // A name always gives the same projection, even after changing the palette.
  let seed = 0;
  for (const char of word) seed = (seed * 31 + char.codePointAt(0)) % 997;
  const phase = seed / 997 * Math.PI * 2;
  ctx.lineWidth = 3.8;
  for (let i = 0; i < 112; i++) {
    const angle = i / 112 * Math.PI * 2;
    const wave = Math.sin(3 * angle + phase);
    const x = 540 + 248 * Math.cos(angle);
    const y = 492 + 202 * Math.sin(angle);
    ctx.beginPath();
    ctx.ellipse(x, y, 225 + 38 * wave, 85 + 50 * wave, angle * 2.5 + phase, 0, Math.PI * 2);
    ctx.stroke();
  }
  title(ctx, word, 991, 315);
}

function render() {
  const word = name.value.trim() || name.placeholder;
  const style = Number(lab.querySelector('[name=pl-style]:checked').value);
  const [paper, ink, color] = palettes[lab.querySelector('[name=pl-color]:checked').value];
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = ctx.strokeStyle = ink;
  [chrome, echo, orbit][style](word);
  canvas.setAttribute('aria-label', [word, styles[style], color].join(' · '));
  count.textContent = `${name.value.length}/${name.maxLength}`;
}

name.addEventListener('focus', () => name.select(), { once: true });
lab.addEventListener('input', render);
render();

// The full-size export image is only needed near the editor.
if ('IntersectionObserver' in window) {
  await new Promise(resolve => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        resolve();
      }
    }, { rootMargin: '620px 0px' });
    observer.observe(lab);
  });
}
sculpture.src = new URL('./chrome.webp', import.meta.url);
Promise.allSettled([sculpture.decode(), document.fonts.load('800 300px Manrope', 'AaБб')])
  .then(([image]) => {
    if (image.status === 'rejected') {
      const options = lab.querySelectorAll('[name=pl-style]');
      if (options[0].checked) options[2].checked = true;
      options[0].disabled = true;
      message.textContent = ru ? 'Хром не загрузился. Доступны два других стиля.' : 'Chrome failed to load. Two other styles are available.';
    }
    render();
    save.disabled = false;
  });

save.addEventListener('click', async () => {
  save.disabled = true;
  try {
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('Empty PNG');
    const link = document.createElement('a');
    link.download = 'poster.png';
    link.href = URL.createObjectURL(png);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    message.textContent = '';
  } catch {
    message.textContent = ru ? 'Не удалось сохранить постер. Попробуй ещё раз.' : 'Could not save your poster. Please try again.';
  } finally {
    save.disabled = false;
  }
});
