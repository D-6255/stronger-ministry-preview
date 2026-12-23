import {icon,beat} from './icons.mjs'
import {events} from './photos.mjs'
import {photo,photoURL,link,eyebrow,form,email,socials,socialIcons,socialLink,lightbox,pager,safe} from './layout.mjs'
import { videos } from './videos.mjs'

const heroPhoto=(key,i=0)=>`<div class="scene scene-${key}${i===0?' is-current':''}" data-slide aria-hidden="${i!==0}">${photo(key,'(max-width: 720px) 140vw, 120vw',{eager:i===0})}</div>`
const scrollCue=(anchor,label)=>`<a class="scroll-cue label" href="${anchor}"><span class="mouse" aria-hidden="true"></span>${label}</a>`
const testimonyLink=`href="https://www.youtube.com/watch?v=${videos[2][0]}" data-video="${videos[2][0]}" data-title="${safe(videos[2][1])}" target="_blank" rel="noopener"`
const headline=(title,desc,category,img,cta='')=>`
  <section class="masthead dark">
    <div class="backdrop">${heroPhoto(img)}</div>
    <div class="container mast-copy">${eyebrow(category)}
      <h1 class="display">${title}</h1>
      <p class="subtitle">${desc}</p>
      ${cta}
    </div>
  </section>`

export function home(){
  const photos=['stage','wheelchair','pulpit','portrait']
  return `
  <section class="hero dark" aria-label="Stronger Ministry" data-gallery aria-roledescription="carousel">
    <div class="backdrop" data-drag>${photos.map(heroPhoto).join('')}</div>
    <div class="container hero-content">
      ${eyebrow('Cooper Roy <span class="divider"></span> Evangelist &amp; Speaker')}
      <h1 class="display"><span class="headline-line">God Still Writes</span> <span class="headline-line"><em>Redemption</em> Stories.</span></h1>
      <p class="subtitle">Cooper’s testimony of <span>“a story only God can write”</span></p>
      <div class="actions">
        ${link('/coopers-story/','Cooper’s Story','solid','book')}
        ${link('/book-cooper/','Book Cooper','outline','calendar')}
      </div>
    </div>
    <div class="container hero-bottom">
      ${scrollCue('#about','Scroll to explore')}
      ${pager(photos.length,'slide')}
    </div>
  </section>
  <section class="about container two-col section-space" id="about" aria-labelledby="about-title">
    <div class="prints" data-reveal>
      <a class="main-print" ${testimonyLink} aria-label="Watch Cooper’s Story">
        ${photo('portrait','(min-width: 900px) 40vw, 84vw')}
        <span class="film-caption"><span class="play-symbol">${icon('play',18)}</span> Watch Cooper’s Story</span>
      </a>
      <div class="snapshot">${photo('trailer','(min-width: 900px) 27vw, 60vw')}</div>
    </div>
    <div class="copy about-copy" data-reveal>
      ${eyebrow('About the ministry')}
      <h2 id="about-title">Stronger <em>Ministry</em></h2>
      <p>Cooper Roy is an evangelist, survivor, and most importantly a follower of Jesus Christ. After a life-altering accident, Cooper experienced God's saving grace in a radical way and now travels the country preaching and speaking.</p>
      <p>Through Stronger Ministry, Cooper brings a message of hope, redemption, and the saving power of Jesus Christ to churches, ministries, communities and events across America.</p>
      ${link('/coopers-story/','Read Cooper’s Story','dark-btn','book')}
    </div>
  </section>
  <nav class="explore container" aria-label="Explore Stronger Ministry" data-reveal>
    ${[['stage','Speaking Inquiries','book-cooper','calendar'],['wreck','Cooper’s Story','coopers-story','book'],['triptych','Media','media','play']].map(([img,title,slug,i])=>`
    <a class="explore-link dark" href="/${slug}/">
      ${photo(img,'(max-width: 700px) 92vw, 32vw',{alt:''})}
      <span class="explore-caption">${title}<span class="link-symbol">${icon(i,21)}</span></span>
    </a>`).join('')}
  </nav>
  <section class="connect section-space" id="email-cooper" aria-labelledby="connect-title">
    <div class="container two-col">
      <div class="copy connect-copy" data-reveal>
        ${eyebrow('Contact')}
        <h2 id="connect-title">Connect <em>Today</em></h2>
        ${email()}
        ${socialIcons()}
      </div>
      ${form('contact')}
    </div>
  </section>${lightbox()}`
}

