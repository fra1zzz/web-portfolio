import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join, dirname} from 'node:path'

for (const [lang, file] of [['en','index.html'],['ru','ru/index.html']]) {
  test(lang + ' — accessible work, archive and contact links', () => {
    const html = readFileSync(file, 'utf8')
    assert.ok(html.includes('<html lang="' + lang + '"'))
    assert.equal(html.match(/<h1[ >]/g)?.length, 1)
    const root = 'https://fra1zzz.github.io/web-portfolio/'
    const canonical = root + (lang === 'ru' ? 'ru/' : '')
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'))
    const card = html.match(/property="og:image" content="([^"]+)"/)?.[1]
    assert.equal(card, root + 'assets/share' + (lang === 'ru' ? '-ru' : '') + '.jpg')
    assert.ok(existsSync(card.slice(root.length)))
    for (const id of ['work','services','archive','contact']) {
      assert.ok(html.includes('id="' + id + '"'))
    }
    assert.doesNotMatch(html, /fra1zzz\.github\.io\/work\/|poster.lab|site.studio|film-toggle|data-reset|<video[^>]*\bcontrols\b/i)
    assert.doesNotMatch(html,/sculpture|monitor-|data-model/)
    assert.equal(html.match(/data-slide=/g)?.length,4)
    for (const demo of ['vetta','forno','atlas','glyph']) {
      assert.ok(html.includes('href="'+(lang==='ru'?'../':'./')+'work/'+demo+'/'+(lang==='ru'?'?lang=ru':'')+'"'))
      assert.ok(existsSync('work/'+demo+'/index.html'))
    }
    assert.match(html, /mailto:iifraiziid@gmail\.com/)
    assert.match(html, /https:\/\/t\.me\/fra1zsesign/)
    assert.doesNotMatch(html, /chai[hxk]|chaikh|чайхон|<iframe|<form\b|src="https?:/i)
    const packs = [...html.matchAll(/data-pages="([^"]+)"/g)]
    assert.equal(packs.length, 8)
    const pages = packs.flatMap(match => match[1].split(' '))
    assert.equal(new Set(pages).size, 39)
    for (const [,set] of html.matchAll(/srcset="([^"]+)"/g)) {
      for (const candidate of set.split(', ')) {
        assert.ok(existsSync(join(dirname(file), candidate.split(' ')[0])), candidate)
      }
    }
    for (const path of [...pages, ...Array.from(html.matchAll(/(?:src|poster)="([^"]+)"/g), m => m[1])]) {
      assert.ok(existsSync(join(dirname(file), path)), path)
    }
    assert.ok(html.includes('assets/video/studio.mp4'))
  })
}
test('original Fashion is art video', () => {
  assert.equal(createHash('sha256').update(readFileSync('assets/video/studio.mp4')).digest('hex'),
    '36e1546cab6a1dfdca690253de0fb97d32499558610feca3bf25dd8b3683eea8')
})
test('sitemap lists both locales for each case and brief with valid local assets',()=>{
  const domain='https://fra1zzz.github.io/web-portfolio/'
  const sitemap=readFileSync('sitemap.xml','utf8')
  for(const path of ['','ru/'])for(const id of ['vetta','forno','atlas','glyph','brief']){
    const file=path+id+'.html'
    const html=readFileSync(file,'utf8')
    assert.ok(sitemap.includes('<loc>'+domain+file+'</loc>'))
    assert.ok(html.includes('rel="canonical" href="'+domain+file+'"'))
    assert.ok(html.includes('hreflang="ru" href="'+domain+'ru/'+id+'.html"'))
    for(const [,asset] of html.matchAll(/(?:src|href)="([^":#?]+)(?:[?#][^"]*)?"/g)){
      assert.ok(existsSync(join(dirname(file),asset)),file+' links to missing '+asset)
    }
  }
})
