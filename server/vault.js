import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { execFile, spawn } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'
import { Fault } from './protocol.js'

const execFileAsync = promisify(execFile)
const ANSI_RE = /\x1b\[[0-9;]*m/g

function config() {
  const alive = process.env.HANAMI_VAULT_ALIVE || 'http://127.0.0.1:8080/alive'
  return {
    dir: process.env.HANAMI_VAULT_DIR || '/opt/vaultwarden',
    url: process.env.HANAMI_VAULT_URL || 'https://vault.richuff.top',
    alive,
    configUrl: process.env.HANAMI_VAULT_CONFIG_URL || alive.replace(/\/alive\/?$/, '/api/config'),
    container: process.env.HANAMI_VAULT_CONTAINER || 'vaultwarden',
    socket: process.env.HANAMI_SOCKET || '/var/run/docker.sock',
  }
}

function dockerRequest(socketPath, method, reqPath, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const req = http.request({ socketPath, path: reqPath, method }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => {
        resolve({ status: res.statusCode || 500, body: Buffer.concat(chunks) })
      })
    })
    req.setTimeout(timeoutMs, () => req.destroy(new Error('docker socket timeout')))
    req.on('error', reject)
    req.end()
  })
}

function demuxDockerLogs(buf) {
  const out = []
  let off = 0
  let framed = buf.length >= 8
  while (framed && off + 8 <= buf.length) {
    const type = buf[off]
    const pad1 = buf[off + 1]
    const pad2 = buf[off + 2]
    const pad3 = buf[off + 3]
    const size = buf.readUInt32BE(off + 4)
    if (type > 2 || pad1 !== 0 || pad2 !== 0 || pad3 !== 0 || off + 8 + size > buf.length) {
      framed = false
      break
    }
    out.push(buf.subarray(off + 8, off + 8 + size).toString('utf8'))
    off += 8 + size
  }
  const text = framed ? out.join('') : buf.toString('utf8')
  return text
    .replace(ANSI_RE, '')
    .split(/\r?\n/)
    .filter((line) => line.length > 0)
}

function parseEnv(filePath) {
  if (!fs.existsSync(filePath)) return null
  const map = {}
  for (const raw of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const idx = line.indexOf('=')
    if (idx <= 0) continue
    map[line.slice(0, idx).trim()] = line.slice(idx + 1).trim()
  }
  return map
}

function readDbStats(dbPath) {
  const empty = {
    exists: false,
    users: [],
    userCount: 0,
    cipherCount: 0,
    trashedCount: 0,
    folderCount: 0,
    attachmentCount: 0,
    attachmentBytes: 0,
    sizeBytes: 0,
  }
  if (!fs.existsSync(dbPath)) return empty
  let sizeBytes = fs.statSync(dbPath).size
  for (const suffix of ['-wal', '-shm']) {
    if (fs.existsSync(dbPath + suffix)) sizeBytes += fs.statSync(dbPath + suffix).size
  }
  const db = new DatabaseSync(dbPath, { readOnly: true })
  try {
    const userCols = new Set(db.prepare('PRAGMA table_info(users)').all().map((c) => c.name))
    const hasUuid = userCols.has('uuid')
    const hasUpdated = userCols.has('updated_at')
    const hasEnabled = userCols.has('enabled')

    const twoFactorUuids = new Set()
    if (hasUuid) {
      try {
        for (const r of db.prepare('SELECT DISTINCT user_uuid FROM twofactor WHERE enabled = 1').all()) {
          if (r.user_uuid) twoFactorUuids.add(r.user_uuid)
        }
      } catch {
        /* ignore if twofactor table absent */
      }
    }

    const selectCols = [
      hasUuid ? 'uuid' : "'' AS uuid",
      'email',
      'name',
      'created_at',
      hasUpdated ? 'updated_at' : 'NULL AS updated_at',
      hasEnabled ? 'enabled' : '1 AS enabled',
    ].join(', ')

    const users = db
      .prepare(`SELECT ${selectCols} FROM users ORDER BY created_at DESC LIMIT 50`)
      .all()
      .map((u) => ({
        email: u.email,
        name: u.name || '',
        createdAt: u.created_at,
        updatedAt: u.updated_at || null,
        enabled: u.enabled !== 0,
        twoFactorEnabled: hasUuid ? twoFactorUuids.has(u.uuid) : false,
      }))

    const userCount = db.prepare('SELECT count(*) AS c FROM users').get()?.c ?? users.length
    const cipherCount = db.prepare('SELECT count(*) AS c FROM ciphers WHERE deleted_at IS NULL').get()?.c ?? 0
    const trashedCount = db.prepare('SELECT count(*) AS c FROM ciphers WHERE deleted_at IS NOT NULL').get()?.c ?? 0
    const folderCount = db.prepare('SELECT count(*) AS c FROM folders').get()?.c ?? 0

    let attachmentCount = 0
    let attachmentBytes = 0
    try {
      const att = db.prepare('SELECT count(*) AS c, COALESCE(SUM(file_size), 0) AS bytes FROM attachments').get()
      attachmentCount = Number(att?.c ?? 0)
      attachmentBytes = Number(att?.bytes ?? 0)
    } catch {
      /* ignore if attachments table absent */
    }

    return {
      exists: true,
      users,
      userCount,
      cipherCount,
      trashedCount,
      folderCount,
      attachmentCount,
      attachmentBytes,
      sizeBytes,
    }
  } finally {
    db.close()
  }
}

