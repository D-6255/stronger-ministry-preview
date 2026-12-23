import {readFile, writeFile, mkdir} from 'node:fs/promises'
import {JSDOM,VirtualConsole} from 'jsdom'
import {createHash} from 'node:crypto'
import sharp from 'sharp'

const slugs = {home:'', 'coopers-story':'coopers-story','book-cooper':'book-cooper',media:'media','good-news':'coopers-story-1',donate:'donate-page'}
const base = 'https://www.strongerministry.com/'
const clean = t => (t||'').replace(/[\u200B\uFEFF]/g,'').replace(/\s+/g, ' ').trim()
const distinct = arr=>[...new Set(arr)]
const originals=JSON.parse(await readFile('source/inventory.json','utf8')).originals
const inventory=await Promise.all(originals.map(async({file,bytes},i)=>{
  const buf=await readFile('source/originals/'+file)
  if(bytes!==buf.length)throw new Error('Original size mismatch: '+file)
  const {width,height,orientation}=await sharp(buf).metadata()
  return {id:file.slice(7,13),file,width,height,orientation,hash:createHash('sha256').update(buf).digest('hex'),pages:[]}
}))
const pages={}
await mkdir('qa',{recursive:true})
for(const [slug,path] of Object.entries(slugs)){
  const html=await readFile('source/pages/'+slug+'.html','utf8')
  const dom=new JSDOM(html,{url:base+path,virtualConsole:new VirtualConsole()})
  const {document:d}=dom.window
  const all=(s)=>[...d.querySelectorAll(s)]
  const attr=(e)=>Object.fromEntries([...e.attributes].filter(a=>!['class','style','id'].includes(a.name)).map(a=>[a.name,a.value.slice(0,400)]))
  const links=all('a').map(a=>[clean(a.textContent)||a.getAttribute('aria-label')||a.querySelector('img')?.alt,a.href])
  const media=all('iframe,video,source,audio').map(attr)
  const imageFile=img=>img.closest('wow-image')?.getAttribute('data-image-info')?.match(/56619a_[0-9a-f]{32}~mv2\.\w+/)?.[0]||img.src
  const images=all('img').map(img=>({alt:img.alt,file:imageFile(img)}))
  const controls=all('input,textarea,select,button').map(e=>[e.tagName,clean(e.textContent),attr(e)])
  const files=distinct(html.match(/[a-f\d]{6}_[a-f\d]{32}(?:~mv2)?\.(?:png|jpe?g|webp|avif|gif|mp4|svg)/gi)||[])
  const videos=distinct(html.replace(/\\u002f/gi,'/').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/|vimeo.com\/|video\.wixstatic\.com\/|spotify\.com\/)[^"'<\s&\\]+/gi)||[])
  for(const obj of inventory){if(files.includes(obj.file))obj.pages.push(slug)}
  all('script,style,noscript,template,svg').forEach(el=>el.remove())
  const text=[]
  const walk=node=>{
    if(node.nodeType===3&&clean(node.nodeValue))text.push(clean(node.nodeValue))
    if(node.tagName==='IMG')text.push('[Photo: '+imageFile(node)+' '+node.alt+']')
    if(node.tagName==='IFRAME')text.push('[Video: '+node.src+']')
    for(const child of node.childNodes)walk(child)
  }
  walk(d.body)
  const copy=all('h1,h2,h3,h4,h5,h6,p,li,label,blockquote').filter(n=>!n.querySelector('p,li,label')).map(n=>clean(n.textContent)).filter(Boolean)
  pages[slug]={source:base+path,title:d.title,description:d.querySelector('meta[name=description]')?.content,copy,text,links,media,images,controls,files,videos}
  console.log('\n####',slug,d.title,'\n',pages[slug].description,'\n'+text.join('\n'))
  console.log('Videos:',videos)
  dom.window.close()
}
await writeFile('qa/inventory.json',JSON.stringify({inventory,pages},null,2))
console.log(inventory.map(({id,width,height,hash,pages})=>[id,width,height,hash.slice(0,8),...pages].join(' ')).join('\n'))
