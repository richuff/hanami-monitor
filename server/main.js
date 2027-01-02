import { pipeline } from 'node:stream/promises'
import { Transform } from 'node:stream'
import http from 'node:http'
import https from 'node:https'
import { forwardBoard } from './boards.js'
import { AsyncLocalStorage } from 'node:async_hooks'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { crc32 } from 'node:zlib'
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto'
import { createMonitor } from './monitor.js'
import { hostServices, restartHostService, listRunbooks, runRunbook, nginxLogSnapshot } from './probes.js'
import { alertOptions } from './alerts.js'
import { Fault, tcpOrigin } from './protocol.js'

const env = process.env
const host = env.HOST || '127.0.0.1',
  port = Number(env.PORT || 3000)
const password = env.HANAMI_PASSWORD || ''
const reportToken = env.HANAMI_REPORT_TOKEN
const pushToken = env.HANAMI_PUSH_TOKEN
const apiToken = env.HANAMI_API_TOKEN
if (
  apiToken &&
  (!/^[\x21-\x7e]{24,256}$/.test(apiToken) || [password, reportToken, pushToken].includes(apiToken))
)
  throw new Error('管理只读 API 令牌须使用独立的 24–256 字符值')
if (reportToken && (!/^[\x21-\x7e]{24,256}$/.test(reportToken) || reportToken === password))
  throw new Error('只读采集令牌须使用独立的 24–256 字符值')
if (
  pushToken &&
  (!/^[\x21-\x7e]{24,256}$/.test(pushToken) || pushToken === password || pushToken === reportToken)
)
  throw new Error('推送接收令牌须使用独立的 24–256 字符值')
const origins = (env.HANAMI_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)
  .map((o) => new URL(o))
const origin = origins[0] || null
const allowedSiteOrigins = new Set(origins.map((o) => o.origin))
const local = ['127.0.0.1', 'localhost', '::1'].includes(host)
if (password && password.length < 8) throw new Error('HANAMI_PASSWORD 请使用至少 8 个字符')
if (!local && !password && !(env.HANAMI_TRUST_PROXY === '1' && origin?.protocol === 'https:'))
  throw new Error('外部监听需要管理密码，或已认证的 HTTPS 反向代理')
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const envNumber = (raw, fallback) => {
  const value = Number(raw)
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback
}
const fileLimit = envNumber(env.HANAMI_FILE_LIMIT, 1024 * 1024 * 1024)
const filesLimit = envNumber(env.HANAMI_FILES_LIMIT, 10 * 1024 * 1024 * 1024)
const allowed = new Set(
  (env.HANAMI_ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
    .map((o) => (/^tcp:/i.test(o) ? tcpOrigin(o) : new URL(o).origin)),
)
const serviceList = (env.HANAMI_SERVICES || '')
  .split(',')
  .map((s) => s.trim())
  .filter((s) => /^[a-zA-Z0-9_.@-]+$/.test(s))
const requester = new AsyncLocalStorage()
const monitor = createMonitor({
  requester: () => requester.getStore(),
  dir: env.HANAMI_DATA || path.resolve('data'),
  socket: env.HANAMI_SOCKET,
  allowControl: env.HANAMI_DOCKER_CONTROL === '1',
  protectedPrefixes: (env.HANAMI_DOCKER_PROTECTED || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  allowed,
  displayName: env.HANAMI_NAME,
  auth: !!password,
  entryHost: (env.HANAMI_ENTRY_HOST || '').trim(),
  botStack: env.HANAMI_BOT_STACK === '1',
  services: serviceList,
  alerts: alertOptions(env),
})
const attempts = new Map()
setInterval(() => {
  const now = Date.now()
  for (const [ip, list] of attempts) {
    const recent = list.filter((t) => now - t < 60000)
    if (recent.length) attempts.set(ip, recent)
    else attempts.delete(ip)
  }
}, 5 * 60 * 1000).unref()
const xuiProxyUrl = (env.HANAMI_XUI_PROXY_URL || '').trim()
const xuiBasePath = (env.HANAMI_XUI_BASE_PATH || '').trim()
const rawTriodockUrl = env.HANAMI_TRIODOCK_URL === undefined ? 'http://127.0.0.1:13777' : env.HANAMI_TRIODOCK_URL.trim()
const triodockProxyUrl =
  rawTriodockUrl && !/^(off|none|false|0)$/i.test(rawTriodockUrl) ? new URL(rawTriodockUrl) : null
if (triodockProxyUrl && !['http:', 'https:'].includes(triodockProxyUrl.protocol))
  throw new Error('HANAMI_TRIODOCK_URL 仅支持 http/https 地址')
const clipStreams = new Set()
function broadcastClip(reason) {
  const payload = `event: clipboard\ndata: ${JSON.stringify({ reason, ts: Date.now() })}\n\n`
  for (const res of clipStreams) {
    try {
      res.write(payload)
    } catch {
      clipStreams.delete(res)
    }
  }
}
setInterval(() => {
  for (const res of clipStreams) {
    try {
      res.write(': ping\n\n')
    } catch {
      clipStreams.delete(res)
    }
  }
}, 25000).unref()
function clientKey(req) {
  if (env.HANAMI_TRUST_PROXY === '1') {
    const fwd = String(req.headers['x-forwarded-for'] || '')
      .split(',')[0]
      .trim()
    if (fwd) return fwd
  }
  return req.socket.remoteAddress || 'unknown'
}
const hash = (str) => createHash('sha256').update(str).digest()
const hexHash = (str) => createHash('sha256').update(str).digest('hex')
const pwDigest = password ? hexHash('hanami-pw:' + password) : ''
const secure = origin?.protocol === 'https:' ? '; Secure' : ''
const send = (res, value, code = 200) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(value))
}
async function parse(req, maxBytes = 16384) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > maxBytes) throw new Fault('请求过大', 413)
    chunks.push(chunk)
  }
  if (!size) return {}
  try {
    const obj = JSON.parse(Buffer.concat(chunks).toString())
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj
  } catch {}
  throw new Fault('请发送 JSON 对象')
}

