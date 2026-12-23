import {mkdir,writeFile,rm,copyFile,readdir,readFile} from 'node:fs/promises'
import {dirname} from 'node:path'
import {prepareFonts,preparePhotos} from './assets.mjs'
import {layout,pages,initPhotos,urlMetadata} from '../src/layout.mjs'
import * as render from '../src/pages.mjs'
import {mark} from '../src/icons.mjs'
import {aliases,siteURL,absoluteURL,basePath} from '../src/paths.mjs'

// Keep the Pages files in place even during cleanup and interrupted rebuilds.
await mkdir('dist',{recursive:true})
const pagesFiles={'CNAME':siteURL.hostname,'.nojekyll':''}
const existing=await readdir('dist')
for(const [name,contents] of Object.entries(pagesFiles)){
  const file='dist/'+name
  if(!existing.includes(name)||await readFile(file,'utf8')!==contents)await writeFile(file,contents)
}
for(const entry of existing){
  if(!Object.hasOwn(pagesFiles,entry))await rm('dist/'+entry,{recursive:true,force:true})
}
await mkdir('dist/assets')
const manifest=await preparePhotos()
initPhotos(manifest)
await prepareFonts()
for (const file of ['site.css','site.js','static.css']) await copyFile('src/'+file,'dist/assets/'+file)
const favicon=mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('<path ','<rect width="56" height="50" fill="#141e27" rx="8"/><path ').replace('currentColor','#fffdf5')
await writeFile('dist/assets/cross.svg',favicon)
const urls=[]
for(const [key,[title,path]] of Object.entries(pages)){
  if(!render[key]) continue
  const dest='dist'+path+(path.endsWith('/')?'index.html':'')
  await mkdir(dirname(dest),{recursive:true})
  await writeFile(dest,layout(key,render[key]()))
  if(key!=='missing')urls.push(absoluteURL(path))
  console.log('✓ '+title+'  '+dest)
}
// Static redirects work without JavaScript or host-specific routing rules.
for(const [slug,to] of Object.entries(aliases)){
  await mkdir('dist/'+slug,{recursive:true})
  await writeFile('dist/'+slug+'/index.html',`<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex, follow">
  ${urlMetadata(to)}
  <meta http-equiv="refresh" content="0;url=${to}">
  <title>Stronger Ministry</title>
</head><body><a href="${to}">Continue to Stronger Ministry</a></body></html>
`)
}
await writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`)
await writeFile('dist/robots.txt',`User-agent: *\nAllow: ${basePath}\n\nSitemap: ${absoluteURL('/sitemap.xml')}\n`)
console.log('Built '+Object.keys(manifest).length+' responsive photo sets and static site for '+siteURL)

