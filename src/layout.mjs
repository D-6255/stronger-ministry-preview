import {icon,mark,beat} from './icons.mjs'
import {basePath,absoluteURL} from './paths.mjs'

export const address = 'cooper@strongerministry.com'
// The supplied handle https://www.youtube.com/@roopercoy returned 404.
// Keep working recordings reachable while the ministry confirms its handle.
export const videoLibrary = '/media/#sermons'
export const socials = [
  ['Instagram','https://www.instagram.com/cooper_roy12/','@cooper_roy12'],
  ['Facebook','https://www.facebook.com/coop.yor/','coop.yor'],
  ['YouTube',videoLibrary,'Sermons & podcasts'],
  ['TikTok','https://www.tiktok.com/@truck_survivor2024','@truck_survivor2024']
]
export const pages = {
  home:['Home','/', 'Stronger Ministry | Cooper Roy', 'God Still Writes Redemption Stories. Hear Cooper Roy’s testimony and invite him to share the Gospel of Jesus Christ at your church, school or event.'],
  story:['Cooper’s Story','/coopers-story/','Cooper’s Story | Stronger Ministry','A testimony of survival, faith, and the redemptive power of Jesus Christ.'],
  book:['Book Cooper','/book-cooper/','Book Cooper Roy to Speak | Stronger Ministry','Gospel-centered preaching and speaking. Invite Cooper Roy to your church, ministry, school or gathering.'],
  media:['Media','/media/','Sermons & Podcast Visits | Stronger Ministry','Sermons, podcast episodes, and every place you can follow Cooper’s ministry online.'],
  news:['Good News','/good-news/','The Good News | Stronger Ministry','What is the Gospel? The greatest story ever told — and it’s for you.'],
  donate:['Donate','/donate/','Donate | Stronger Ministry','Support Stronger Ministry through prayer.'],
  contact:['Contact','/#email-cooper'],
  missing:['Page not found','/404.html','Page not found | Stronger Ministry','Return to Stronger Ministry.']
}
export const safe = s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export const count = i => String(i).padStart(2,'0')
export const eyebrow = label=>`<p class="eyebrow">${beat}${label}</p>`
export const email = (cls='inline-email')=>`<a class="${cls}" href="mailto:${address}">${address}</a>`
export const link = (url,label,kind='solid',symbol='')=>`<a href="${url}" class="btn ${kind}">${symbol?icon(symbol,20):''}<span>${label}</span></a>`
export const brand=()=>`<a class="brand" href="${basePath}" aria-label="Stronger Ministry home">${mark}<span class="brand-name">Stronger<span>Ministry</span></span></a>`
export const socialLink=(name,url)=>url.startsWith('/') ? `href="${url}" aria-label="${name} sermons and podcast visits"` : `href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${name} (opens in a new tab)"`
export const socialIcons=()=>`<div class="socials">${socials.map(([name,url])=>`<a ${socialLink(name,url)}>${icon(name.toLowerCase(),21)}</a>`).join('')}</div>`
export const navLink=(key,current)=>`<a href="${pages[key][1]}"${key===current?' aria-current="page"':''}>${pages[key][0]}</a>`
const header = current => `
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header" data-nav>
    <div class="container nav-inner">
      ${brand()}
      <nav class="main-nav" id="main-nav" aria-label="Main navigation">
        ${['home','story','media','news','donate','contact'].map(item=>navLink(item,current)).join('')}
        <div class="nav-social">${socialIcons()}</div>
      </nav>
      <a class="btn solid nav-cta" href="${current==='book'?'#inquiry':pages.book[1]}"${current==='book'?' aria-current="page"':''}>${icon('calendar',19)}<span>Book Cooper</span></a>
      <button class="menu-toggle" aria-controls="main-nav" aria-expanded="false" aria-label="Open menu" type="button">${icon('menu',26)}${icon('close',26)}</button>
    </div>
  </header>`

const footer=current=>`
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">${brand()}<p>The Gospel ministry.</p></div>
        <div class="footer-links">
          <h2 class="label">Quick Links</h2>
          <nav aria-label="Footer">${['home','story','book','media','news','donate','contact'].map(key=>navLink(key,current)).join('')}</nav>
        </div>
        <div class="footer-contact">
          <h2 class="label">Connect</h2>${email()}${socialIcons()}
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Stronger Ministry</span>
        <a href="#top">Back to top ${icon('up',16)}</a>
      </div>
    </div>
  </footer>`

let manifest
export function initPhotos(photos){manifest=photos}
export const photoURL=(key,w=Infinity)=>{
  const {widths}=manifest[key]
  return `/assets/photos/${key}-${widths.find(n=>n>=w)??widths.at(-1)}.webp`
}
export function photo(key, sizes='100vw',opts={}){
  const {alt,width,height,widths}=manifest[key]
  const candidates=widths.map(w=>photoURL(key,w)+' '+w+'w').join(', ')
  return `<img data-photo="${key}" src="${photoURL(key,900)}" srcset="${candidates}" sizes="${sizes}" width="${width}" height="${height}" alt="${safe(opts.alt??alt)}"${opts.eager?' loading="eager" fetchpriority="high"':' loading="lazy" decoding="async"'}${opts.cls?' class="'+opts.cls+'"':''}>`
}