function safeFilename(raw) {
  const base = path
    .basename(String(raw || '').replace(/\\/g, '/'))
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/^\.+$/, '')
    .trim()
  return (base || '未命名文件').slice(0, 180)
}
function fileDisposition(name, inline = false) {
  const ascii =
    name
      .replace(/[^\x20-\x7e]/g, '_')
      .replace(/["\\]/g, '_')
      .slice(0, 120) || 'download'
  const encoded = encodeURIComponent(name).replace(
    /['()*]/g,
    (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase(),
  )
  return `${inline ? 'inline' : 'attachment'}; filename="${ascii}"; filename*=UTF-8''${encoded}`
}
async function uploadFile(req, res, url) {
  const name = safeFilename(url.searchParams.get('name'))
  const declared = Number(req.headers['content-length'])
  const known = Number.isFinite(declared) && declared >= 0
  if (known && !declared) throw new Fault('请选择要上传的文件', 400)
  if (known && declared > fileLimit)
    throw new Fault('文件超过单文件上限 ' + fileLimit + ' 字节', 413)
  if (known && monitor.filesUsed() + declared > filesLimit)
    throw new Fault('中转存储空间不足，请先删除旧文件', 507)
  const id = randomBytes(16).toString('hex')
  const temp = path.join(monitor.filesDir, id + '.part')
  const target = path.join(monitor.filesDir, id)
  const type =
    String(req.headers['content-type'] || 'application/octet-stream')
      .split(';')[0]
      .trim()
      .slice(0, 120) || 'application/octet-stream'
  let received = 0
  try {
    const counter = new Transform({
      transform(chunk, _encoding, callback) {
        received += chunk.length
        if (received > fileLimit)
          return callback(new Fault('文件超过单文件上限 ' + fileLimit + ' 字节', 413))
        callback(null, chunk)
      },
    })
    await pipeline(req, counter, fs.createWriteStream(temp, { flags: 'wx', mode: 0o600 }))
    if (known && received !== declared) throw new Fault('上传中断，请重试', 400)
    if (monitor.filesUsed() + received > filesLimit)
      throw new Fault('中转存储空间不足，请先删除旧文件', 507)
    fs.renameSync(temp, target)
  } catch (error) {
    fs.rmSync(temp, { force: true })
    throw error
  }
  const item = { id, name, size: received, type, time: Date.now() }
  try {
    monitor.addFile(item)
  } catch (error) {
    fs.rmSync(target, { force: true })
    throw error
  }
  return send(res, { file: item }, 201)
}
async function uploadClipImage(req, res, url) {
  const maxImg = 10 * 1024 * 1024
  const declared = Number(req.headers['content-length'])
  const known = Number.isFinite(declared) && declared >= 0
  if (known && !declared) throw new Fault('请选择图片', 400)
  if (known && declared > maxImg) throw new Fault('剪贴板图片超过 10 MB 上限', 413)
  const type =
    String(req.headers['content-type'] || 'image/png')
      .split(';')[0]
      .trim()
      .slice(0, 64) || 'image/png'
  if (!type.startsWith('image/')) throw new Fault('仅支持图片格式', 400)
  const name = safeFilename(url.searchParams.get('name') || 'screenshot.png')
  const device = String(url.searchParams.get('device') || 'Web').trim().slice(0, 32) || 'Web'
  const id = randomBytes(16).toString('hex')
  const temp = path.join(monitor.clipImagesDir, id + '.part')
  const target = path.join(monitor.clipImagesDir, id)
  let received = 0
  try {
    const counter = new Transform({
      transform(chunk, _encoding, callback) {
        received += chunk.length
        if (received > maxImg) return callback(new Fault('剪贴板图片超过 10 MB 上限', 413))
        callback(null, chunk)
      },
    })
    await pipeline(req, counter, fs.createWriteStream(temp, { flags: 'wx', mode: 0o600 }))
    if (known && received !== declared) throw new Fault('上传中断，请重试', 400)
    fs.renameSync(temp, target)
  } catch (error) {
    fs.rmSync(temp, { force: true })
    throw error
  }
  const item = monitor.addClipImage({
    id,
    name: `${name} (${Math.max(1, Math.round(received / 1024))} KB)`,
    mime: type,
    size: received,
    device,
    time: Date.now(),
  })
  broadcastClip('add')
  return send(res, { item }, 201)
}

async function api(req, res, url) {
  const route = url.pathname,
    method = req.method
  if (method === 'GET' && route === '/api/hanami/v1/snapshot' && reportToken) {
    if (!timingSafeEqual(hash(req.headers.authorization || ''), hash('Bearer ' + reportToken)))
      throw new Fault('令牌无效', 401)
    return send(res, monitor.publish())
  }
  if (method === 'POST' && route === '/api/hanami/v1/push' && pushToken) {
    if (!timingSafeEqual(hash(req.headers.authorization || ''), hash('Bearer ' + pushToken)))
      throw new Fault('令牌无效', 401)
    const payload = await parse(req, 262144)
    return send(res, monitor.ingest(payload))
  }
  const downloadFile =
    method === 'GET' &&
    (/^\/api\/files\/[0-9a-f]{32}\/download$/.test(route) ||
      /^\/api\/storage\/backups\/hanami-backup-\d{4}-\d{2}-\d{2}\.json$/.test(route))
  const clipStream = method === 'GET' && route === '/api/clipboard/stream'
  if (
    (req.headers['x-hanami'] !== '1' && !downloadFile && !clipStream) ||
    req.headers['sec-fetch-site'] === 'cross-site'
  )
    throw new Fault('请求来源不受信任', 403)
  const from = req.headers.origin
  const hostHeader = req.headers.host
  const isSameHostOrigin = Boolean(
    hostHeader && (from === 'http://' + hostHeader || from === 'https://' + hostHeader),
  )
  if (from && !allowedSiteOrigins.has(from) && !isSameHostOrigin && !allowed.has(from))
    throw new Fault('请求来源不匹配，请检查 HANAMI_ORIGIN', 403)
  const reqProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
  const reqSecure =
    reqProto === 'https' || Boolean(req.socket.encrypted) || Boolean(from && from.startsWith('https://'))
  const token = req.headers.cookie?.match(/(?:^|;\s*)hanami_sid=([0-9a-f]+)/)?.[1]
  if (method === 'POST' && route === '/api/login' && password) {
    const body = await parse(req)
    const ip = clientKey(req)
    const now = Date.now()
    const recent = (attempts.get(ip) || []).filter((t) => now - t < 60000)
    if (recent.length) attempts.set(ip, recent)
    else attempts.delete(ip)
    if (recent.length >= 10) throw new Fault('尝试过于频繁，请稍后再试', 429)
    if (typeof body.password !== 'string' || !timingSafeEqual(hash(password), hash(body.password))) {
      recent.push(now)
      attempts.set(ip, recent)
      throw new Fault('管理密码不正确', 401)
    }
    attempts.delete(ip)
    const remember = body.remember !== false
    const ttlMs = remember ? 30 * 86400000 : 12 * 3600000
    const sid = randomBytes(32).toString('hex')
    monitor.createSession(hexHash(sid), ttlMs, pwDigest, {
      ua: req.headers['user-agent'] || '',
      ip: requester.getStore() || '',
    })
    res.setHeader(
      'Set-Cookie',
      'hanami_sid=' +
        sid +
        '; HttpOnly; SameSite=Strict; Path=/' +
        (remember ? '; Max-Age=' + Math.floor(ttlMs / 1000) : '') +
        (reqSecure ? '; Secure' : ''),
    )
    return send(res, { ok: true })
  }
  if (req.headers.authorization) {
    if (!apiToken || !timingSafeEqual(hash(req.headers.authorization), hash('Bearer ' + apiToken)))
      throw new Fault('令牌无效', 401)
    if (method !== 'GET' || !['/api/state', '/api/records', '/api/export'].includes(route))
      throw new Fault('只读令牌无权访问此接口', 403)
  } else if (
    password &&
    !monitor.checkSession(token ? hexHash(token) : '', pwDigest, {
      ua: req.headers['user-agent'] || '',
      ip: requester.getStore() || '',
    })
  ) {
    throw new Fault('请先登录', 401)
  }
  if (method === 'POST' && route === '/api/files') return uploadFile(req, res, url)
  if (method === 'POST' && route === '/api/clipboard/image') return uploadClipImage(req, res, url)
  const body = method === 'GET' || route.startsWith('/api/boards/') ? {} : await parse(req)
  if (method === 'POST' && route === '/api/logout') {
    if (token) monitor.deleteSession(hexHash(token))
    res.setHeader('Set-Cookie', 'hanami_sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' + secure)
    return send(res, { ok: true })
  }
  if (route.startsWith('/api/boards/')) {
    if (!password || req.headers.authorization) throw new Fault('需要花见管理员登录', 403)
    return forwardBoard(req, res, url, monitor.boardEvent)
  }
  const params = Object.fromEntries(url.searchParams)
  if (method === 'GET') {
    const relay = route.match(/^\/api\/files\/([0-9a-f]{32})\/download$/)
    if (relay) {
      const item = monitor.file(relay[1])
      if (!item) throw new Fault('文件不存在或已被删除', 404)
      let size
      try {
        size = fs.statSync(path.join(monitor.filesDir, item.id)).size
      } catch {
        throw new Fault('文件已从磁盘丢失', 404)
      }
      res.writeHead(200, {
        'Content-Type': item.type || 'application/octet-stream',
        'Content-Disposition': fileDisposition(item.name, params.inline === '1'),
        'Content-Length': size,
      })
      return pipeline(fs.createReadStream(path.join(monitor.filesDir, item.id)), res)
    }
    const previewFile = route.match(/^\/api\/files\/([0-9a-f]{32})\/preview$/)
    if (previewFile) {
      const item = monitor.file(previewFile[1])
      if (!item) throw new Fault('文件不存在或已被删除', 404)
      const filePath = path.join(monitor.filesDir, item.id)
      let stat
      try {
        stat = fs.statSync(filePath)
      } catch {
        throw new Fault('文件已从磁盘丢失', 404)
      }
      const limit = 256 * 1024
      const readSize = Math.min(stat.size, limit)
      const buf = Buffer.alloc(readSize)
      const fd = fs.openSync(filePath, 'r')
      try {
        fs.readSync(fd, buf, 0, readSize, 0)
      } finally {
        fs.closeSync(fd)
      }
      const binary = buf.subarray(0, 4096).includes(0)
      return send(res, {
        id: item.id,
        name: item.name,
        size: stat.size,
        type: item.type,
        binary,
        truncated: stat.size > limit,
        content: binary ? '' : buf.toString('utf8'),
      })
    }
    const shareList = route.match(/^\/api\/files\/([0-9a-f]{32})\/shares$/)
    if (shareList) return send(res, { shares: monitor.listFileShares(shareList[1]) })
    if (route === '/api/files')
      return send(res, {
        files: monitor.files(),
        used: monitor.filesUsed(),
        limit: filesLimit,
        fileLimit,
      })
    if (route === '/api/clipboard/stream') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      })
      res.write(': ok\n\n')
      clipStreams.add(res)
      req.on('close', () => clipStreams.delete(res))
      return
    }
    const clipImg = route.match(/^\/api\/clipboard\/([0-9a-f]{32})\/image$/)
    if (clipImg) {
      const item = monitor.clip(clipImg[1])
      if (!item || item.kind !== 'image') throw new Fault('剪贴板图片不存在', 404)
      const full = path.join(monitor.clipImagesDir, item.id)
      let size
      try {
        size = fs.statSync(full).size
      } catch {
        throw new Fault('图片文件已丢失', 404)
      }
      res.writeHead(200, {
        'Content-Type': item.mime || 'image/png',
        'Content-Length': size,
        'Cache-Control': 'public, max-age=86400',
      })
      return pipeline(fs.createReadStream(full), res)
    }
    if (route === '/api/clipboard') {
      return send(res, { items: monitor.clips(url.searchParams.get('q') || '') })
    }
    if (route === '/api/host/services') {
      return send(res, {
        services: await hostServices(serviceList),
        canControl: env.HANAMI_DOCKER_CONTROL === '1',
      })
    }
    if (route === '/api/host/endpoints') {
      return send(res, await monitor.runEndpointProbes(params.force === '1'))
    }
    if (route === '/api/host/runbooks') {
      return send(res, { runbooks: listRunbooks(), canControl: env.HANAMI_DOCKER_CONTROL === '1' })
    }
    if (route === '/api/host/nginx-logs') {
      return send(res, nginxLogSnapshot())
    }
    if (route === '/api/sessions') {
      return send(res, { sessions: monitor.listSessions(token ? hexHash(token) : '') })
    }
    if (route === '/api/docker/images') return send(res, await monitor.dockerImages())
    if (route === '/api/docker/stats-batch') {
      const ids = String(params.ids || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      return send(res, { stats: await monitor.dockerStatsBatch(ids) })
    }
    const docker = route.match(/^\/api\/docker\/([0-9a-f]{64})\/(stats|inspect|logs|files|file)$/)
    if (docker) return send(res, await monitor.inspect(docker[1], docker[2], params))
    if (route === '/api/alerts/rules') return send(res, monitor.listAlertTargets())
    if (route === '/api/settings/security')
      return send(res, {
        password: !!password,
        origin: origin?.origin || '',
        https: origin?.protocol === 'https:',
        local,
        proxy: env.HANAMI_TRUST_PROXY === '1',
        apiToken: !!apiToken,
      })
    if (route === '/api/settings/export') return send(res, monitor.exportConfig())
    if (route === '/api/events') return send(res, monitor.events())
    if (route === '/api/events/export') return send(res, monitor.exportEvents())
    if (route === '/api/storage') return send(res, monitor.storage())
    if (route === '/api/storage/backups') return send(res, { backups: monitor.listBackups() })
    const backupDl = route.match(/^\/api\/storage\/backups\/(hanami-backup-\d{4}-\d{2}-\d{2}\.json)$/)
    if (backupDl) {
      const full = monitor.backupFile(backupDl[1])
      if (!full) throw new Fault('备份文件不存在', 404)
      res.setHeader('Content-Disposition', `attachment; filename="${backupDl[1]}"`)
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      return pipeline(fs.createReadStream(full), res)
    }
    if (route === '/api/storage/backup') {
      res.setHeader('Content-Disposition', 'attachment; filename="hanami-backup.json"')
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      return pipeline(monitor.exportBackup(), res)
    }
    if (route === '/api/state') return send(res, monitor.state(Number(params.minutes), Number(params.day)))
    if (route === '/api/records')
      return send(res, monitor.records(params, false, params.insights === '1' && !req.headers.authorization))
    if (route === '/api/export') {
      if (params.format === 'csv') {
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="hanami-records.csv"',
        })
        return res.end(monitor.recordsCsv(params))
      }
      res.setHeader('Content-Disposition', 'attachment; filename="hanami-records.json"')
      return send(res, monitor.records(params, true).rows)
    }
    if (/^\/api\/records\/\d+$/.test(route)) return send(res, monitor.detail(Number(route.split('/').pop())))
  }
  if (method === 'POST' && route === '/api/storage/backups/run') {
    const result = monitor.runAutoBackup(true)
    return send(res, { ...result, backups: monitor.listBackups() })
  }
  if (method === 'POST' && route === '/api/files/prune') {
    const { items, days } = monitor.pruneFilesOlderThan(body?.days)
    for (const item of items) fs.rmSync(path.join(monitor.filesDir, item.id), { force: true })
    return send(res, { removed: items.length, days })
  }
  if (method === 'POST' && route === '/api/files/batch-delete') {
    const ids = Array.isArray(body?.ids) ? body.ids.filter((x) => /^[0-9a-f]{32}$/.test(x)).slice(0, 100) : []
    let removed = 0
    for (const id of ids) {
      const item = monitor.removeFile(id)
      if (item) {
        fs.rmSync(path.join(monitor.filesDir, item.id), { force: true })
        removed++
      }
    }
    return send(res, { removed })
  }
  if (method === 'POST' && route === '/api/files/batch-download') {
    const ids = Array.isArray(body?.ids) ? [...new Set(body.ids.filter((x) => /^[0-9a-f]{32}$/.test(x)))].slice(0, 50) : []
    if (!ids.length) throw new Fault('请至少选择一个文件', 400)
    const usedNames = new Map()
    const entries = []
    let totalBytes = 0
    for (const id of ids) {
      const item = monitor.file(id)
      if (!item) continue
      const full = path.join(monitor.filesDir, item.id)
      if (!fs.existsSync(full)) continue
      const data = fs.readFileSync(full)
      totalBytes += data.length
      if (totalBytes > 128 * 1024 * 1024) throw new Fault('批量打包总大小超过 128 MB 上限', 413)
      let name = item.name || id
      const count = usedNames.get(name) || 0
      usedNames.set(name, count + 1)
      if (count > 0) {
        const ext = path.extname(name)
        const stem = ext ? name.slice(0, -ext.length) : name
        name = `${stem} (${count})${ext}`
      }
      entries.push({ name, data })
    }
    if (!entries.length) throw new Fault('所选文件不存在', 404)
    const zipBuf = buildStoreZip(entries)
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="hanami-files.zip"',
      'Content-Length': zipBuf.length,
    })
    return res.end(zipBuf)
  }
  const shareCreate = route.match(/^\/api\/files\/([0-9a-f]{32})\/share$/)
  if (method === 'POST' && shareCreate) {
    return send(res, { share: monitor.createFileShare(shareCreate[1], body || {}) })
  }
  const shareDel = route.match(/^\/api\/files\/shares\/([A-Za-z0-9_-]{8,32})$/)
  if (method === 'DELETE' && shareDel) {
    return send(res, { ok: monitor.deleteFileShare(shareDel[1]) })
  }
  const relay = route.match(/^\/api\/files\/([0-9a-f]{32})$/)
  if (method === 'DELETE' && relay) {
    const item = monitor.removeFile(relay[1])
    if (!item) throw new Fault('文件不存在或已被删除', 404)
    fs.rmSync(path.join(monitor.filesDir, item.id), { force: true })
    return send(res, { ok: true })
  }
  if (method === 'POST' && route === '/api/clipboard') {
    const content = typeof body.content === 'string' ? body.content.replace(/\r\n?/g, '\n').trim() : ''
    if (!content) throw new Fault('剪贴板内容不能为空', 400)
    if (Buffer.byteLength(content, 'utf8') > 512 * 1024) throw new Fault('剪贴板文本过大（上限 512 KB）', 413)
    const device = typeof body.device === 'string' && body.device.trim() ? body.device.trim().slice(0, 32) : 'Web'
    const item = { id: randomBytes(16).toString('hex'), content, device, time: Date.now(), pinned: 0 }
    const saved = monitor.addClip(item)
    broadcastClip('add')
    return send(res, { item: saved, deduplicated: saved.id !== item.id })
  }
  if (method === 'POST' && route === '/api/clipboard/clear') {
    const result = monitor.clearClips(Boolean(body?.all))
    if (result.removed > 0) broadcastClip('clear')
    return send(res, result)
  }
  if (method === 'POST' && route === '/api/clipboard/prune') {
    const result = monitor.pruneClipsOlderThan(body?.days)
    if (result.removed > 0) broadcastClip('prune')
    return send(res, result)
  }
  const clipPin = route.match(/^\/api\/clipboard\/([0-9a-f]{32})\/pin$/)
  if ((method === 'PUT' || method === 'POST') && clipPin) {
    const item = monitor.pinClip(clipPin[1], Boolean(body?.pinned))
    if (!item) throw new Fault('剪贴板记录不存在', 404)
    broadcastClip('pin')
    return send(res, { item })
  }
  const clipDel = route.match(/^\/api\/clipboard\/([0-9a-f]{32})$/)
  if (method === 'DELETE' && clipDel) {
    const item = monitor.removeClip(clipDel[1])
    if (!item) throw new Fault('剪贴板记录不存在', 404)
    broadcastClip('remove')
    return send(res, { ok: true })
  }
  const svcRestart = route.match(/^\/api\/host\/services\/([a-zA-Z0-9_.@-]+)\/restart$/)
  if (method === 'POST' && svcRestart) {
    if (env.HANAMI_DOCKER_CONTROL !== '1') throw new Fault('未开启控制台重启权限', 403)
    const name = svcRestart[1]
    if (!serviceList.includes(name)) throw new Fault('该服务未在 HANAMI_SERVICES 白名单中', 403)
    await restartHostService(name)
    monitor.boardEvent('已重启宿主机服务 · ' + name)
    return send(res, { ok: true })
  }
  if (method === 'PUT' && route === '/api/host/endpoints') {
    monitor.saveEndpoints(body?.targets)
    return send(res, await monitor.runEndpointProbes(true))
  }
  const runbookMatch = route.match(/^\/api\/host\/runbooks\/([a-z0-9-]+)$/)
  if (method === 'POST' && runbookMatch) {
    const result = await runRunbook(runbookMatch[1], env.HANAMI_DOCKER_CONTROL === '1')
    monitor.boardEvent(`执行运维指令 · ${result.name} (exit ${result.exitCode})`)
    return send(res, result)
  }
  if (method === 'POST' && route === '/api/sessions/revoke-others') {
    const removed = monitor.revokeOtherSessions(token ? hexHash(token) : '')
    return send(res, { removed })
  }
  const sessionDel = route.match(/^\/api\/sessions\/([0-9a-f]{16})$/)
  if (method === 'DELETE' && sessionDel) {
    const ok = monitor.revokeSession(sessionDel[1], token ? hexHash(token) : '')
    if (!ok) throw new Fault('会话不存在', 404)
    return send(res, { ok: true })
  }
  if (method === 'PUT' && route === '/api/settings') {
    monitor.configure(body)
    return send(res, { ok: true })
  }
  if (method === 'PUT' && route === '/api/alerts/rules') {
    return send(res, monitor.setAlertMute(body?.key, body?.muted))
  }
  if (method === 'POST' && route === '/api/alerts/test') {
    await monitor.testAlert()
    return send(res, { ok: true })
  }
  if (method === 'POST' && route === '/api/collect') return send(res, await monitor.collectAll())
  if (method === 'POST' && route === '/api/systems/batch') return send(res, await monitor.batch(body))
  if (method === 'POST' && route === '/api/storage/prune') return send(res, monitor.pruneNow())
  if (method === 'POST' && route === '/api/storage/vacuum') return send(res, monitor.vacuum())
  if (method === 'POST' && route === '/api/docker/images/prune') {
    return send(res, await monitor.pruneDockerImages())
  }
  const dockerExec = route.match(/^\/api\/docker\/([0-9a-f]{64})\/exec$/)
  if (method === 'POST' && dockerExec) {
    return send(res, await monitor.execContainer(dockerExec[1], body?.cmd, body?.workdir || '/'))
  }
  if (method === 'POST' && route === '/api/docker') {
    await monitor.control(body.id, body.action, body.group)
    return send(res, { ok: true })
  }
  const match = route.match(/^\/api\/systems(?:\/([a-z0-9-]+)(?:\/(enable|collect|history|clear))?)?$/)
  if (match) {
    const [, id, operation] = match
    if (!operation && ((!id && method === 'POST') || (id && method === 'PUT'))) {
      const key = monitor.save(id, body)
      const s = monitor.source(key)
      const result = s.enabled && s.kind !== 'push' ? await monitor.collect(key, 'setup') : null
      return send(res, { id: key, result })
    }
    if (id && method === 'DELETE' && !operation) {
      monitor.remove(id)
      return send(res, { ok: true })
    }
    if (operation === 'enable' && method === 'POST') {
      monitor.enable(id, body.enabled)
      if (body.enabled && monitor.source(id).kind !== 'push') await monitor.collect(id, 'setup')
      return send(res, { ok: true })
    }
    if (operation === 'history' && method === 'GET') return send(res, monitor.history(id, params.limit))
    if (operation === 'collect' && method === 'POST') return send(res, await monitor.collect(id))
    if (operation === 'clear' && method === 'POST') return send(res, monitor.clearSamples(id))
  }
  throw new Fault('接口不存在', 404)
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}
const server = http.createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; base-uri 'none'; img-src 'self' blob: data:; frame-src 'none'; frame-ancestors 'none'`,
  )
  try {
    const name = req.headers.host
    if (
      !password &&
      !origins.some((o) => o.host === name) &&
      !['localhost:' + port, '127.0.0.1:' + port, '[::1]:' + port].includes(name)
    )
      throw new Fault('请设置正确的 HANAMI_ORIGIN', 403)
    const url = new URL(req.url, 'http://localhost')
    if (triodockProxyUrl && url.pathname === '/triodock') {
      res.writeHead(301, { Location: '/triodock/' })
      return res.end()
    }
    if (triodockProxyUrl && (url.pathname.startsWith('/triodock/') || url.pathname.startsWith('/preview/'))) {
      return handleTriodockProxy(req, res, url)
    }
    if (xuiBasePath && xuiProxyUrl && url.pathname.startsWith(xuiBasePath)) {
      return handleXuiProxy(req, res, url)
    }
    const shareMatch = req.method === 'GET' && url.pathname.match(/^\/s\/([A-Za-z0-9_-]{8,32})$/)
    if (shareMatch) return await handlePublicShare(req, res, url, shareMatch[1])
    if (url.pathname.startsWith('/api/'))
      return await requester.run(req.socket.remoteAddress, () => api(req, res, url))
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
    const type = types[path.extname(file)]
    if (!type || !/^([a-zA-Z0-9_-]+\/)*[\w.-]+$/.test(file) || !fs.existsSync(path.join(dist, file)))
      throw new Fault('资源不存在，请执行 npm run build', 404)
    const cache = file.startsWith('assets/')
      ? 'public, max-age=31536000, immutable'
      : file === 'index.html'
        ? 'no-store'
        : 'public, max-age=86400'
    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': cache,
    })
    fs.createReadStream(path.join(dist, file))
      .on('error', () => res.destroy())
      .pipe(res)
  } catch (error) {
    if (res.headersSent || res.destroyed) return res.destroy()
    if (error instanceof Fault) return send(res, { error: error.message }, error.status)
    console.error('请求异常', error.message)
    send(res, { error: '服务异常，请查看服务器日志' }, 500)
  }
})
// Long enough for relay uploads over slow mobile links; headers keep the default guard.
server.requestTimeout = envNumber(env.HANAMI_REQUEST_TIMEOUT, 300000)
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

function buildStoreZip(entries) {
  const localParts = []
  const centralParts = []
  let offset = 0
  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8')
    const data = entry.data
    const sum = crc32(data) >>> 0
    const lh = Buffer.alloc(30)
    lh.writeUInt32LE(0x04034b50, 0)
    lh.writeUInt16LE(20, 4)
    lh.writeUInt16LE(0x0800, 6)
    lh.writeUInt16LE(0, 8)
    lh.writeUInt16LE(0, 10)
    lh.writeUInt16LE(0, 12)
    lh.writeUInt32LE(sum, 14)
    lh.writeUInt32LE(data.length, 18)
    lh.writeUInt32LE(data.length, 22)
    lh.writeUInt16LE(nameBuf.length, 26)
    lh.writeUInt16LE(0, 28)
    localParts.push(lh, nameBuf, data)

    const ch = Buffer.alloc(46)
    ch.writeUInt32LE(0x02014b50, 0)
    ch.writeUInt16LE(20, 4)
    ch.writeUInt16LE(20, 6)
    ch.writeUInt16LE(0x0800, 8)
    ch.writeUInt16LE(0, 10)
    ch.writeUInt16LE(0, 12)
    ch.writeUInt16LE(0, 14)
    ch.writeUInt32LE(sum, 16)
    ch.writeUInt32LE(data.length, 20)
    ch.writeUInt32LE(data.length, 24)
    ch.writeUInt16LE(nameBuf.length, 28)
    ch.writeUInt16LE(0, 30)
    ch.writeUInt16LE(0, 32)
    ch.writeUInt16LE(0, 34)
    ch.writeUInt16LE(0, 36)
    ch.writeUInt32LE(0, 38)
    ch.writeUInt32LE(offset, 42)
    centralParts.push(ch, nameBuf)
    offset += lh.length + nameBuf.length + data.length
  }
  const cdSize = centralParts.reduce((s, b) => s + b.length, 0)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(cdSize, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)
  return Buffer.concat([...localParts, ...centralParts, eocd])
}

const escHtml = (s) =>
  String(s || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

async function handlePublicShare(req, res, url, token) {
  const params = Object.fromEntries(url.searchParams)
  if (params.raw === '1') {
    const share = monitor.consumeFileShare(token, params.code || '')
    const full = path.join(monitor.filesDir, share.fileId)
    let size
    try {
      size = fs.statSync(full).size
    } catch {
      throw new Fault('文件已从磁盘丢失', 404)
    }
    res.writeHead(200, {
      'Content-Type': share.mime || 'application/octet-stream',
      'Content-Disposition': fileDisposition(share.name, false),
      'Content-Length': size,
    })
    return pipeline(fs.createReadStream(full), res)
  }
  const share = monitor.inspectFileShare(token)
  if (!share) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    return res.end(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>花见 · 分享已失效</title><style>body{font-family:system-ui,sans-serif;background:#fdf7fa;color:#2f2430;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}.card{background:#fff;border:1px solid #f0dbe5;border-radius:18px;padding:28px;max-width:400px;width:100%;text-align:center;box-shadow:0 12px 32px rgba(173,83,124,.1)}</style><div class="card"><h2>🌸 分享链接不存在或已过期</h2><p style="color:#7c6876">请联系分享者重新生成外链。</p></div>',
    )
  }
  const exhausted = share.maxDownloads > 0 && share.downloadCount >= share.maxDownloads
  const sizeText =
    share.size < 1024
      ? share.size + ' B'
      : share.size < 1048576
        ? (share.size / 1024).toFixed(1) + ' KB'
        : (share.size / 1048576).toFixed(2) + ' MB'
  const remainText = share.maxDownloads > 0 ? `${Math.max(0, share.maxDownloads - share.downloadCount)} / ${share.maxDownloads} 次` : '不限次数'
  const expireText = new Date(share.expiresAt).toLocaleString('zh-CN', { hour12: false })
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>花见文件分享 · ${escHtml(share.name)}</title><style>body{font-family:system-ui,-apple-system,sans-serif;background:linear-gradient(135deg,#fff6fa,#f4f6ff);color:#2a2230;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px}.card{background:#fff;border:1px solid #efd8e5;border-radius:20px;padding:26px;max-width:420px;width:100%;box-shadow:0 14px 36px rgba(173,83,124,.12)}h1{font-size:18px;margin:0 0 8px;word-break:break-all}.meta{font-size:13px;color:#76667a;line-height:1.8;margin-bottom:18px}.row{display:flex;flex-direction:column;gap:10px}input{padding:11px 13px;border:1px solid #e2d4df;border-radius:10px;font-size:15px}button{padding:12px 16px;border:0;border-radius:12px;background:#d94d85;color:#fff;font-size:15px;font-weight:600;cursor:pointer}button:disabled{opacity:.5;cursor:not-allowed}</style><div class="card"><div style="font-size:13px;color:#c04376;font-weight:600;margin-bottom:6px">🌸 花见文件中转分享</div><h1>${escHtml(share.name)}</h1><div class="meta">大小：${escHtml(sizeText)}<br>剩余次数：${escHtml(remainText)}<br>有效期至：${escHtml(expireText)}</div>${
      exhausted
        ? '<button disabled>已达下载次数上限</button>'
        : `<form class="row" method="GET" action="/s/${escHtml(share.token)}"><input type="hidden" name="raw" value="1">${
            share.hasCode ? '<input type="text" name="code" required placeholder="请输入提取码" autocomplete="off">' : ''
          }<button type="submit">下载文件</button></form>`
    }</div>`,
  )
}

