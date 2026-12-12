import http from 'node:http'
import https from 'node:https'
import { lookup } from 'node:dns/promises'
import { createConnection, isIPv4 } from 'node:net'
import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export class Fault extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}
export function vault(dir) {
  const file = path.join(dir, 'credentials.key')
  if (!fs.existsSync(file) && fs.existsSync(path.join(dir, 'hanami.sqlite')))
    throw new Error('已有数据库缺少 credentials.key，请从备份恢复配套密钥')
  if (!fs.existsSync(file)) fs.writeFileSync(file, randomBytes(32), { mode: 0o600, flag: 'wx' })
  const key = fs.readFileSync(file)
  if (key.length !== 32) throw new Error('无效的 credentials.key')
  return {
    encrypt(token) {
      if (!token) return ''
      const iv = randomBytes(12),
        cipher = createCipheriv('aes-256-gcm', key, iv)
      const body = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()])
      return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64')
    },
    decrypt(encoded) {
      if (!encoded) return ''
      const raw = Buffer.from(encoded, 'base64')
      const decipher = createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12))
      decipher.setAuthTag(raw.subarray(12, 28))
      return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString()
    },
  }
}

export function endpoint(raw, allowed) {
  let url
  try {
    url = new URL(raw)
  } catch {
    throw new Fault('请输入完整的 HTTP(S) 接口地址')
  }
  if (
    url.href.length > 512 ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !['https:', 'http:'].includes(url.protocol) ||
    url.hostname.includes(':')
  )
    throw new Fault('请使用 IPv4 或域名，地址不能包含凭据、查询参数或片段')
  if ((url.protocol === 'http:' || url.port) && !allowed.has(url.origin))
    throw new Fault('HTTP 或非标准端口需要配置 HANAMI_ALLOWED_ORIGINS')
  return url
}

// URL.origin is "null" for non-special schemes. Compare the entire TCP authority instead.
export function tcpOrigin(raw) {
  const match = /^tcp:\/\/([a-z0-9._-]{1,253}):(\d{1,5})\/?$/i.exec(raw)
  if (!match || +match[2] < 1 || +match[2] > 65535) throw new Fault('请输入 tcp://域名或IPv4:端口')
  return 'tcp://' + match[1].toLowerCase() + ':' + Number(match[2])
}

export function probeURL(kind, raw, allowed) {
  if (typeof raw !== 'string') throw new Fault('请填写采集地址')
  if (kind !== 'tcp') return endpoint(raw, allowed).href
  const origin = tcpOrigin(raw)
  if (!allowed.has(origin)) throw new Fault('TCP 地址需要配置 HANAMI_ALLOWED_ORIGINS')
  return origin
}

export function metadata(body, previous = {}) {
  const field = (key, max) => {
    const value = body[key] === undefined ? (previous[key] ?? '') : body[key]
    if (typeof value !== 'string' || value.length > max || /[\x00-\x1f]/.test(value))
      throw new Fault(key + ' 格式或长度无效')
    return value.trim()
  }
  const entryUrl = field('entryUrl', 1024)
  if (entryUrl) {
    let url
    try {
      if (!/^https?:\/\/(?:\{host\}|[^\s{}\\]+)(?::\d+)?(?:[/?#][^\s{}\\]*)?$/i.test(entryUrl))
        throw new Error()
      url = new URL(entryUrl.replace('{host}', 'localhost'))
    } catch {
      throw new Fault('入口需为 HTTP(S) 地址，可使用 {host} 作为主机名')
    }
    if (url.username || url.password) throw new Fault('系统入口不能包含登录凭据')
  }
  const pinned = body.pinned === undefined ? (previous.pinned ?? false) : body.pinned
  if (typeof pinned !== 'boolean' || (pinned && !entryUrl)) throw new Fault('置顶前请填写系统入口')
  const tags = body.tags === undefined ? (previous.tags ?? []) : body.tags
  if (
    !Array.isArray(tags) ||
    tags.length > 10 ||
    tags.some((t) => typeof t !== 'string' || !t.trim() || t.length > 20)
  )
    throw new Fault('最多 10 个标签，每个 1–20 字')
  const rawStale = body.staleAfter === undefined ? (previous.staleAfter ?? 0) : Number(body.staleAfter)
  if (!Number.isInteger(rawStale) || (rawStale !== 0 && (rawStale < 30 || rawStale > 86400)))
    throw new Fault('超时告警阈值需为 0（自动）或 30–86400 秒')
  return {
    entryUrl,
    pinned,
    group: field('group', 32),
    icon: field('icon', 12),
    container: field('container', 128),
    tags: [...new Set(tags.map((t) => t.trim()))],
    staleAfter: rawStale,
  }
}

export function checkAddress(ip, trusted) {
  if (!isIPv4(ip)) throw new Fault('需要可用的 IPv4 地址')
  const [a, b, c] = ip.split('.').map(Number)
  const forbidden =
    a === 0 ||
    a >= 224 ||
    (a === 169 && b === 254) ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 192 && b === 0 && [0, 2].includes(c)) ||
    (a === 198 && [18, 19].includes(b)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    ip === '168.63.129.16'
  const privateIP = a === 127 || a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31)
  if (forbidden || (privateIP && !trusted))
    throw new Fault('地址受限，内网服务须由管理员配置 HANAMI_ALLOWED_ORIGINS')
}

export function normalize(value) {
  if (value?.version !== 1 || !['ok', 'degraded', 'down'].includes(value.status))
    throw new Fault('响应需包含 version: 1 和有效的 status')
  const { metrics = {}, message = '', data = {} } = value
  if (
    !metrics ||
    typeof metrics !== 'object' ||
    Array.isArray(metrics) ||
    Object.keys(metrics).length > 100 ||
    Object.entries(metrics).some(([key, val]) => !key.length || key.length > 80 || !Number.isFinite(val))
  )
    throw new Fault('metrics 应为最多 100 项的数值字典')
  if (
    typeof message !== 'string' ||
    message.length > 240 ||
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data)
  )
    throw new Fault('message 最长 240 字，data 应为 JSON 对象')
  // Keep untrusted values within SQLite JSON and browser rendering limits.
  function validateData(obj, depth) {
    if (depth > 32) throw new Fault('data 嵌套超过 32 层')
    for (const item of Object.values(obj)) {
      if (item && typeof item === 'object') validateData(item, depth + 1)
      if (typeof item === 'number' && !Number.isFinite(item)) throw new Fault('data 包含非有限数值')
    }
  }
  validateData(data, 1)
  return { version: 1, status: value.status, message, metrics, data }
}

async function resolveAddress(url, trusted, signal) {
  const { address } = await Promise.race([
    lookup(url.hostname, { family: 4 }),
    new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true })),
  ])
  checkAddress(address, trusted)
  return address
}