export function pager(total,what='photo'){
  return `<div class="pager">
      <span class="counter" aria-live="polite" aria-atomic="true"><span class="sr-only">${what} </span><b data-index>01</b> <span class="sr-only"> of </span><span class="progress-track" style="--part:${100/total}%"><span></span></span> ${count(total)}</span>
      <button type="button" class="round" aria-label="Previous ${what}" data-prev>${icon('previous')}</button>
      <button type="button" class="round" aria-label="Next ${what}" data-next>${icon('next')}</button>
    </div>`
}

export const lightbox = () => `
  <dialog id="viewer" aria-labelledby="view-title" class="viewer">
    <div class="viewer-inner">
      <div class="viewer-head">
        <span id="view-title" class="label" aria-live="polite"></span>
        <button data-close type="button" class="round" aria-label="Close viewer" autofocus>${icon('close')}</button>
      </div>
      <div class="viewer-media"></div>
      <div class="viewer-foot">
        <a target="_blank" rel="noopener" data-watch hidden>${icon('youtube',22)} Watch on YouTube</a>
        <span class="viewer-description" hidden></span>
        <div class="viewer-pagination"><button type="button" class="round" data-back aria-label="Previous">${icon('previous')}</button>
        <button type="button" class="round" data-forward aria-label="Next">${icon('next')}</button></div>
      </div>
    </div>
  </dialog>`

export function form(kind) {
  const booking=kind==='booking'
  const input=(id,name,opts={})=>`
    <div class="field ${opts.half?'half':''}">
      <label for="${kind}-${id}">${name}${opts.required?' <span aria-hidden="true">*</span>':''}</label>
      <input id="${kind}-${id}" name="${name}" type="${opts.type||'text'}" autocomplete="${id}" maxlength="${opts.type==='email'?254:120}" ${opts.required?'required':''} ${opts.hint?'placeholder="'+opts.hint+'"':''}>
    </div>`
  const title=booking?'Send an Inquiry':'Connect Today'
  return `<form class="contact-form" data-kind="${kind}" aria-label="${title}" method="post" action="mailto:${address}" enctype="text/plain">
    <div class="form-fields">
      ${input('given-name','First Name',{half:true,required:!booking})}
      ${input('family-name','Last Name',{half:true,required:!booking})}
      ${input('email','Email',{type:'email',required:true,half:!booking})}
      ${booking?input('organization','Organization / Church',{hint:'Your church or organization'}):input('tel','Phone',{type:'tel',half:true})}
      <div class="field"><label for="${kind}-message">Message${!booking?' <span aria-hidden="true">*</span>':''}</label>
        <textarea id="${kind}-message" name="Message" rows="4" placeholder="${booking?'Tell us about your event.':'How can we connect?'}" ${booking?'':'required'}></textarea>
      </div>
    </div>
    <div class="submit-line">
      <button class="btn ${booking?'solid':'dark-btn'}" type="submit">${icon('mail',20)} <span>${booking?'Send Inquiry':'Send Message'}</span></button>
      <small>Review and send in your email app.</small>
    </div>
    <section class="mail-review" hidden aria-label="Email draft">
      <h3 tabindex="-1">Your email draft is ready.</h3>
      <p>Send it in your email app. If it didn’t open, copy the message below and email it to ${email()}.</p>
      <textarea rows="5" class="draft" aria-label="Copy of your message" readonly></textarea>
      <div class="review-controls"><button type="button" class="btn dark-btn" data-copy>${icon('copy',17)}<span>Copy message</span></button><a class="text-link" data-reopen href="mailto:${address}">Open email app</a></div>
      <p data-result role="status"></p>
    </section>
  </form>`
}

// Fragments such as the contact form identify a section of the canonical page.
export function urlMetadata(route) {
  const canonical=absoluteURL(route.split('#')[0])
  return `<link rel="canonical" href="${canonical}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${absoluteURL('/assets/share.jpg')}">
  <meta property="og:image:alt" content="Cooper Roy speaking onstage at a Stronger Ministry event">`
}

export function layout(key, content) {
  const [,route,title,summary]=pages[key]
  return `<!doctype html>
<html lang="en" data-base-path="${basePath}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>${safe(title)}</title>
  <meta name="description" content="${safe(summary)}">
  <meta name="theme-color" content="#10171a">
  <meta name="robots" content="${key==='missing'?'noindex, nofollow':'index, follow'}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Stronger Ministry">
  <meta property="og:title" content="${safe(title)}">
  <meta property="og:description" content="${safe(summary)}">
  ${urlMetadata(route)}
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="/assets/cross.svg">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/fraunces.woff2">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/fraunces-italic.woff2">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/inter.woff2">
  <link rel="stylesheet" href="/assets/site.css">
  <noscript><link rel="stylesheet" href="/assets/static.css"></noscript>
  <script src="/assets/site.js" defer></script>
</head>
<body id="top" class="page-${key}">${header(key)}
  <main id="main" tabindex="-1">
    ${content}
  </main>${footer(key)}
  <script data-file-preview>
    if (location.protocol === 'file:') {
      const root = new URL('${route==='/'||key==='missing'?'./':'../'}', location.href)
      const script = document.createElement('script')
      script.src = new URL('assets/site.js', root)
      document.body.append(script)
    }
  </script>
</body>
</html>`
}