function requireProxySession(req, res) {
  if (!password) return true
  const cookies = Object.fromEntries(
    String(req.headers.cookie || '')
      .split(';')
      .map((part) => {
        const idx = part.indexOf('=')
        return idx > 0 ? [part.slice(0, idx).trim(), part.slice(idx + 1).trim()] : ['', '']
      })
      .filter(([k]) => k),
  )
  const sid = cookies.hanami_sid || ''
  if (!monitor.checkSession(sid ? hexHash(sid) : '', pwDigest)) {
    if ((req.headers.accept || '').includes('text/html')) {
      res.writeHead(302, { Location: '/' })
      res.end()
      return false
    }
    send(res, { error: '请先登录花见控制台' }, 401)
    return false
  }
  return true
}

function sanitizeProxyHeaders(reqHeaders, targetHost) {
  const headers = { ...reqHeaders, host: targetHost }
  delete headers.connection
  delete headers['transfer-encoding']
  if (headers.cookie) {
    const kept = String(headers.cookie)
      .split(';')
      .map((p) => p.trim())
      .filter((p) => p && !p.startsWith('hanami_sid='))
    if (kept.length) headers.cookie = kept.join('; ')
    else delete headers.cookie
  }
  return headers
}

function handleXuiProxy(req, res, url) {
  if (!requireProxySession(req, res)) return
  const target = new URL(url.pathname.slice(xuiBasePath.length) + url.search, xuiProxyUrl)
  const headers = sanitizeProxyHeaders(req.headers, target.host)
  const upstream = (target.protocol === 'https:' ? https : http).request(
    {
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port || (target.protocol === 'https:' ? 443 : 80),
      path: target.pathname + target.search,
      method: req.method,
      headers,
      timeout: 30000,
    },
    (upRes) => {
      const outHeaders = { ...upRes.headers }
      delete outHeaders['transfer-encoding']
      delete outHeaders.connection
      if (outHeaders['content-security-policy']) {
        res.removeHeader('Content-Security-Policy')
      }
      res.writeHead(upRes.statusCode || 502, outHeaders)
      upRes.pipe(res)
    },
  )
  upstream.on('error', () => {
    if (!res.headersSent) send(res, { error: '无法连接 3x-ui 隧道，请检查 gemini-vps-tunnel.service' }, 502)
    else res.destroy()
  })
  upstream.on('timeout', () => upstream.destroy())
  res.on('close', () => {
    if (!res.writableEnded && !upstream.destroyed) upstream.destroy()
  })
  req.pipe(upstream)
}