export async function collectLight(kind, raw, allowed, timeout = 8000) {
  const url = new URL(probeURL(kind, raw, allowed))
  const signal = AbortSignal.timeout(timeout)
  const start = performance.now()
  const report = (status, message, metrics = {}) => ({
    version: 1,
    status,
    message,
    metrics: { ...metrics, latency_ms: Math.round(performance.now() - start) },
    data: {},
  })
  try {
    const address = await resolveAddress(url, kind === 'tcp' || allowed.has(url.origin), signal)
    if (kind === 'tcp') {
      await new Promise((resolve, reject) => {
        const socket = createConnection({ host: address, port: Number(url.port), signal }, () => {
          socket.destroy()
          resolve()
        })
        socket.on('error', reject)
      })
      return report('ok', 'TCP 连接成功')
    }
    const code = await getHTTP(url, address, signal, {}, (res, resolve) => {
      resolve(res.statusCode)
      res.destroy()
    })
    return report(code >= 500 ? 'down' : code >= 400 ? 'degraded' : 'ok', 'HTTP ' + code, {
      status_code: code,
    })
  } catch (err) {
    if (err instanceof Fault) throw err
    return report('down', signal.aborted ? '连接超时' : '连接失败，请检查地址、DNS 或服务状态')
  }
}

function getHTTP(url, address, signal, headers, handle) {
  // Pin the validated address, preserving Host and TLS SNI. Never follow redirects.
  return new Promise((resolve, reject) => {
    const transport = url.protocol === 'https:' ? https : http
    const req = transport.get(
      url,
      {
        family: 4,
        agent: false,
        signal,
        headers: { 'user-agent': 'Hanami/1', ...headers },
        lookup: (_host, opts, cb) => (opts.all ? cb(null, [{ address, family: 4 }]) : cb(null, address, 4)),
      },
      (res) => {
        res.on('error', reject)
        handle(res, resolve, reject)
      },
    )
    req.on('error', reject)
  })
}

export async function collectRemote(urlString, token, allowed, timeout = 8000) {
  const url = endpoint(urlString, allowed)
  const signal = AbortSignal.timeout(timeout)
  try {
    const address = await resolveAddress(url, allowed.has(url.origin), signal)
    const headers = { accept: 'application/json' }
    if (token) headers.authorization = 'Bearer ' + token
    return await getHTTP(url, address, signal, headers, (res, resolve, reject) => {
      const fail = (message) => {
        reject(new Fault(message))
        res.destroy()
      }
      if (res.statusCode !== 200) return fail('接口返回 HTTP ' + res.statusCode)
      if (!/^application\/json\b/i.test(res.headers['content-type'] || ''))
        return fail('接口需返回 application/json')
      const chunks = []
      let size = 0
      res.on('data', (chunk) => {
        size += chunk.length
        if (size > 256 * 1024) return fail('响应超过 256 KiB')
        chunks.push(chunk)
      })
      res.on('end', () => {
        try {
          const value = normalize(JSON.parse(Buffer.concat(chunks).toString()))
          const json = JSON.stringify(value)
          if (token && json.includes(JSON.stringify(token).slice(1, -1)))
            return fail('接口回显了凭据，已拒绝存储')
          resolve(value)
        } catch (err) {
          reject(err instanceof Fault ? err : new Fault('JSON 响应无效或嵌套过深'))
        }
      })
    })
  } catch (err) {
    if (err instanceof Fault) throw err
    throw new Fault(signal.aborted ? '接口响应超时' : '连接失败，请检查地址、DNS 或 TLS 证书')
  }
}