const chapters=[
  {id:'the-crash',label:'The Crash',meta:'September 24, 2024',title:'The <em>Crash</em>',pictures:['highway','wreck'],
    body:`<p>Cooper Roy — a 19-year-old from Fair Grove, Missouri — was hit in a devastating 140mph collective head-on collision from a wrong way driver. He was rushed to Mercy Hospital, fighting for his life.</p>
    <p>As his family arrived at the hospital an hour later, It wasn't clear if Cooper would survive through his first CT scan. They saw him right before he was sent back.</p>`},
  {id:'the-recovery',label:'The Recovery',meta:'Mercy Hospital',title:'The <em>Recovery</em>',pictures:['bedside','intensiveCare','treatment'],
    body:`<p>What followed was a miraculous journey of recovery, faith, and a deepened understanding of God's grace. Cooper's survival became more than a medical story — it became a testimony to the power of Jesus Christ.</p>`},
  {id:'miracles',label:'Miracle After Miracle',meta:'40 operations <span>(and counting)</span>',title:'Miracle After <em>Miracle</em>',pictures:['recovery','wheelchair'],
    body:`<p>Cooper's father Brian said he "doesn't know what an unanswered prayer looks like" when it comes to Cooper's fight. God kept doing miracle after miracle through 40 operations while Cooper was in the hospital.</p>
      <blockquote class="chapter-verse"><p>“I have said these things to you, that in me you may have peace. In the world you will have tribulation. But take heart; <em>I have overcome the world.</em>”</p><cite>— John 16:33 ESV</cite></blockquote>`},
  {id:'the-call',label:'Answering the Call',meta:'Answering the Call',title:'Stronger <em>Ministry</em>',pictures:['pulpit','trailer','triptych'],
    body:`<p>Today, 53 operations later, Cooper travels across the states with his Bible, his story, and his car on a trailer — testifying of God's goodness from word and testimony.</p>
      <p>Stronger Ministry exists to share the great news that no matter what trauma you've faced, God's redemption is available to all through the death, burial, and resurrection of Jesus Christ.</p>
      <blockquote class="chapter-verse"><p>“God might not change your current situation — but in His eternal victory from the grave, God can change your ending.”</p><cite>— Cooper Roy</cite></blockquote>`}
]

function galleryFrame(key,i,total,label,sizes){
  return `<a class="gallery-image ${i===0?'is-current':''}" data-slide data-zoom href="${photoURL(key)}" aria-label="View ${label} photo ${i+1} of ${total} full screen">
    ${photo(key,sizes)}
    <span class="zoom">${icon('zoom',18)}</span>
  </a>`
}

export function story(){
  return `
  ${headline('Cooper’s <em>Story</em>','A testimony of survival, faith, and the redemptive power of Jesus Christ.','Testimony','wheelchair',
    `<div class="actions story-actions"><a class="btn solid" ${testimonyLink}>${icon('play',18)} Watch His Story</a>${scrollCue('#the-crash','Read the story')}</div>`)}
  <div class="testimony" data-testimony>
    <nav class="chapter-nav" aria-label="Story chapters">
      <div class="container">
        <button type="button" class="chapter-toggle" aria-expanded="false" aria-controls="chapter-links"><span>Chapters</span><strong>The Crash</strong>${icon('down',18)}</button>
        <div id="chapter-links">
          ${chapters.map(({id,label},i)=>`<a href="#${id}"${i?'':' aria-current="step"'}><span></span>${label}</a>`).join('')}
        </div>
      </div>
      <div class="chapter-progress"></div>
    </nav>
    <div class="container chapters">
    ${chapters.map(({id,label,meta,title,pictures,body})=>`
      <article class="chapter" id="${id}" data-chapter aria-labelledby="${id}-title">
        <div class="copy chapter-copy" data-reveal>
          ${eyebrow(meta)}
          <h2 id="${id}-title">${title}</h2>
          ${body}
        </div>
        <div class="photo-set" data-gallery data-reveal aria-label="${label} photos" aria-roledescription="carousel" role="region">
          <div class="gallery-stack" data-drag>${pictures.map((img,i)=>galleryFrame(img,i,pictures.length,label,'(max-width: 850px) 92vw, 45vw')).join('')}</div>
          ${pager(pictures.length)}
        </div>
      </article>`).join('')}
    </div>
  </div>
  <section class="story-end dark">
    <div class="backdrop">${photo('portrait','100vw')}</div>
    <div class="container">
      ${eyebrow('The message is simple:')}
      <blockquote><p>“God still writes <em>redemption stories.</em>”</p><cite>— Cooper Roy</cite></blockquote>
      <div class="actions">${link('/book-cooper/','Book Cooper to Speak','solid','calendar')}${link('/good-news/','The Good News','outline')}</div>
    </div>
  </section>
  ${lightbox()}`
}

