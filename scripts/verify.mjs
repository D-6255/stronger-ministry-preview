// Browser checks use a temporary loopback origin, never the production site.
import {chromium,webkit} from 'playwright'
import {preview} from './serve.mjs'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {external} from './public-links.mjs'
import {interact} from './interact.mjs'
import {journeys} from './journeys.mjs'

process.env.TMPDIR=resolve('.cache/tmp')
await mkdir(process.env.TMPDIR,{recursive:true})
await mkdir('qa/shots',{recursive:true})
const {origin,site,close}=await preview()
const routes=['','coopers-story','book-cooper','media','good-news','donate']
const reports={basePath:new URL(site).pathname,viewports:[],issues:[],errors:[],links:{},embeds:{},warnings:[]}
const url=route=>site+(route?route+'/':'')
const log=(path,description)=>reports.errors.push(path+' '+description)
const observe=page=>{
  page.on('pageerror',e=>log(page.url(),e.message))
  page.on('console',m=>{
    if(m.type()==='error'){
      const src=m.location().url
      if(src===url('nested/unknown-page')&&m.text().includes('404'))return
      if(!src||src.startsWith(origin))log(page.url(),m.text())
      else reports.warnings.push([src,m.text().slice(0,160)])
    }
  })
  page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin)&&r.url()!==url('nested/unknown-page'))log(r.url(),r.status())})
  page.on('requestfailed',r=>{
    if(r.url().startsWith(origin)&&!/abort|cancelled|canceled|interrupted/i.test(r.failure()?.errorText||'')) log(r.url(),r.failure()?.errorText)
  })
}
async function audit(browser,engine){
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  observe(page)
  for (const route of routes){
    await page.setViewportSize({width:1440,height:900})
    const response=await page.goto(url(route),{waitUntil:'domcontentloaded'})
    assert.equal(response.status(),200)
    assert.equal(await page.locator('h1').count(),1)
    await page.evaluate(async()=>{
      await document.fonts.ready
      await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode().catch(()=>{})}))
    })
    const broken=await page.evaluate(()=>[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src))
    broken.forEach(src=>src.startsWith(origin)?log(src,'image could not load'):reports.warnings.push(src))
    const sizes=engine==='chromium'?[[1440,900],[1920,1080],[1366,768],[1200,800],[1080,800],[1025,768],[1024,768],[912,1368],[851,925],[820,1180],[768,1024],[705,900],[704,902],[640,780],[568,320],[512,700],[430,932],[390,844],[375,667],[360,800],[320,568]]:[[1440,900],[1024,768],[768,1024],[430,932],[390,844],[320,568]]
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height})
      const state=await page.evaluate(async()=>{
        await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
        const issues=[]
        if(document.documentElement.scrollWidth>innerWidth+1)issues.push('scroll width '+document.documentElement.scrollWidth+'/'+innerWidth)
        const selectors='h1,h2,.story-end p,.btn,.main-nav>a,.brand,button:not(.menu-toggle),.explore-caption,.video-caption,.inline-email,textarea,input,.feature-list li,.social-list a,.hero .eyebrow,.scroll-cue,.chapter-toggle'
        for(const el of document.querySelectorAll(selectors)){
          const r=el.getBoundingClientRect()
          if(!r.width||getComputedStyle(el).visibility==='hidden')continue
          if(r.right>innerWidth+1||r.left<-.7||el.scrollWidth>el.clientWidth+2&&el.clientWidth>0)issues.push('horizontal '+el.className+' '+el.textContent.trim().slice(0,34))
          if(el.matches('.main-nav>a,.nav-cta,.hero .btn')&&r.height>60)issues.push('wrapped '+el.textContent.trim())
        }
        const h1=document.querySelector('h1')
        const title=h1.getBoundingClientRect()
        if(title.top<document.querySelector('.site-header').getBoundingClientRect().bottom-2)issues.push('heading behind header')
        const header=[...document.querySelectorAll('.nav-inner>.brand,.nav-inner>.main-nav,.nav-inner>.nav-cta,.menu-toggle')].filter(el=>getComputedStyle(el).visibility!=='hidden').map(el=>el.getBoundingClientRect()).filter(r=>r.width>0)
        if(header.some((r,i)=>i&&r.left<header[i-1].right-1))issues.push('nav overlap')
        return {height:document.documentElement.scrollHeight,issues}
      })
      reports.viewports.push([engine,route||'home',width,height,state.height])
      if(state.issues.length)reports.issues.push([engine,route||'home',width,state.issues])
      const capture=engine==='chromium'?[1440,1025,768,705,640,390,320].includes(width):[390].includes(width)
      if(capture) {
        await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))})
        const path='qa/shots/'+engine+'-'+width+'-'+(route||'home')
        await page.screenshot({path:path+'.jpg',quality:90,fullPage:true})
      }
    }
    console.log('  '+engine+' /'+route+' '+sizes.length+' sizes')
  }
  await page.close()
}
const run=async()=>{
  for(const [engine,type] of [['chromium',chromium],['webkit',webkit]]){
    const browser=await type.launch()
    try{
      console.log('Testing',engine,browser.version())
      const linkChecks=engine==='chromium'?external(browser,url,reports):Promise.resolve()
      if(engine==='chromium')await journeys({browser,url,origin,reports,observe})
      await interact({browser,engine,url,observe,reports,origin})
      await audit(browser,engine)
      await linkChecks
    }finally{await browser.close()}
  }
}
try {
  await run()
  console.log(reports.viewports.length+' responsive checks, '+reports.errors.length+' errors, '+reports.issues.length+' layout issues')
  if(reports.errors.length||reports.issues.length) {
    console.log(reports.errors.slice(0,15),reports.issues.slice(0,20))
    process.exitCode=1
  }
  console.log('External site responses',reports.links)
  if(reports.warnings.length)console.log('Third party: ',reports.warnings.slice(0,12))
}finally{
  close()
  await writeFile('qa/browser-report.json',JSON.stringify(reports,null,2))
}
