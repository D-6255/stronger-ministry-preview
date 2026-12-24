(() => {
  'use strict'
  const $ = (selector,parent=document) => parent.querySelector(selector)
  const $$ = (selector,parent=document) => Array.from(parent.querySelectorAll(selector))
  const listen = (el,name,handler,options) => el?.addEventListener(name,handler,options)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const mobileNav = matchMedia('(max-width: 64rem)')
  const localFile = location.protocol === 'file:'
  const topbar = $('[data-nav]')
  const toggle = $('.menu-toggle')
  const chapterNav = $('.chapter-nav')
  const chapterToggle = $('.chapter-toggle')
  const anchors = $$('#chapter-links a')
  const chapters = $$('[data-chapter]')
  const backdrop = $('.hero .backdrop, .masthead .backdrop')
  const dialog = $('#viewer')
  const shortCount = i => String(i).padStart(2,'0')

  // A file: preview has no web root. Resolve its resources against dist/ on disk.
  if(localFile){
    const root=new URL('../', document.currentScript.src)
    const local=path=>new URL(path.slice(1),root).href
    $$('a[href^="/"],link[href^="/"]').forEach(el=>{
      el.href=local(el.getAttribute('href').replace(/\/(?=#|$)/,'/index.html'))
    })
    $$('img[src^="/assets/"]').forEach(img=>{
      if(img.srcset)img.srcset=img.srcset.replaceAll('/assets/',local('/assets/'))
      img.src=local(img.getAttribute('src'))
    })
  }

  function menu(show, focus=false){
    topbar.classList.toggle('open',show)
    toggle.setAttribute('aria-expanded',String(show))
    toggle.setAttribute('aria-label',show?'Close menu':'Open menu')
    $('main').inert=show
    $('footer').inert=show
    if(show){
      chapterToggle?.setAttribute('aria-expanded','false')
      if(focus) $('#main-nav a').focus({preventScroll:true})
    } else if(focus) toggle.focus({preventScroll:true})
  }
  listen(toggle,'click',e=>menu(!topbar.classList.contains('open'),e.detail===0))
  listen(mobileNav,'change',()=>menu(false))
  listen(document,'click',e=>{
    if(topbar.classList.contains('open') && (!topbar.contains(e.target)||e.target.closest('a'))) menu(false)
    if(!chapterNav?.contains(e.target) || e.target.closest('a')) chapterToggle?.setAttribute('aria-expanded','false')
  })
  listen(document,'keydown',e=>{
    if(e.key==='Escape'){
      if(topbar.classList.contains('open')) menu(false,true)
      if(chapterToggle?.getAttribute('aria-expanded')==='true'){
        chapterToggle.setAttribute('aria-expanded','false')
        chapterToggle.focus({preventScroll:true})
      }
    }
    if(e.key==='Tab' && topbar.classList.contains('open')){
      const first=$('.brand',topbar)
      if(e.shiftKey && document.activeElement===first){e.preventDefault();toggle.focus()}
      else if(!e.shiftKey && document.activeElement===toggle){e.preventDefault();first.focus()}
    }
  })
  listen(chapterToggle,'click',()=>chapterToggle.setAttribute('aria-expanded',String(chapterToggle.getAttribute('aria-expanded')!=='true')))
  listen(chapterNav,'focusout',e=>{
    if(e.relatedTarget&&!chapterNav.contains(e.relatedTarget))chapterToggle.setAttribute('aria-expanded','false')
  })

  let activeChapter=-1
  let scheduled=false
  function scrollState(){
    scheduled=false
    const y=Math.max(0,window.scrollY)
    topbar.classList.toggle('scrolled',y>28)
    if(backdrop && y<=backdrop.clientHeight+100){
      const shift=(!reduced.matches && innerWidth>704)?Math.round(y*.13):0
      backdrop.style.transform='translate3d(0,'+shift+'px,0)'
    }
    if(!chapters.length)return
    const bounds=chapters.map(chapter=>chapter.getBoundingClientRect())
    const line=Math.max(innerHeight*.41,chapterNav.offsetHeight+topbar.offsetHeight+10)
    const current=Math.max(0,bounds.findLastIndex(b=>b.top<=line))
    if(current!==activeChapter){
      activeChapter=current
      anchors.forEach((a,i)=>i===current ? a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'))
      $('strong',chapterToggle).textContent=anchors[current].textContent
    }
    const progress=(line-bounds[0].top)/(bounds.at(-1).bottom-bounds[0].top)
    chapterNav.style.setProperty('--chapter-p',Math.min(1,Math.max(0,progress)))
  }
  function paint(){
    if(!scheduled) { scheduled=true; requestAnimationFrame(scrollState) }
  }
  listen(window,'resize',paint,{passive:true})
  listen(window,'scroll',paint,{passive:true})
  listen(window,'pageshow',paint)
  listen(reduced,'change',paint)
  scrollState()
  if('IntersectionObserver' in window && !reduced.matches){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue
        entry.target.classList.add('in-view')
        observer.unobserve(entry.target)
      }
    },{rootMargin:'0px 0px -3% 0px'})
    $$('[data-reveal],.video-card').forEach(el=>{
      if(el.getBoundingClientRect().top>innerHeight*.91)observer.observe(el)
    })
  }
  const opening=$('.hero .scene')
  if(opening){
    opening.classList.add('intro')
    listen(opening,'animationend',()=>opening.classList.remove('intro'),{once:true})
  }
  $$('.video-thumbnail').forEach(img=>{
    const show=()=>{ if(img.naturalWidth>200)img.classList.add('loaded') }
    img.complete?show():listen(img,'load',show)
  })

  function swipe(el,move){
    let start=null
    listen(el,'touchstart',e=>{
      start=e.touches.length===1 ? e.touches[0] : null
    },{passive:true})
    listen(el,'touchcancel',()=>{start=null})
    listen(el,'touchend',e=>{
      if(!start || !e.changedTouches[0])return
      const dx=e.changedTouches[0].clientX-start.clientX
      const dy=e.changedTouches[0].clientY-start.clientY
      start=null
      if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0 ? 1:-1)
    },{passive:true})
  }

  // A single native dialog per page handles images or the YouTube player.
  // Nothing embeds or plays a video until the visitor selects it.
  function openViewer(items,initial,select){
    const video=Boolean(items[initial].dataset.video)
    const media=$('.viewer-media',dialog)
    const name=$('#view-title',dialog)
    const source=$('[data-watch]',dialog)
    const description=$('.viewer-description',dialog)
    dialog.classList.toggle('video-viewer',video)
    source.hidden=!video
    description.hidden=video
    let index
    const show=n=>{
      index=(n+items.length)%items.length
      const item=items[index]
      if(video){
        const frame=document.createElement('iframe')
        frame.title=item.dataset.title
        frame.src='https://www.youtube-nocookie.com/embed/'+item.dataset.video+'?autoplay=1&playsinline=1&rel=0'
        frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen; web-share'
        frame.referrerPolicy='strict-origin-when-cross-origin'
        frame.allowFullscreen=true
        source.href=item.href
        name.textContent=frame.title
        media.replaceChildren(frame)
      }else{
        const photo=new Image()
        photo.alt=$('img',item).alt
        photo.src=item.href
        description.textContent=photo.alt
        name.textContent='Photo '+(index+1)+' of '+items.length
        media.replaceChildren(photo)
        select(index)
      }
    }
    $('.viewer-pagination',dialog).hidden=items.length<2
    const move=d=>show(index+d)
    dialog.move=move
    show(initial)
    dialog.showModal()
    listen(dialog,'close',()=>{
      media.replaceChildren()
      dialog.move=null
      if(!video) items[index].focus({preventScroll:true})
    },{once:true})
  }
  if(dialog && typeof dialog.showModal==='function'){
    listen($('[data-close]',dialog),'click',()=>dialog.close())
    listen(dialog,'click',e=>{if(e.target===dialog)dialog.close()})
    listen($('[data-back]',dialog),'click',()=>dialog.move(-1))
    listen($('[data-forward]',dialog),'click',()=>dialog.move(1))
    listen(dialog,'keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        dialog.move(e.key==='ArrowLeft'?-1:1)
      }
    })
    swipe($('.viewer-media',dialog),d=>{ if(!dialog.classList.contains('video-viewer'))dialog.move?.(d) })
    const videos=$$('[data-video]:not([data-direct])')
    if(!localFile) videos.forEach((a,i)=>listen(a,'click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
      e.preventDefault()
      openViewer(videos,i)
    }))
  }

  $$('[data-gallery]').forEach(gallery=>{
    const slides=$$('[data-slide]',gallery)
    const tabs=$$('[data-go]',gallery)
    let index=0
    function select(n){
      index=(n+slides.length)%slides.length
      slides.forEach((el,i)=>{
        const selected=i===index
        el.classList.toggle('is-current',selected)
        el.inert=!selected
        el.setAttribute('aria-hidden',String(!selected))
        if(el.matches('a'))el.tabIndex=selected?0:-1
      })
      tabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
      $('[data-index]',gallery).textContent=shortCount(index+1)
      $('.progress-track',gallery).style.setProperty('--part',(100*(index+1)/slides.length)+'%')
    }
    select(0)
    const move=d=>select(index+d)
    listen($('[data-prev]',gallery),'click',()=>move(-1))
    listen($('[data-next]',gallery),'click',()=>move(1))
    tabs.forEach((button,i)=>listen(button,'click',()=>select(i)))
    swipe(gallery.classList.contains('hero')?gallery:$('[data-drag]',gallery),move)
    listen(gallery,'keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        move(e.key==='ArrowLeft'?-1:1)
        if(e.target.closest('[data-go]'))tabs[index].focus({preventScroll:true})
        if(e.target.closest('[data-zoom]'))slides[index].focus({preventScroll:true})
      }
    })
    const orderedHomeSlides=document.body.classList.contains('page-home')&&gallery.classList.contains('hero')
    if(slides.length>1)window.setInterval(()=>{
      if(document.hidden||dialog?.open||gallery.matches(':hover')||gallery.contains(document.activeElement))return
      const next=orderedHomeSlides?(index+1)%slides.length:(index+1+Math.floor(Math.random()*(slides.length-1)))%slides.length
      select(next)
    },3500)
    if(dialog?.showModal)slides.forEach((slide,i)=>{
      if(!slide.hasAttribute('data-zoom'))return
      listen(slide,'click',e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
        e.preventDefault()
        openViewer(slides,i,select)
      })
    })
  })


  // The visitor stays in control of sending. Contact details never go to a
  // server here and the draft only lives on the current page.
  $$('.contact-form').forEach(form=>{
    const panel=$('.mail-review',form)
    const draft=$('.draft',form)
    const reopen=$('[data-reopen]',form)
    const copy=$('[data-copy]',form)
    const status=$('[data-result]',form)
    const title=$('h3',panel)
    const hint=$('p',panel)
    const defaultHint=hint.firstChild.nodeValue
    const defaultTitle=title.textContent
    const booking=form.dataset.kind==='booking'
    listen(form,'input',e=>{
      if(!e.target.name)return
      panel.hidden=true
      e.target.setCustomValidity('')
    })
    listen(form,'submit',e=>{
      e.preventDefault()
      for(const control of $$('[required]',form)){
        control.setCustomValidity(control.value.trim()?'':'Please complete this field.')
      }
      if(!form.reportValidity())return
      const entries=[...new FormData(form)].map(([label,value])=>[label,value.trim()])
      const fields=Object.fromEntries(entries)
      const name=[fields['First Name'],fields['Last Name']].filter(Boolean).join(' ')
      const from=(booking?fields['Organization / Church']:'')||name
      const subject=(booking?'Speaking inquiry':'Message for Cooper')+(from?' — '+from:'')+' | Stronger Ministry'
      const body=entries.filter(([,value])=>value).map(([label,value])=>label+(label==='Message'?':\r\n':': ')+value.replace(/\r?\n/g,'\r\n')).join('\r\n\r\n')
      const destination=form.getAttribute('action')+'?subject='+encodeURIComponent(subject)
      const mail=destination+'&body='+encodeURIComponent(body)
      // Preserve very long messages without relying on a mail app's URL limit.
      const large=mail.length>1900
      draft.value=body
      reopen.href=large?destination:mail
      status.textContent=''
      title.textContent=large?'Copy your full message.':defaultTitle
      hint.firstChild.nodeValue=large?'Your draft is long. Copy it below, open your email app, then paste it into a message to ':defaultHint
      panel.hidden=false
      title.focus({preventScroll:true})
      panel.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'})
      if(!large)reopen.click()
    })
    listen(copy,'click',async()=>{
      try {
        await navigator.clipboard.writeText(draft.value)
        status.textContent='Message copied. Paste it into your email to Cooper.'
      }catch{
        draft.focus()
        draft.select()
        draft.setSelectionRange(0,draft.value.length)
        status.textContent='Your message is selected. Choose Copy, then paste it into your email.'
      }
    })
  })
})()

