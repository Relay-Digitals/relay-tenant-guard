// Universal production server for the Relay web apps. Handles BOTH:
//   • TanStack Start (SSR): dist/server/server.js exports { fetch } + static dist/client
//   • TanStack Router SPA:  dist/index.html + dist/assets (SPA fallback to index.html)
// Auto-detects which build is present. Run from an app dir: `node serve.mjs`.
import { createServer } from 'node:http'
import { Readable } from 'node:stream'
import { readFile, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, extname, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('.', import.meta.url))
const PORT = Number(process.env.PORT) || 3000
const HOST = process.env.HOST || '0.0.0.0'

const ssrEntry = join(dir, 'dist', 'server', 'server.js')
const isSSR = existsSync(ssrEntry)
const CLIENT = isSSR ? join(dir, 'dist', 'client') : join(dir, 'dist')

let handler = null
if (isSSR) {
  const entry = await import('./dist/server/server.js')
  handler =
    entry.default?.fetch || entry.server?.fetch || entry.fetch ||
    (typeof entry.default === 'function' ? entry.default : null)
}

const MIME = {
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.html': 'text/html', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.webp': 'image/webp', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
  '.map': 'application/json', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json',
}

async function readFileMaybe(fp) {
  try {
    const s = await stat(fp)
    if (!s.isFile()) return null
    return { buf: await readFile(fp), type: MIME[extname(fp)] || 'application/octet-stream' }
  } catch {
    return null
  }
}

async function tryStatic(pathname) {
  if (pathname === '/' || pathname.endsWith('/')) return null
  const rel = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '')
  const fp = join(CLIENT, rel)
  if (!fp.startsWith(CLIENT)) return null
  return readFileMaybe(fp)
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
    const file = await tryStatic(url.pathname)
    if (file) {
      res.writeHead(200, { 'content-type': file.type, 'cache-control': 'public, max-age=3600' })
      res.end(file.buf)
      return
    }
    if (isSSR && handler) {
      const method = req.method || 'GET'
      const hasBody = method !== 'GET' && method !== 'HEAD'
      const request = new Request(url, {
        method, headers: req.headers,
        body: hasBody ? Readable.toWeb(req) : undefined, duplex: 'half',
      })
      const response = await handler(request)
      const headers = {}
      response.headers.forEach((v, k) => { headers[k] = v })
      res.writeHead(response.status, headers)
      if (response.body) Readable.fromWeb(response.body).pipe(res)
      else res.end()
      return
    }
    // SPA fallback → index.html
    const index = await readFileMaybe(join(CLIENT, 'index.html'))
    if (index) {
      res.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-cache' })
      res.end(index.buf)
      return
    }
    res.writeHead(404)
    res.end('not found')
  } catch (err) {
    console.error('serve error:', err)
    if (!res.headersSent) res.writeHead(500)
    res.end('internal error')
  }
})

server.listen(PORT, HOST, () =>
  console.log(`relay web listening on ${HOST}:${PORT} — mode=${isSSR ? 'ssr' : 'spa'} static=${CLIENT}`),
)
