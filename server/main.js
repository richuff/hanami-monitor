import http from 'node:http'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto'
import { createMonitor } from './monitor.js'
import { Fault } from './protocol.js'

const env = process.env
const host = env.HOST || '127.0.0.1',
  port = Number(env.PORT || 3000)
const password = env.HANAMI_PASSWORD || ''
const reportToken = env.HANAMI_REPORT_TOKEN
if (reportToken && (!/^[\x21-\x7e]{24,256}$/.test(reportToken) || reportToken === password))
  throw new Error('只读采集令牌须使用独立的 24–256 字符值')
const origin = env.HANAMI_ORIGIN ? new URL(env.HANAMI_ORIGIN) : null
const local = ['127.0.0.1', 'localhost', '::1'].includes(host)
if (password && password.length < 12) throw new Error('HANAMI_PASSWORD 请使用至少 12 个字符')
if (!local && !password && !(env.HANAMI_TRUST_PROXY === '1' && origin?.protocol === 'https:'))
  throw new Error('外部监听需要管理密码，或已认证的 HTTPS 反向代理')
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const allowed = new Set(
  (env.HANAMI_ALLOWED_ORIGINS || '')
    .split(',')
    .filter(Boolean)
    .map((o) => new URL(o.trim()).origin),
)
const monitor = createMonitor({
  dir: env.HANAMI_DATA || path.resolve('data'),
  socket: env.HANAMI_SOCKET,
  allowControl: env.HANAMI_DOCKER_CONTROL === '1',
  allowed,
  displayName: env.HANAMI_NAME,
  auth: !!password,
})
const sessions = new Map()
let attempts = []
const hash = (str) => createHash('sha256').update(str).digest()
const secure = origin?.protocol === 'https:' ? '; Secure' : ''
const send = (res, value, code = 200) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(value))
}
async function parse(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 16384) throw new Fault('请求过大', 413)
    chunks.push(chunk)
  }
  if (!size) return {}
  try {
    const obj = JSON.parse(Buffer.concat(chunks).toString())
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj
  } catch {}
  throw new Fault('请发送 JSON 对象')
}

async function api(req, res, url) {
  const route = url.pathname,
    method = req.method
  if (method === 'GET' && route === '/api/hanami/v1/snapshot' && reportToken) {
    if (!timingSafeEqual(hash(req.headers.authorization || ''), hash('Bearer ' + reportToken)))
      throw new Fault('令牌无效', 401)
    return send(res, monitor.publish())
  }
  if (req.headers['x-hanami'] !== '1' || req.headers['sec-fetch-site'] === 'cross-site')
    throw new Fault('请求来源不受信任', 403)
  const from = req.headers.origin
  if (from && from !== origin?.origin && from !== 'http://' + req.headers.host)
    throw new Fault('请求来源不匹配，请检查 HANAMI_ORIGIN', 403)
  const token = req.headers.cookie?.match(/(?:^|;\s*)hanami_sid=([0-9a-f]+)/)?.[1]
  const body = method === 'GET' ? {} : await parse(req)
  if (method === 'POST' && route === '/api/login' && password) {
    const now = Date.now()
    attempts = attempts.filter((t) => now - t < 60000)
    if (attempts.length >= 10) throw new Fault('尝试过于频繁，请稍后再试', 429)
    if (typeof body.password !== 'string' || !timingSafeEqual(hash(password), hash(body.password))) {
      attempts.push(now)
      throw new Fault('管理密码不正确', 401)
    }
    for (const [k, v] of sessions) if (v <= now) sessions.delete(k)
    if (sessions.size >= 16) sessions.delete(sessions.keys().next().value)
    const sid = randomBytes(32).toString('hex')
    sessions.set(sid, now + 12 * 3600000)
    res.setHeader(
      'Set-Cookie',
      'hanami_sid=' + sid + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200' + secure,
    )
    return send(res, { ok: true })
  }
  if (password && !(sessions.get(token) > Date.now())) throw new Fault('请先登录', 401)
  if (method === 'POST' && route === '/api/logout') {
    sessions.delete(token)
    res.setHeader('Set-Cookie', 'hanami_sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' + secure)
    return send(res, { ok: true })
  }
  const params = Object.fromEntries(url.searchParams)
  if (method === 'GET') {
    if (route === '/api/state') return send(res, monitor.state(Number(params.minutes), Number(params.day)))
    if (route === '/api/records') return send(res, monitor.records(params))
    if (route === '/api/export') {
      res.setHeader('Content-Disposition', 'attachment; filename="hanami-records.json"')
      return send(res, monitor.records(params, true).rows)
    }
    if (/^\/api\/records\/\d+$/.test(route)) return send(res, monitor.detail(Number(route.split('/').pop())))
  }
  if (method === 'PUT' && route === '/api/settings') {
    monitor.configure(body)
    return send(res, { ok: true })
  }
  if (method === 'POST' && route === '/api/collect') return send(res, await monitor.collectAll())
  if (method === 'POST' && route === '/api/docker') {
    await monitor.control(body.id, body.action)
    return send(res, { ok: true })
  }
  const match = route.match(/^\/api\/systems(?:\/([a-z0-9-]+)(?:\/(enable|collect|history))?)?$/)
  if (match) {
    const [, id, operation] = match
    if (!operation && ((!id && method === 'POST') || (id && method === 'PUT'))) {
      const key = monitor.save(id, body)
      const result = monitor.source(key).enabled ? await monitor.collect(key, 'setup') : null
      return send(res, { id: key, result })
    }
    if (id && method === 'DELETE' && !operation) {
      monitor.remove(id)
      return send(res, { ok: true })
    }
    if (operation === 'enable' && method === 'POST') {
      monitor.enable(id, body.enabled)
      if (body.enabled) await monitor.collect(id, 'setup')
      return send(res, { ok: true })
    }
    if (operation === 'history' && method === 'GET') return send(res, monitor.history(id))
    if (operation === 'collect' && method === 'POST') return send(res, await monitor.collect(id))
  }
  throw new Fault('接口不存在', 404)
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}
const server = http.createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
  )
  try {
    const name = req.headers.host
    if (
      !password &&
      name !== origin?.host &&
      !['localhost:' + port, '127.0.0.1:' + port, '[::1]:' + port].includes(name)
    )
      throw new Fault('请设置正确的 HANAMI_ORIGIN', 403)
    const url = new URL(req.url, 'http://localhost')
    if (url.pathname.startsWith('/api/')) return await api(req, res, url)
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
    const type = types[path.extname(file)]
    if (!type || !/^([a-zA-Z0-9_-]+\/)*[\w.-]+$/.test(file) || !fs.existsSync(path.join(dist, file)))
      throw new Fault('资源不存在，请执行 npm run build', 404)
    res.writeHead(200, { 'Content-Type': type })
    fs.createReadStream(path.join(dist, file))
      .on('error', () => res.destroy())
      .pipe(res)
  } catch (error) {
    if (error instanceof Fault) return send(res, { error: error.message }, error.status)
    console.error('请求异常', error.message)
    send(res, { error: '服务异常，请查看服务器日志' }, 500)
  }
})
server.requestTimeout = 20000
server.listen(port, host, () => {
  monitor.start()
  console.log('Hanami listening on ' + host + ':' + port)
})
for (const sig of ['SIGINT', 'SIGTERM'])
  process.once(sig, () =>
    server.close(async () => {
      await monitor.close()
      process.exit(0)
    }),
  )