async function checkAlive(aliveUrl) {
  const start = Date.now()
  try {
    const res = await fetch(aliveUrl, { signal: AbortSignal.timeout(4000) })
    await res.body?.cancel()
    return { alive: res.ok, statusCode: res.status, latencyMs: Date.now() - start }
  } catch (err) {
    return { alive: false, statusCode: 0, latencyMs: Date.now() - start, error: err?.message || 'unreachable' }
  }
}

async function fetchServerVersion(configUrl) {
  try {
    const res = await fetch(configUrl, { signal: AbortSignal.timeout(3000) })
    if (!res.ok) {
      await res.body?.cancel()
      return ''
    }
    const json = await res.json()
    return String(json?.server?.version || json?.version || '')
  } catch {
    return ''
  }
}

async function readContainerInfo(socketPath, name) {
  try {
    const res = await dockerRequest(socketPath, 'GET', `/containers/${encodeURIComponent(name)}/json`)
    if (res.status !== 200) return { present: false, name, status: 'missing' }
    const info = JSON.parse(res.body.toString('utf8'))
    const running = Boolean(info.State?.Running)
    const startedAt = info.State?.StartedAt || ''
    const startedMs = startedAt ? Date.parse(startedAt) : Number.NaN
    const uptimeSec =
      running && Number.isFinite(startedMs) && startedMs > 0
        ? Math.max(0, Math.floor((Date.now() - startedMs) / 1000))
        : null
    return {
      present: true,
      id: String(info.Id || '').slice(0, 12),
      name,
      image: info.Config?.Image || '',
      status: info.State?.Status || 'unknown',
      running,
      health: info.State?.Health?.Status || '',
      startedAt,
      uptimeSec,
      restartCount: Number(info.RestartCount || 0),
    }
  } catch {
    return { present: false, name, status: 'unavailable' }
  }
}

function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(data))
}

async function readJsonBody(req) {
  const chunks = []
  let total = 0
  for await (const c of req) {
    total += c.length
    if (total > 64 * 1024) throw new Fault('请求过大', 413)
    chunks.push(c)
  }
  const text = Buffer.concat(chunks).toString('utf8').trim()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new Fault('JSON 格式无效', 400)
  }
}

