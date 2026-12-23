import {videos} from '../src/videos.mjs'

// Open the same signed-out links a visitor would follow. Never sign in or post.
export async function external(browser,url,reports){
  const context=await browser.newContext({reducedMotion:'reduce'})
  const page=await context.newPage()
  const responses=new Map()
  context.on('response',res=>{
    if(res.request().isNavigationRequest()) responses.set(res.url(),res.status())
  })
  try {
    await page.goto(url('media'),{waitUntil:'domcontentloaded'})
    const links=await page.locator('.social-list a,footer .socials a').evaluateAll(as=>[...new Set(as.map(a=>a.href).filter(s=>!s.startsWith(location.origin)))])
    for(const href of links){
      try {
        const [popup]=await Promise.all([
          page.waitForEvent('popup',{timeout:9000}),
          page.locator('a[href="'+href+'"]:visible').first().click({timeout:6000})
        ])
        await popup.waitForLoadState('domcontentloaded',{timeout:7000}).catch(()=>{})
        const status=responses.get(popup.url())??responses.get(href)
        reports.links[href]=[status,(await popup.title()).slice(0,90)]
        if(status!==200)reports.warnings.push('Third-party response: '+status+' '+href)
        await popup.close()
      }catch(e){reports.warnings.push(href+' '+e.message.split('\n')[0])}
    }
    await Promise.all(videos.map(async ([id,title])=>{
      try {
        const address='https://www.youtube.com/watch?v='+id
        const response=await context.request.get('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(address),{timeout:12000})
        const data=response.ok()?await response.json():{}
        reports.embeds[id]={status:response.status(),title:data.title,match:data.title===title}
        if(!response.ok()||data.title!==title)reports.warnings.push(id+' video metadata changed')
      }catch(e){reports.warnings.push(id+' '+e.message.split('\n')[0])}
    }))
    for(const [id,,,time,options={}] of videos){
      const item=reports.embeds[id]??={}
      try{
        await page.bringToFront()
        const card=page.locator('[data-video="'+id+'"]')
        if(options.direct) {
          const [watch]=await Promise.all([page.waitForEvent('popup',{timeout:8000}),card.click()])
          await watch.waitForLoadState('domcontentloaded',{timeout:12500})
          item.direct=await watch.evaluate(async()=>{
            for(let n=0;n<60;n++){
              const video=document.querySelector('video')
              if(video?.readyState>=2 && (!video.paused || n>=15))return {duration:video.duration,title:document.title,paused:video.paused}
              if(document.body.innerText?.includes('video is unavailable'))return {title:document.title,notice:'unavailable'}
              await new Promise(ok=>setTimeout(ok,200))
            }
            return {title:document.title,notice:'waiting'}
          })
          if(item.direct.paused){
            const button=watch.locator('button.ytp-large-play-button:visible, button.ytp-play-button[title^="Play"]:visible').first()
            if(await button.isVisible())await button.click()
            await watch.waitForFunction(()=>document.querySelector('video')?.currentTime>0,null,{timeout:8000})
            item.direct.paused=await watch.locator('video').first().evaluate(video=>video.paused)
          }
          await watch.screenshot({path:'qa/shots/direct-'+id+'.jpg',quality:83})
          await watch.close()
          item.state=item.direct.duration&&!item.direct.paused?'playing':'waiting'
          if(item.state!=='playing')reports.warnings.push('Check direct YouTube player '+id)
          continue
        }
        await card.click({timeout:7000})
        const frame=page.frameLocator('.viewer iframe')
        await frame.locator('body').waitFor({timeout:9000,state:'attached'})
        const src=await page.locator('.viewer iframe').getAttribute('src')
        item.player=responses.get(src)
        const notice=frame.locator('.ytp-error-content-wrap,video, .ytp-large-play-button').first()
        await notice.waitFor({state:'attached',timeout:6000}).catch(()=>{})
        item.state=await frame.locator('body').evaluate(async body=>{
          for(let i=0;i<90;i++) {
            const v=body.querySelector('video')
            if(v?.readyState>=2 && v.currentTime>0)return 'playing'
            if(body.querySelector('.ytp-error-content-wrap')?.innerText?.trim()||body.innerText?.includes('video is unavailable'))return 'error'
            if(v?.readyState>=2 && v.paused)return 'ready'
            await new Promise(done=>setTimeout(done,200))
          }
          return 'waiting'
        })
        item.element=await frame.locator('video').count()
        item.visibleTime=(await frame.locator('.ytp-time-duration').allTextContents()).at(0)
        item.duration=await frame.locator('video').first().evaluate(v=>v.duration,{timeout:1200}).catch(()=>null)
        const error=(await frame.locator('.ytp-error-content-wrap').allTextContents()).join(' ').trim()
        if(error) item.notice=error.slice(0,240)
        if(item.player!==200||error||['waiting','error'].includes(item.state))reports.warnings.push('YouTube '+id+' '+item.player+' '+item.state+' '+error.slice(0,120))
        await page.screenshot({path:'qa/shots/playing-'+id+'.jpg',quality:82})
      }catch(e){reports.warnings.push('Player '+id+': '+e.message.split('\n')[0])}
      finally{
        if(await page.locator('dialog[open]').count())await page.locator('[data-close]').click()
        const seconds=time.split(':').reduce((acc,n)=>acc*60+Number(n),0)
        const duration=item.duration??item.direct?.duration
        if(Number.isFinite(duration) && Math.abs(duration-seconds)>1)reports.warnings.push('Check video duration '+id)
      }
    }
  }finally{await context.close()}
}
