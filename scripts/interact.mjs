import assert from 'node:assert/strict'
import {videos} from '../src/videos.mjs'
import {events} from '../src/photos.mjs'
import {pages,socials} from '../src/layout.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const frames=async p=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
async function ready(page){
  await page.evaluate(()=>document.fonts.ready)
  await frames(page)
}
async function snapshot(p,key){
  await ready(p)
  await p.screenshot({path:'qa/shots/'+key+'.jpg',quality:90})
}
async function fill(page,name,value){
  await page.locator('[name="'+name+'"]').fill(value)
}

// Capture draft navigations and exercise both clipboard paths without using any
// actual mail application, external submission, or the computer's clipboard.
async function forms(page,booking){
  await page.evaluate(()=>{
    window.testDrafts=[]
    document.addEventListener('click',event=>{
      const a=event.target.closest('a[href^="mailto:"]')
      if(!a)return
      event.preventDefault()
      window.testDrafts.push(a.href)
    },true)
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{window.testClipboard=v}},configurable:true})
  })
  const send=page.locator('.contact-form [type=submit]')
  await send.click()
  assert.equal(await page.locator('.mail-review').isVisible(),false)
  assert.equal(await page.evaluate(()=>document.activeElement.name),booking?'Email':'First Name')
  await fill(page,'First Name','Mía')
  await fill(page,'Last Name',"D'Amico")
  await fill(page,'Email','invalid-address')
  await send.click()
  assert.equal(await page.evaluate(()=>document.activeElement.name),'Email')
  await fill(page,'Email','test+speaker@example.org')
  await fill(page,booking?'Organization / Church':'Phone',booking?'Sample & Test #7':'(123) 000-0000')
  if(!booking){
    await fill(page,'Message','   ')
    await send.click()
    assert.equal(await page.locator('.mail-review').isVisible(),false)
  }
  const message='Testing a preview — é, +, ? & #.\nA second line.'
  await fill(page,'Message',message)
  await send.click()
  assert.equal(await page.locator('.mail-review').isVisible(),true)
  const drafts=await page.evaluate(()=>window.testDrafts)
  assert.equal(drafts.length,1)
  const mail=new URL(drafts[0])
  assert.equal(mail.protocol,'mailto:')
  assert.equal(mail.pathname,'cooper@strongerministry.com')
  assert.equal(mail.searchParams.get('subject'),booking?'Speaking inquiry — Sample & Test #7 | Stronger Ministry':"Message for Cooper — Mía D'Amico | Stronger Ministry")
  const body=mail.searchParams.get('body').replaceAll('\r','')
  assert.equal(body,await page.locator('.draft').inputValue())
  for(const portion of ["Mía","D'Amico","test+speaker@example.org",booking?'Sample & Test #7':'(123) 000-0000',message])assert(body.includes(portion))
  await page.locator('[data-reopen]').click()
  assert.equal(await page.evaluate(()=>window.testDrafts.length),2)
  await page.locator('[data-copy]').click()
  await page.waitForFunction(()=>window.testClipboard)
  assert.equal(await page.evaluate(()=>window.testClipboard),body)
  await fill(page,'Message','a'.repeat(2200))
  assert.equal(await page.locator('.mail-review').isVisible(),false)
  await send.click()
  assert.equal(await page.evaluate(()=>window.testDrafts.length),2,'Long messages require manual copy')
  assert((await page.locator('.draft').inputValue()).endsWith('a'.repeat(2200)))
  await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true})})
  await page.locator('[data-copy]').click()
  await page.waitForFunction(()=>document.querySelector('.draft').selectionEnd===document.querySelector('.draft').value.length)
}
async function swipe(page,selector){
  await page.locator(selector).evaluate(el=>{
    const event=(type,x)=>{
      const e=new Event(type,{bubbles:true})
      const point={clientX:x,clientY:210}
      Object.defineProperties(e,{touches:{value:type==='touchstart'?[point]:[]},changedTouches:{value:[point]}})
      el.dispatchEvent(e)
    }
    event('touchstart',250)
    event('touchend',55)
  })
}
async function modalPhoto(page,root){
  const list=page.locator(root)
  const current=list.locator('[data-zoom].is-current')
  const old=await current.evaluate(a=>a.href)
  await current.click()
  const image=page.locator('.viewer[open] .viewer-media img')
  await image.waitFor()
  assert.equal(await image.getAttribute('src'),old)
  await image.evaluate(i=>i.decode())
  await page.keyboard.press('ArrowRight')
  await image.evaluate(i=>i.decode())
  assert.notEqual(await image.getAttribute('src'),old)
  await page.locator('[data-back]').click()
  assert.equal(await image.getAttribute('src'),old)
  await page.keyboard.press('Escape')
  await page.locator('.viewer').waitFor({state:'hidden'})
  await page.waitForFunction(()=>document.activeElement.matches('[data-zoom].is-current'))
}
async function checkPlayer(page,id){
  const iframe=page.locator('.viewer[open] iframe')
  await iframe.waitFor()
  const src=new URL(await iframe.getAttribute('src'))
  assert(['www.youtube-nocookie.com','www.youtube.com'].includes(src.hostname))
  assert.equal(src.pathname,'/embed/'+id)
  assert.equal(await page.locator('[data-watch]').getAttribute('href'),'https://www.youtube.com/watch?v='+id)
  assert.equal(await iframe.getAttribute('title'),videos.find(v=>v[0]===id)[1])
}
async function device({browser,engine,url,observe,reports},width){
  const phone=width<600
  const opts={viewport:{width,height:phone?844:900},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'}
  const ctx=await browser.newContext(opts)
  const page=await ctx.newPage()
  const screenshot=async key=>{if(engine==='chromium')await snapshot(page,engine+'-'+width+'-'+key)}
  page.setDefaultTimeout(6500)
  observe(page)
  // Limit playback in repeated tests. External player metadata is tested separately.
  await page.route('https://www.youtube*.com/embed/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Test player</title>'}))
  try{
    await page.goto(url(''))
    await ready(page)
    if(phone){
      await page.locator('.menu-toggle').click()
      assert(await page.locator('.main-nav').isVisible())
      await screenshot('menu')
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false')
      await page.locator('.menu-toggle').focus()
      await page.keyboard.press('Enter')
      await page.waitForFunction(()=>document.activeElement===document.querySelector('#main-nav a'))
      // macOS WebKit uses Option-Tab to include links with default keyboard settings.
      await page.keyboard.press(engine==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab')
      assert.equal(await page.evaluate(()=>document.activeElement.href),url('coopers-story'))
      await page.keyboard.press('Escape')
      assert.equal(await page.evaluate(()=>document.activeElement===document.querySelector('.menu-toggle')),true)
      assert.equal(await page.locator('main[inert], footer[inert]').count(),0)
    }
    for(let i=1;i<=4;i++){
      if(i>1)await page.locator('.hero [data-next]').click()
      assert.equal(await page.locator('.hero [data-index]').textContent(),'0'+i)
      assert.equal(await page.locator('.hero .is-current').count(),1)
      const heroImg=page.locator('.hero .is-current img')
      await heroImg.evaluate(el=>el.decode())
      if(i>1)await screenshot('hero-'+i)
    }
    await swipe(page,'.hero')
    assert.equal(await page.locator('.hero [data-index]').textContent(),'01')
    await page.locator('.hero [data-prev]').click()
    await page.locator('.hero [data-prev]').focus()
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.locator('.hero [data-index]').textContent(),'01')
    await page.locator('.hero .scroll-cue').click()
    await page.locator('.main-print').click()
    await checkPlayer(page,'FVHEZVm9xHM')
    await page.locator('[data-close]').click()
    await page.locator('.about-copy .btn').click()
    await page.waitForURL(url('coopers-story'))
    await ready(page)
    await page.locator('.story-actions [data-video]').click()
    await checkPlayer(page,'FVHEZVm9xHM')
    await page.locator('[data-close]').click()
    await page.locator('.mast-copy .scroll-cue').click()
    for(const id of ['the-crash','the-recovery','miracles','the-call']){
      if(phone)await page.locator('.chapter-toggle').click()
      const link=page.locator('#chapter-links a[href="#'+id+'"]')
      await link.click()
      await page.waitForFunction(id=>document.querySelector('#chapter-links [aria-current]')?.hash==='#'+id,id)
      const selector='#'+id
      const y=await page.locator(selector).evaluate(el=>el.getBoundingClientRect().y)
      assert(y>55&&y<190,'Chapter position '+id+' at '+y)
      if(id==='the-recovery')await screenshot('chapter')
      const gallery=page.locator(selector+' [data-gallery]')
      const num=await gallery.locator('[data-zoom]').count()
      for(let i=1;i<=num;i++){
        await gallery.locator('[data-next]').click()
        assert.equal(await gallery.locator('[data-index]').textContent(),'0'+((i%num)+1))
        await gallery.locator('.is-current img').evaluate(img=>img.decode())
      }
      await modalPhoto(page,selector)
    }
    await page.locator('.story-end .solid').click()
    await page.waitForURL(url('book-cooper'))
    await page.locator('.mast-copy [href="#inquiry"]').click()
    await ready(page)
    await screenshot('form')
    await forms(page,true)
    await page.locator('.mast-copy [href="#past-events"]').click()
    for(const [i,name] of events.entries()){
      await page.locator('[data-go="'+i+'"]').click()
      assert.equal(await page.locator('.gallery-stack .is-current img').getAttribute('data-photo'),name)
      await page.locator('.gallery-stack .is-current img').evaluate(img=>img.decode())
    }
    await page.locator('.past-events [data-next]').click()
    assert.equal(await page.locator('[data-go="0"]').getAttribute('aria-pressed'),'true')
    await screenshot('past')
    await modalPhoto(page,'.past-events')
    if(phone)await page.locator('.menu-toggle').click()
    await page.locator('#main-nav [href="/media/"]').click()
    await page.waitForURL(url('media'))
    for(const id of ['sermons','podcast','socials']){
      await page.locator('.media-links [href="#'+id+'"]').click()
      await page.waitForURL(url('media')+'#'+id)
    }
    const inPage=videos.filter(video=>!video[4]?.direct)
    for(const [id] of inPage){
      await page.locator('[data-video="'+id+'"]').click()
      await checkPlayer(page,id)
      await page.locator('[data-forward]').click()
      await checkPlayer(page,inPage[(inPage.findIndex(v=>v[0]===id)+1)%inPage.length][0])
      await page.locator('[data-close]').click()
      await page.waitForFunction(()=>!document.querySelector('#viewer iframe'))
    }
    await page.locator('footer [href="/good-news/"]').click()
    await page.waitForURL(url('good-news'))
    await page.locator('a[href="#gospel"]').click()
    await page.locator('.invitation [href="/#email-cooper"]').click()
    await page.waitForURL(url('')+'#email-cooper')
    await ready(page)
    await forms(page,false)
    await page.locator('footer [href="/donate/"]').click()
    await page.waitForURL(url('donate'))
    assert.equal(await page.locator('.support strong').textContent(),'PRAYER!')
    await page.locator('.support .btn').click()
    await page.waitForURL(url('')+'#email-cooper')
    await page.locator('.footer-bottom a').click()
    await frames(page)
    assert.equal(await page.evaluate(()=>window.scrollY),0)
    if(phone)await page.locator('.menu-toggle').click()
    await page.locator('#main-nav a[href="/#email-cooper"]').click()
    await page.waitForURL(url('')+'#email-cooper')
    assert(!(await page.locator('main').evaluate(main=>main.inert)))
    await page.locator('.nav-cta').click()
    await page.waitForURL(url('book-cooper'))
    await page.locator('.nav-cta').click()
    await page.waitForURL(url('book-cooper')+'#inquiry')
    reports.interactions.push(engine+' '+width+' passed')
    console.log('  Controls, inquiry, navigation and dialogs passed at '+width)
  }catch(e){
    console.log('  Failed at '+page.url())
    await snapshot(page,'failed-'+engine+'-'+width).catch(()=>{})
    throw e
  }finally{
    await ctx.close()
  }
}
export async function interact(options){
  options.reports.interactions??=[]
  for(const width of [390,1440])await device(options,width)
}

