import test from 'node:test'
import assert from 'node:assert/strict'
import {JSDOM,VirtualConsole} from 'jsdom'
import {readFile,readdir,stat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import {photos,events} from '../src/photos.mjs'
import {address} from '../src/layout.mjs'
import {videos} from '../src/videos.mjs'

const base='https://www.strongerministry.com/'
const origin=new URL(base).origin
const routes=['home','coopers-story','book-cooper','media','good-news','donate']
const docs=new Map()
const getText=s=>(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')
const list=(d,s)=>[...d.querySelectorAll(s)]
const url=slug=>slug==='home'?'/':'/'+slug+'/'
const getDoc=async path=>new JSDOM(await readFile('dist'+path+'index.html','utf8'),{url:new URL(path,base).href}).window.document
const getSource=async slug=>new JSDOM(await readFile('source/pages/'+slug+'.html','utf8'),{virtualConsole:new VirtualConsole()}).window.document
function checkMetadata(page,route){
  const canonical=new URL(route,base).href
  assert.equal(page.querySelector('link[rel="canonical"]').getAttribute('href'),canonical)
  assert.equal(page.querySelector('meta[property="og:url"]').content,canonical)
  assert.equal(page.querySelector('meta[property="og:image"]').content,base+'assets/share.jpg')
}
for(const slug of routes){
  docs.set(url(slug),await getDoc(url(slug)))
}

for(const slug of routes){
  const page=docs.get(url(slug))
  const name=slug==='home'?'Home':slug
  test(name+': original words, headings, references and real embeds',async()=>{
    const old=await getSource(slug)
    const copy=list(old,'h1,h2,h3,h4,h5,h6,p,li,label,blockquote,button,a')
      .filter(n=>!n.querySelector('p,li,label'))
      .map(el=>el.textContent.trim()).filter(s=>s&&getText(s).length>0)
    const skip=['This site is protected by reCAPTCHA','PreviousNext','NextPrevious']
    const words=getText(page.body.textContent)
    const missing=[...new Set(copy)].filter(s=>!skip.some(str=>s.startsWith(str))&&!words.includes(getText(s)))
    assert.deepEqual(missing,[])
    assert.equal(page.querySelectorAll('h1').length,1)
    assert(page.querySelector('main h1'))
    const originalVideoIDs=list(old,'iframe[src*="youtube.com/embed"]').map(el=>new URL(el.src).pathname.split('/').pop())
    if(originalVideoIDs.length){
      assert.deepEqual(list(page,'[data-video]').map(el=>el.dataset.video),originalVideoIDs)
      assert.deepEqual(originalVideoIDs,videos.map(v=>v[0]))
    }
    const originalInputs=list(old,'input,textarea').filter(el=>el.type!=='hidden')
    const fields=list(page,'form [name]')
    assert.equal(fields.length,originalInputs.length)
    for(const [n,el] of fields.entries()){
      assert(originalInputs[n].getAttribute('aria-label').startsWith(el.name))
      assert.equal(el.required,originalInputs[n].required)
      assert.equal(el.labels.length,1)
      assert.equal(el.form.getAttribute('action'),'mailto:'+address)
    }
    const realProfiles=new Set(list(old,'a[href^="https:"]').map(a=>a.href).filter(u=>new URL(u).origin!==origin))
    for(const profile of realProfiles){
      // A dead legacy channel is intentionally routed to the original six recordings.
      if(profile==='https://www.youtube.com/@roopercoy'){
        assert(list(page,'a').some(a=>a.href===base+'media/#sermons'))
        continue
      }
      assert(list(page,'a').some(a=>a.href===profile),'Missing: '+profile)
    }
    old.defaultView.close()
  })
  test(name+': all links, images, IDs, menus, labels and local files resolve',async()=>{
    assert.equal(page.documentElement.lang,'en')
    const ids=list(page,'[id]').map(e=>e.id)
    assert.equal(ids.length,new Set(ids).size)
    for(const el of list(page,'[aria-controls],[aria-labelledby]')){
      for(const attr of ['aria-controls','aria-labelledby']){
        const values=el.getAttribute(attr)
        if(values)values.split(' ').forEach(id=>assert(page.getElementById(id),'Missing '+id))
      }
    }
    for(const el of list(page,'button,a[href]')){
      assert(el.getAttribute('aria-label')||el.textContent.trim()||el.querySelector('img[alt]:not([alt=""])'),el.outerHTML.slice(0,240))
      if(el.target==='_blank')assert(el.rel.includes('noopener'))
    }
    for(const img of page.images){
      assert(img.hasAttribute('alt')&&img.width>0&&img.height>0)
      assert(img.src.startsWith(base)||img.src.startsWith('https://i.ytimg.com/vi/'))
      if(img.srcset)for(const candidate of img.srcset.split(',')){
        const [path,w]=candidate.trim().split(' ')
        if(!path.startsWith('https://i.ytimg.com/vi/')){
          assert.match(path,/^\/assets\/photos\//)
          const actual=await sharp('dist'+path).metadata()
          assert.equal(actual.width,parseInt(w))
          assert(!actual.exif)
        }
      }
    }
    for(const el of list(page,'a[href],script[src],img[src],link[href],meta[property="og:image"]')){
      const target=new URL(el.href||el.src||el.content,page.URL)
      if(target.protocol==='mailto:')assert.equal(target.pathname,address)
      else if(target.origin===origin){
        const file=target.pathname
        if(file.startsWith('/assets/'))assert((await stat('dist'+file)).isFile())
        else {
          const page=docs.get(file)
          assert(page,'Missing page '+target.pathname)
          if(target.hash)assert(page.getElementById(target.hash.slice(1)),'Missing anchor '+target.href)
        }
      } else assert.equal(target.protocol,'https:')
    }
    const nav=list(page,'header a').map(a=>getText(a.textContent))
    for(const name of ['home','coopersstory','bookcooper','media','goodnews','donate','contact'])assert(nav.includes(name),name)
    assert.equal(page.querySelectorAll('footer nav a').length,7)
    assert.equal(page.querySelectorAll('footer .socials a').length,4)
    assert.equal(page.querySelector('footer .inline-email').href,'mailto:'+address)
    assert.deepEqual(list(page,'script[src]').map(el=>el.getAttribute('src')),['/assets/site.js'])
    assert.equal(page.querySelectorAll('script:not([src]):not([data-file-preview])').length,0)
    assert(!page.querySelector('[src*="wixstatic"],[src*="wix.com"]'))
  })
}

test('The source inventory is covered once, including exact duplicates',async()=>{
  const inventory=JSON.parse(await readFile('source/inventory.json','utf8')).originals
  assert.equal(inventory.length,23)
  const hash=async item=>createHash('sha256').update(await readFile('source/originals/'+item.file)).digest('hex')
  const all=new Set(await Promise.all(inventory.map(hash)))
  assert.equal(all.size,20)
  const byName=new Set([...docs.values()].flatMap(d=>list(d,'[data-photo]').map(i=>i.dataset.photo)))
  assert.deepEqual(byName,new Set(Object.keys(photos)))
  const keys=[...byName].map(n=>photos[n][0]).concat('32c861')
  const matched=await Promise.all(keys.map(k=>hash(inventory.find(item=>item.file.startsWith('56619a_'+k)))))
  assert.deepEqual(new Set(matched),all)
  assert.equal((await sharp('dist/assets/stronger-ministry.png').metadata()).format,'png')
  assert.deepEqual(list(docs.get('/book-cooper/'),'[data-go] img').map(i=>i.dataset.photo),events)
  assert.equal(events.length,7)
})
test('GitHub Pages output has the custom domain, no preview references and no source or machine files',async()=>{
  assert.equal(await readFile('dist/CNAME','utf8'),'www.strongerministry.com')
  assert.equal(await readFile('dist/.nojekyll','utf8'),'')
  let size=0
  for(const file of await readdir('dist',{recursive:true})){
    assert.doesNotMatch(file,/(node_modules|source\/|\.env|\.log|\.DS_Store|\.codex|^qa\/)/i)
    if(!(await stat('dist/'+file)).isFile())continue
    const data=await readFile('dist/'+file)
    size+=data.length
    assert(!data.includes('stronger-ministry-preview'),'Preview path in '+file)
  }
  assert(size<12*1024*1024)
})

test('Only the six public canonical URLs are indexable and listed in the sitemap',async()=>{
  const robots=await readFile('dist/robots.txt','utf8')
  assert.equal(robots,'User-agent: *\nAllow: /\n\nSitemap: '+base+'sitemap.xml\n')
  const sitemap=new JSDOM(await readFile('dist/sitemap.xml','utf8'),{contentType:'application/xml'}).window.document
  assert.deepEqual(list(sitemap,'url > loc').map(el=>el.textContent),[...docs.keys()].map(path=>origin+path))
  for(const [route,page] of docs){
    checkMetadata(page,route)
    assert.equal(page.querySelector('meta[name="robots"]').content,'index, follow')
  }
})

test('Static redirects point to public routes and skip indexing',async()=>{
  for(const [alias,dest] of [['coopers-story-1','/good-news/'],['donate-page','/donate/'],['contact','/#email-cooper']]){
    const redirect=await getDoc('/'+alias+'/')
    assert.equal(redirect.querySelector('meta[http-equiv="refresh"]').content,'0;url='+dest)
    assert.equal(redirect.querySelector('a').getAttribute('href'),dest)
    assert.match(redirect.querySelector('meta[name="robots"]').content,/\bnoindex\b/)
    checkMetadata(redirect,dest.split('#')[0])
  }
})

test('All pages and the nested 404 resolve links, assets and fragments from the domain root',async()=>{
  const missing=new JSDOM(await readFile('dist/404.html','utf8'),{url:base+'missing/nested/url/'}).window.document
  assert(missing.body.textContent.includes('Return Home'))
  assert.match(missing.querySelector('meta[name="robots"]').content,/\bnoindex\b/)
  checkMetadata(missing,'/404.html')
  for(const page of [...docs.values(),missing]){
    assert.equal(page.documentElement.dataset.basePath,'/')
    assert.equal(page.querySelector('a.brand').getAttribute('href'),'/')
    for(const node of list(page,'[href]:not([rel="canonical"]),[src]')){
      const raw=node.getAttribute('href')??node.getAttribute('src')
      const target=new URL(raw,page.URL)
      if(target.origin!==origin)continue
      assert.match(raw,/^(?:\/(?!\/)|#)/)
      const file=target.pathname
      if(file.startsWith('/assets/'))assert((await stat('dist'+file)).isFile())
      else {
        const doc=target.pathname===new URL(page.URL).pathname?page:docs.get(file)
        assert(doc,'Unresolved internal link '+target.href)
        if(target.hash)assert(doc.getElementById(target.hash.slice(1)),target.href)
      }
    }
  }
  for(const css of ['site.css','static.css']){
    const content=await readFile('dist/assets/'+css,'utf8')
    for(const match of content.matchAll(/url\(["']?([^"')]+)["']?\)/g)){
      assert.match(match[1],/^\/assets\//)
      assert((await stat('dist'+match[1])).isFile())
    }
  }
})

test('Donate has no payment form and Cooper’s story has all four chapters',()=>{
  assert.equal(docs.get('/donate/').forms.length,0)
  assert.equal(docs.get('/coopers-story/').querySelectorAll('[data-chapter]').length,4)
})

