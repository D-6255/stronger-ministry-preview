import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import {photos} from '../src/photos.mjs'

const hash = input => createHash('sha256').update(input).digest('hex')
const cache = '.cache/photos'
const base = 'dist/assets'
const original = 'source/originals/'
const catalog = JSON.parse(await fs.readFile('source/inventory.json','utf8')).originals
const file = id => original+catalog.find(item=>item.file.startsWith('56619a_'+id)).file

async function cached(photo, target, options, generate) {
  const tmp = cache+'/'+hash(JSON.stringify([photo,target,options]))+'.webp'
  try { await fs.copyFile(tmp,target) } catch {
    await generate().toFile(tmp)
    await fs.copyFile(tmp,target)
  }
}

export async function preparePhotos(){
  await fs.mkdir(base+'/photos',{recursive:true})
  await fs.mkdir(cache,{recursive:true})
  const manifest={}
  const sources=new Set()
  for(const [name,[key,alt]] of Object.entries(photos)){
    const data=await fs.readFile(file(key))
    const id=hash(data)
    sources.add(id)
    const {width,height}= (await sharp(data).metadata()).autoOrient
    const widths=[480,900,1440,1920].filter(w=>w<width*.92)
    if(width<=2200) widths.push(width)
    const quality=['stage','portrait','pulpit','sanctuary','prayer','wheelchair'].includes(name)?86:81
    await Promise.all(widths.map(w=>cached(id,base+'/photos/'+name+'-'+w+'.webp',{w,quality},
       ()=>sharp(data).autoOrient().resize({width:w}).webp({quality,effort:5}))))
    manifest[name]={width,height,widths,alt}
  }
  const logo = await fs.readFile(file('32c861'))
  sources.add(hash(logo))
  await sharp(logo).resize({width:1000}).png({palette:true}).toFile(base+'/stronger-ministry.png')
  // A share card made solely from the original Stronger Ministry photo.
  await sharp(file('280038')).resize(1200,630,{position:'centre'}).jpeg({quality:88,mozjpeg:true}).toFile(base+'/share.jpg')
  for(const {file,bytes} of catalog){
    const data=await fs.readFile(original+file)
    if (data.length!==bytes||!sources.has(hash(data))) throw new Error('Check source file: '+file)
  }
  return manifest
}
export async function prepareFonts(){
  const folder=base+'/fonts'
  await fs.mkdir(folder,{recursive:true})
  const fraunces='node_modules/@fontsource/fraunces'
  const inter='node_modules/@fontsource-variable/inter'
  for (const [source,dest] of [
    [fraunces+'/files/fraunces-latin-400-normal.woff2','fraunces.woff2'],
    [fraunces+'/files/fraunces-latin-400-italic.woff2','fraunces-italic.woff2'],
    [inter+'/files/inter-latin-wght-normal.woff2','inter.woff2'],
    [inter+'/LICENSE','inter-LICENSE.txt'], [fraunces+'/LICENSE','fraunces-LICENSE.txt']
  ]) await fs.copyFile(source,folder+'/'+dest)
}