function handleTriodockProxy(req, res, url) {
  if (!requireProxySession(req, res)) return
  const isTriodock = url.pathname.startsWith('/triodock/')
  const upstreamPath = (isTriodock ? url.pathname.slice('/triodock'.length) : url.pathname) + url.search
  const forwardedHost = req.headers.host || triodockProxyUrl.host
  const headers = sanitizeProxyHeaders(req.headers, forwardedHost)
  headers['x-forwarded-host'] = forwardedHost
  if (!headers['x-forwarded-proto']) {
    headers['x-forwarded-proto'] = req.socket?.encrypted ? 'https' : 'http'
  }
  if (isTriodock) headers['x-forwarded-prefix'] = '/triodock'
  const isSse = upstreamPath.startsWith('/api/events')
  const upstream = (triodockProxyUrl.protocol === 'https:' ? https : http).request(
    {
      protocol: triodockProxyUrl.protocol,
      hostname: triodockProxyUrl.hostname,
      port: triodockProxyUrl.port || (triodockProxyUrl.protocol === 'https:' ? 443 : 80),
      path: upstreamPath || '/',
      method: req.method,
      headers,
      timeout: isSse ? 0 : 60000,
    },
    (upRes) => {
      const outHeaders = { ...upRes.headers }
      delete outHeaders['transfer-encoding']
      delete outHeaders.connection
      res.removeHeader('Content-Security-Policy')
      res.writeHead(upRes.statusCode || 502, outHeaders)
      upRes.pipe(res)
    },
  )
  upstream.on('error', () => {
    if (!res.headersSent) send(res, { error: '无法连接电脑 TrioDock 反向隧道' }, 502)
    else res.destroy()
  })
  if (!isSse) upstream.on('timeout', () => upstream.destroy())
  res.on('close', () => {
    if (!res.writableEnded && !upstream.destroyed) upstream.destroy()
  })
  req.pipe(upstream)
}