export function book(){
  const features=[
    ['globe','Available Nationwide','Cooper travels across the United States for speaking engagements.'],
    ['book','Gospel-Centered Message','Every message centers on the death, burial, and resurrection of Jesus Christ.'],
    ['mail','Direct Contact',email()]
  ]
  return `
  ${headline('Gospel-Centered<br><em>Preaching and Speaking</em>','Inviting churches, ministries, events, schools, and gatherings to hear a story of redemption.','Book Cooper to Speak','pulpit',
    `<div class="actions">${link('#inquiry','Send an Inquiry','solid','mail')}${link('#past-events','Past Events','outline','camera')}</div>`)}
  <section class="container two-col booking section-space">
    <div class="copy expectations" data-reveal>
      ${eyebrow('Speaking Inquiries')}
      <h2>What to <em>Expect</em></h2>
      <p>Cooper brings an authentic, powerful testimony of survival and faith. He travels as an evangelist across the United States to share the Gospel of Jesus Christ from word and personal testimony.</p>
      <ul class="feature-list">${features.map(([symbol,title,text])=>`
        <li><span>${icon(symbol,24)}</span><div><h3>${title}</h3><p>${text}</p></div></li>`).join('')}</ul>
      <a class="listen-link" href="/media/#sermons">${icon('play',18)} Watch Cooper’s Sermons</a>
    </div>
    <div class="booking-form" id="inquiry">
      <h2>Send an <em>Inquiry</em></h2>
      ${form('booking')}
    </div>
  </section>
  <section id="past-events" class="past-events dark section-space" data-gallery aria-labelledby="event-title" aria-roledescription="carousel">
    <div class="container">
      <div class="section-title" data-reveal><div>${eyebrow('Stronger Ministry')}<h2 id="event-title">Past <em>Events</em></h2></div>${pager(events.length)}</div>
      <div class="gallery-stack" data-drag>${events.map((key,i)=>galleryFrame(key,i,events.length,'past event','(max-width: 850px) 92vw, 86vw')).join('')}</div>
      <div class="thumbnails">${events.map((img,i)=>`<button type="button" data-go="${i}" aria-label="Show past event photo ${i+1}" aria-pressed="${i===0}">${photo(img,'170px',{alt:''})}</button>`).join('')}</div>
    </div>
  </section>
  ${lightbox()}`
}


function videoCard([id,title,poster,runtime,{direct,smallPoster}={}]) {
  return `<a class="video-card" ${direct?'data-direct ':''}data-video="${id}" data-title="${safe(title)}" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" aria-label="Play ${safe(title)}, ${runtime}${direct?', opens on YouTube in a new tab':''}">
    <span class="poster dark">
      ${photo(poster,'(max-width: 650px) 90vw, 44vw',{alt:''})}
      <img class="video-thumbnail" width="480" height="360" loading="lazy" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg"${smallPoster?'':` srcset="https://i.ytimg.com/vi/${id}/hqdefault.jpg 480w, https://i.ytimg.com/vi/${id}/maxresdefault.jpg 1280w" sizes="(max-width: 704px) 90vw, 44vw"`} alt="">
      <span class="play-symbol">${icon('play',25)}</span>
      <span class="runtime">${runtime}</span>
    </span>
    <span class="video-caption">${safe(title)} ${direct?'<span class="offsite">'+icon('youtube',21)+' Watch on YouTube</span>':icon('youtube',22)}</span>
  </a>`
}

