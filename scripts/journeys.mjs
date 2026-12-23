import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
const settled=async page=>page.evaluate(async()=>{
  await document.fonts.ready
  await new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)))
  await Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})))
})
const viewport={width:1440,height:900}

// Fetch each published file at its public path, including hidden files and
// responsive images that the browser might skip at the tested viewport sizes.
async function checkRoot(request,origin){
  const served=new Set()
  for(const entry of await readdir('dist',{recursive:true})){
    const file=resolve('dist',entry)
    if(!(await stat(file)).isFile())continue
    const path=('/'+entry.split(sep).join('/')).replace(/\/index\.html$/,'/')
    const response=await request.get(origin+path,{maxRedirects:0})
    assert.equal(response.status(),200,path)
    assert((await response.body()).equals(await readFile(file)),'Unexpected content at '+path)
    served.add(path)
  }
  for(const path of ['/','/assets/site.css','/assets/site.js','/robots.txt','/sitemap.xml','/CNAME','/.nojekyll']){
    assert(served.has(path),'Missing '+path)
  }
  return served.size
}

export async function journeys({browser,url,origin,reports,observe}){
  const ctx=await browser.newContext({viewport,reducedMotion:'reduce'})
  const page=await ctx.newPage()
  page.setDefaultTimeout(6500)
  observe(page)
  assert.equal(url(''),origin+'/')
  reports.servedFiles=await checkRoot(ctx.request,origin)
  console.log('  '+reports.servedFiles+' files served from / matched dist/')
  // Click every distinct route through the shared navigation, through the home
  // links, and through each individual page's calls to action.
  const paths=['','coopers-story','book-cooper','media','good-news','donate']
  let count=0
  for(const slug of paths){
    await page.goto(url(slug))
    // Gallery anchors point to /assets/ and open dialogs tested in interact.mjs.
    const links=page.locator((slug?'main ':'')+'a[href^="/"]:not([data-zoom]):visible')
    const targets=await links.evaluateAll(links=>links.map(a=>a.href))
    for(const [i,href] of targets.entries()){
      if(page.url()!==url(slug))await page.goto(url(slug))
      await links.nth(i).click()
      await page.waitForURL(href)
      count++
      if(new URL(href).hash){
        const target=page.locator(new URL(href).hash)
        assert.equal(await target.count(),1)
        const location=await target.boundingBox()
        assert(location.y<viewport.height&&location.y+location.height>0,'Jump link offscreen '+href)
      }
    }
  }
  reports.linksClicked=count
  for(const [path,expect] of [
    ['',''],
    ['coopers-story-1','good-news/'],['donate-page','donate/'],['contact','#email-cooper'],
    ['book-cooper','book-cooper/'],['coopers-story','coopers-story/'],['media','media/'],
    ['good-news','good-news/'],['donate','donate/']
  ]){
    const res=await page.goto(url('')+path)
    assert(res.ok())
    await page.waitForURL(url('')+expect)
  }
  // Navigate across pages, then check browser history through a fragment jump.
  await page.goto(url('book-cooper'))
  await page.locator('.listen-link').click()
  await page.waitForURL(url('media')+'#sermons')
  await page.locator('.footer-bottom a').click()
  await page.waitForURL(url('media')+'#top')
  await page.goBack()
  await page.waitForURL(url('media')+'#sermons')
  await page.goBack()
  await page.waitForURL(url('book-cooper'))
  await page.goForward()
  await page.waitForURL(url('media')+'#sermons')
  reports.history=true
  const missing=await page.goto(url('nested/unknown-page'))
  assert.equal(missing.status(),404)
  assert(await page.evaluate(()=>document.styleSheets.length>0))
  await page.getByText('Return Home').click()
  await page.waitForURL(url(''))
  console.log('  '+count+' internal link activations, history, aliases and nested 404 passed at '+reports.basePath)
  await ctx.close()

  const noJS=await browser.newPage({javaScriptEnabled:false,viewport:{width:360,height:775},reducedMotion:'reduce'})
  for(const slug of paths){
    const r=await noJS.goto(url(slug))
    assert(r.ok())
    assert(await noJS.locator('main h1').isVisible())
    assert(await noJS.locator('#main-nav a').first().isVisible())
    assert(await noJS.locator('footer a[href^="mailto:"]').isVisible())
    assert.equal(await noJS.evaluate(()=>document.documentElement.scrollWidth),360)
  }
  await noJS.close()
  const offline=await browser.newPage({viewport,reducedMotion:'reduce'})
  await offline.route(/^https?:/,route=>route.abort())
  await offline.goto(pathToFileURL(resolve('dist/index.html')).href)
  await offline.locator('.hero .is-current img').evaluate(img=>img.decode())
  await offline.locator('.hero .actions .solid').click()
  await offline.waitForURL(/dist\/coopers-story\/index\.html$/)
  await offline.locator('.story-end .solid').click()
  await offline.waitForURL(/dist\/book-cooper\/index\.html$/)
  await offline.locator('footer nav a').first().click()
  await offline.waitForURL(/dist\/index\.html$/)
  await offline.close()
  console.log('  Offline file navigation and no-JavaScript access passed')

  for(const size of [viewport,{width:390,height:844}]){
    const motion=await browser.newPage({viewport:size,reducedMotion:'no-preference'})
    observe(motion)
    motion.setDefaultTimeout(8000)
    await motion.goto(url(''))
    const animations=await motion.evaluate(()=>document.getAnimations().map(a=>a.animationName))
    assert(animations.includes('headline-in'))
    await settled(motion)
    const heading=motion.locator('h1')
    assert(await heading.isVisible())
    await motion.screenshot({path:'qa/shots/live-motion-'+size.width+'.jpg',quality:93})
    await motion.locator('.hero [data-next]').click()
    await motion.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.scene-wheelchair')).opacity)===1)
    await motion.locator('.hero .scroll-cue').click()
    await motion.waitForFunction(()=>Math.abs(document.getElementById('about').getBoundingClientRect().top-document.querySelector('.site-header').offsetHeight)<3)
    await settled(motion)
    assert(await motion.locator('.about-copy.in-view').count())
    await motion.locator('.about-copy a').click()
    await motion.waitForURL(url('coopers-story'))
    await motion.locator('.story-actions .scroll-cue').click()
    await motion.waitForFunction(()=>document.querySelector('#the-crash').getBoundingClientRect().top<160)
    await motion.evaluate(()=>document.getElementById('miracles').scrollIntoView())
    await motion.waitForFunction(()=>document.querySelector('[aria-current=step]').hash==='#miracles')
    await motion.waitForFunction(()=>document.querySelector('#miracles').getBoundingClientRect().top<160)
    await settled(motion)
    const positions=await motion.evaluate(()=>[
      document.querySelector('.chapter-nav').getBoundingClientRect().bottom,
      document.querySelector('#miracles h2').getBoundingClientRect().top
    ])
    assert(positions[1]>positions[0])
    await motion.screenshot({path:'qa/shots/miracles-'+size.width+'.jpg',quality:90})
    await motion.emulateMedia({reducedMotion:'reduce'})
    await motion.waitForFunction(()=>document.getAnimations().length===0)
    await motion.close()
  }
  reports.motion=true
  console.log('  Intro, slide transitions, scroll reveals and reduced motion passed')
}
