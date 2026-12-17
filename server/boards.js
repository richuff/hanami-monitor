import fs from 'node:fs'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { Fault } from './protocol.js'
import { handleVaultBoard } from './vault.js'
import routes from './bot-routes.json' with { type: 'json' }

const traffic = {
  '/api/data': ['GET'],
  '/api/inspect': ['GET'],
  '/api/conns': ['GET'],
  '/api/stats': ['GET'],
  '/api/records': ['GET'],
  '/api/export': ['GET'],
  '/api/budget': ['GET', 'POST'],
  '/api/reports': ['GET', 'POST'],
  '/api/reports/push': ['POST'],
  '/api/db/backup': ['POST'],
  '/api/db/vacuum': ['POST'],
  '/api/db/csv': ['GET'],
  '/api/db/backups': ['GET'],
  '/api/db/restore': ['POST'],
  '/api/clash/status': ['GET'],
  '/api/clash/proxies': ['GET'],
  '/api/clash/rules': ['GET'],
  '/api/clash/files': ['GET'],
  '/api/clash/quota': ['GET'],
  '/api/clash/subscription': ['POST'],
  '/api/checkin': ['GET', 'POST'],
}
const dynamic = Object.entries(routes)
  .filter(([pattern]) => pattern.includes('{'))
  .map(([pattern, methods]) => ({
    pattern,
    methods,
    regex: new RegExp(
      '^' + pattern.replace(/\{[^}]+\}/g, (p) => (p.includes(':path') ? '.+' : '[^/]+')) + '$',
    ),
  }))
function credential(name) {
  const directory = process.env.CREDENTIALS_DIRECTORY
  if (!directory) return ''
  const file = path.join(directory, name)
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : ''
}
const services = {
  bot: { port: 8000, header: 'x-manage-token', key: credential('bot-board'), paths: routes, label: 'AI Bot' },
  traffic: {
    port: 7900,
    header: 'x-hanami-service',
    key: credential('traffic-board'),
    paths: traffic,
    label: 'Clash',
  },
}
export async function forwardBoard(req, res, url, audit) {
  const match = /^\/api\/boards\/(bot|traffic|vault)(\/.+)$/.exec(url.pathname)
  if (!match) throw new Fault('看板不存在', 404)
  const [, name, route] = match
  if (name === 'vault') return handleVaultBoard(req, res, route, url, audit)
  const service = services[name]
  const target = name === 'bot' && !service.paths[route] ? dynamic.find((d) => d.regex.test(route)) : null
  const methods = service.paths[route] || target?.methods
  if (!methods?.includes(req.method)) throw new Fault('未开放此操作', 404)
  if (!service.key) throw new Fault(service.label + ' 未配置服务连接', 503)
  const headers = { [service.header]: service.key }
  const write = req.method !== 'GET'
  if (write) {
    const size = Number(req.headers['content-length'] || 0)
    if (
      req.headers['transfer-encoding'] ||
      size > (route === '/api/backup/import' ? 128 * 1024 * 1024 : 4 * 1024 * 1024)
    )
      throw new Fault('请求过大', 413)
    if (req.headers['content-type']) headers['content-type'] = req.headers['content-type']
    headers['content-length'] = String(size)
  }
  const controller = new AbortController()
  res.once('close', () => controller.abort())
  const signal = AbortSignal.any([
    controller.signal,
    AbortSignal.timeout(write || route === '/api/backup/export' ? 180000 : 30000),
  ])
  const log = write || route.endsWith('/export')
  const action = service.label + ' · ' + req.method + ' ' + (target?.pattern || route)
  let upstream
  try {
    upstream = await fetch('http://127.0.0.1:' + service.port + route + url.search, {
      method: req.method,
      headers,
      redirect: 'manual',
      signal,
      ...(write && headers['content-length'] !== '0' ? { body: req, duplex: 'half' } : {}),
    })
  } catch {
    if (log) audit(action + ' · 连接失败', 'warn')
    throw new Fault(service.label + ' 服务暂时无法连接', 502)
  }
  if (log) audit(action + ' · HTTP ' + upstream.status, upstream.ok ? 'info' : 'warn')
  if (
    upstream.status === 401 ||
    upstream.status === 403 ||
    (upstream.status >= 300 && upstream.status < 400)
  ) {
    await upstream.body?.cancel()
    throw new Fault(service.label + ' 未授权此操作，请检查服务配置', 502)
  }
  const type = upstream.headers.get('content-type') || ''
  res.setHeader(
    'Content-Type',
    /^(application\/json|text\/csv|image\/(png|jpeg|webp)|application\/zip)\b/i.test(type)
      ? type
      : 'application/octet-stream',
  )
  res.statusCode = upstream.status
  if (!upstream.body) return res.end()
  try {
    await pipeline(Readable.fromWeb(upstream.body), res)
  } catch {
    res.destroy()
  }
}