export function media(){
  const links=socials.map(s=>s[0]==='TikTok'?['TikTok','https://www.tiktok.com/@strongerministry','@strongerministry']:s)
  const nav=`<nav class="actions media-links" aria-label="Media sections">${link('#sermons','Sermons','solid','play')}${link('#podcast','Podcast','outline','headphones')}${link('#socials','Socials','outline','instagram')}</nav>`
  return `
    ${headline('Watch. Listen.<br><em>Connect.</em>','Sermons, podcast episodes, and every place you can follow Cooper’s ministry online.','Media &amp; Messages','prayer',nav)}
    <div class="container media-collection">
      <section class="library section-space" id="sermons">
        <h2 data-reveal><span>(Some of) Cooper’s</span> Sermons</h2>
        <div class="video-grid">${videos.slice(0,4).map(videoCard).join('')}</div>
      </section>
      <section class="library section-space" id="podcast">
        <h2 data-reveal><span>Cooper’s</span> Podcast Visits</h2>
        <div class="video-grid">${videos.slice(4).map(videoCard).join('')}</div>
      </section>
    </div>
    <section class="network dark section-space" id="socials">
      <div class="container two-col">
        <div class="copy" data-reveal>${eyebrow('Stay connected')}
          <h2>Follow <em>Along</em></h2><p>Stay connected with Cooper’s ministry through Social Media</p>
        </div>
        <div class="social-list">${links.map(([name,url,account])=>`<a ${socialLink(name,url)}>${icon(name.toLowerCase(),25)}<span>${name}</span><small>${safe(account)}</small></a>`).join('')}</div>
      </div>
    </section>${lightbox()}`
}

function verse(text,source){
  return `<blockquote class="scripture" data-reveal>${beat}<p>${text}</p><cite>— ${source} ESV</cite></blockquote>`
}

export function news(){
  return `
    ${headline('The <em>Good News</em>','The greatest story ever told — and it’s for you.','The Gospel','cross',scrollCue('#gospel','Read the Gospel'))}
    <article class="gospel" id="gospel">
      <div class="reading copy" data-reveal>
        <h2>What Is the <em>Gospel?</em></h2>
        <p>The word "Gospel" means "good news." And the good news is this: God loves you. Despite our failures, our sins, and our brokenness — God made a way. The bad news is this: You can’t fix yourself.</p>
        <p>Jesus Christ, the Son of God, came to earth, lived a perfect life, and willingly gave His life on the cross to pay the penalty for all the sins of those who believe in Him. He was buried, and on the third day, He rose from the dead — conquering sin and death forever.</p>
      </div>
      ${verse('For God so loved the world, that he gave only Son, that whoever believes in him should not perish but have eternal life.','John 3:16')}
      <div class="reading copy" data-reveal>
        <h2>How Do I Receive <em>Salvation?</em></h2>
        <p>The Bible says that if you confess with your mouth that Jesus is Lord and believe in your heart that God raised Him from the dead, you will be saved (Romans 10:9)</p>
        <p>It's not about being good enough. It's not about earning it. It's about trusting in what Jesus already did for you. That's the Gospel message - Jesus Christ's death, burial, and resurrection.</p>
      </div>
      ${verse('For by grace you have been saved through faith. And this is not your own doing; it is the gift of God.','Ephesians 2:8')}
    </article>
    <section class="invitation dark section-space">
      <div class="backdrop">${photo('field')}</div>
      <div class="container" data-reveal>
        <p>If you have questions, want to know more, or want to talk to someone about taking the next right step - reach out to Cooper! He would love to share more with you.</p>
        <div class="actions">${link('/#email-cooper','Connect with Cooper','solid','mail')}${link('/coopers-story/','Read Cooper’s Story','outline','book')}</div>
      </div>
    </section>`
}

export function donate(){
  return `<section class="support dark">
    <div class="backdrop">${heroPhoto('field')}</div>
    <div class="container mast-copy">${eyebrow('Donate')}
      <h1 class="display">Coming <em>Soon!</em></h1>
      <p class="subtitle">but you can still support by <strong>PRAYER!</strong></p>
      <div class="actions">${link('/#email-cooper','Connect with Cooper','solid','mail')}</div>
    </div>
  </section>`
}
export function missing(){
  return `<section class="support dark"><div class="container mast-copy">${eyebrow('404')}<h1 class="display">Page <em>not found</em></h1><div class="actions">${link('/','Return Home')}</div></div></section>`
}