export async function handleVaultBoard(req, res, route, url, audit) {
  const cfg = config()
  const envPath = path.join(cfg.dir, '.env')
  const dbPath = path.join(cfg.dir, 'vw-data', 'db.sqlite3')

  if (route === '/api/status' && req.method === 'GET') {
    const [health, version, container, env] = await Promise.all([
      checkAlive(cfg.alive),
      fetchServerVersion(cfg.configUrl),
      readContainerInfo(cfg.socket, cfg.container),
      Promise.resolve(parseEnv(envPath)),
    ])
    let db
    try {
      db = readDbStats(dbPath)
    } catch (err) {
      db = {
        exists: false,
        error: err?.message || 'db error',
        users: [],
        userCount: 0,
        cipherCount: 0,
        trashedCount: 0,
        folderCount: 0,
        attachmentCount: 0,
        attachmentBytes: 0,
        sizeBytes: 0,
      }
    }
    return sendJson(res, 200, {
      url: cfg.url,
      dir: cfg.dir,
      version,
      checkedAt: Date.now(),
      health,
      container,
      settings: env
        ? {
            domain: env.DOMAIN || cfg.url,
            signupsAllowed: env.SIGNUPS_ALLOWED === 'true',
            websocketEnabled: env.WEBSOCKET_ENABLED === 'true',
            hasAdminToken: Boolean(env.ADMIN_TOKEN),
          }
        : null,
      db,
    })
  }

  if (route === '/api/logs' && req.method === 'GET') {
    const tail = Math.min(Math.max(Number(url.searchParams.get('tail') || 200) || 200, 10), 1000)
    let r
    try {
      r = await dockerRequest(
        cfg.socket,
        'GET',
        `/containers/${encodeURIComponent(cfg.container)}/logs?stdout=1&stderr=1&timestamps=1&tail=${tail}`,
      )
    } catch {
      throw new Fault('无法连接 Docker 服务读取日志', 502)
    }
    if (r.status !== 200) throw new Fault('无法读取 Vaultwarden 容器日志', 502)
    return sendJson(res, 200, { lines: demuxDockerLogs(r.body), tail, fetchedAt: Date.now() })
  }

  if (route === '/api/signups' && req.method === 'POST') {
    const body = await readJsonBody(req)
    if (typeof body.enabled !== 'boolean') throw new Fault('参数 enabled 必须为布尔值', 400)
    const enabled = body.enabled
    if (!fs.existsSync(envPath)) throw new Fault('未找到 Vaultwarden .env 配置', 404)
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
    let found = false
    const next = lines.map((line) => {
      if (/^\s*SIGNUPS_ALLOWED\s*=/.test(line)) {
        found = true
        return `SIGNUPS_ALLOWED=${enabled ? 'true' : 'false'}`
      }
      return line
    })
    if (!found) next.push(`SIGNUPS_ALLOWED=${enabled ? 'true' : 'false'}`)
    const normalized = next.filter((l, i, a) => i < a.length - 1 || l !== '').join('\n') + '\n'
    fs.writeFileSync(envPath, normalized, 'utf8')
    try {
      await execFileAsync('docker', ['compose', 'up', '-d'], {
        cwd: cfg.dir,
        timeout: 30000,
        env: { ...process.env, HOME: '/tmp', DOCKER_CONFIG: '/tmp/.docker' },
      })
    } catch (err) {
      audit(`密码库 · 公开注册切换失败：${err?.message || 'docker compose error'}`, 'warn')
      throw new Fault('已写入配置，但重启 Vaultwarden 容器失败', 502)
    }
    audit(`密码库 · 公开注册切换为${enabled ? '开启' : '关闭'}`, 'info')
    return sendJson(res, 200, { ok: true, signupsAllowed: enabled })
  }

  if (route === '/api/restart' && req.method === 'POST') {
    let r
    try {
      r = await dockerRequest(
        cfg.socket,
        'POST',
        `/containers/${encodeURIComponent(cfg.container)}/restart?t=5`,
        20000,
      )
    } catch {
      audit('密码库 · 重启 Vaultwarden 容器失败（Docker 不可达）', 'warn')
      throw new Fault('无法连接 Docker 服务', 502)
    }
    if (r.status >= 400) {
      audit('密码库 · 重启 Vaultwarden 容器失败（HTTP ' + r.status + '）', 'warn')
      throw new Fault('重启 Vaultwarden 容器失败', 502)
    }
    audit('密码库 · 重启 Vaultwarden 容器', 'info')
    return sendJson(res, 200, { ok: true })
  }

  if (route === '/api/backup' && req.method === 'GET') {
    const dataDir = path.join(cfg.dir, 'vw-data')
    if (!fs.existsSync(dataDir)) throw new Fault('未找到 Vaultwarden 数据目录', 404)
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)
    res.setHeader('Content-Type', 'application/gzip')
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Disposition', `attachment; filename="vaultwarden-backup-${stamp}.tar.gz"`)
    audit('密码库 · 导出数据备份', 'info')
    const child = spawn('tar', ['-czf', '-', '-C', cfg.dir, 'vw-data'])
    child.stdout.pipe(res)
    child.on('error', () => {
      if (!res.headersSent) res.statusCode = 500
      res.end()
    })
    res.on('close', () => child.kill('SIGTERM'))
    return
  }

  throw new Fault('未开放此操作', 404)
}
