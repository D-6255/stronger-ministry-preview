import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { basePath } from '../src/paths.mjs'

const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.jpg':'image/jpeg','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'}
const root=resolve('dist')
export async function preview(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const {pathname,search} = new URL(req.url, 'http://localhost')
      let file = resolve(root, '.'+decodeURIComponent(pathname))
      if (file!==root && !file.startsWith(root+sep)) throw new Error()
      if ((await stat(file)).isDirectory()) {
        if (!pathname.endsWith('/')) {
          res.writeHead(301, { Location: pathname + '/' + search })
          return res.end()
        }
        file=resolve(file,'index.html')
      }
      const data=await readFile(file)
      res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'})
      res.end(data)
    } catch {
      res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'})
      res.end(await readFile(resolve(root, '404.html')).catch(()=>'Page not found'))
    }
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(port, '127.0.0.1', ok))
  const origin='http://127.0.0.1:'+server.address().port
  return { origin, site:origin+basePath, close:()=>server.close() }
}
if(pathToFileURL(process.argv[1]).href === import.meta.url) {
  const {site} = await preview(Number(process.env.PORT)||4128)
  console.log('Preview available at '+site)
}
