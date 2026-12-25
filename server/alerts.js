import { containerProblem } from './probes.js'
import { Fault } from './protocol.js'

const labels = {
  ok: '已恢复',
  down: '故障',
  degraded: '告警',
  error: '采集失败',
  stale: '上报超时',
  exited: '已退出',
  unhealthy: '健康检查失败',
  dead: '已失效',
  restarting: '反复重启',
}

export function alertOptions(env) {
  const number = (key, fallback, max) => {
    const n = Number(env[key] || fallback)
    if (!Number.isInteger(n) || n < 1 || n > max) throw new Error(key + ' 数值超出范围')
    return n
  }
  const options = {
    memory: number('HANAMI_MEMORY_THRESHOLD', 90, 100),
    swap: number('HANAMI_SWAP_THRESHOLD', 80, 100),
    cooldown: number('HANAMI_WEBHOOK_COOLDOWN', 900, 86400),
  }
  if (!env.HANAMI_WEBHOOK_URL) return options
  try {
    const url = new URL(env.HANAMI_WEBHOOK_URL)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.hash)
      throw new Error()
    const template = JSON.parse(env.HANAMI_WEBHOOK_TEMPLATE || '{"text":"{{text}}"}')
    if (!template || Array.isArray(template) || typeof template !== 'object') throw new Error()
    return { ...options, url, token: env.HANAMI_WEBHOOK_TOKEN, template }
  } catch {
    throw new Error('请检查 Webhook 地址与 JSON 模板')
  }
}

// Interpolate only string values in an already parsed template. Never include raw reports or logs.
function render(template, fields) {
  return JSON.stringify(template, (_, v) =>
    typeof v === 'string'
      ? v.replace(/\{\{(text|name|status|message|time|kind)\}\}/g, (_, k) => fields[k])
      : v,
  )
}

export function createAlerts(db, event, options = alertOptions({})) {
  const { url, token, template, cooldown, memory, swap } = options
  db.exec(
    'CREATE TABLE IF NOT EXISTS alert_state(key TEXT PRIMARY KEY,status TEXT,sent INTEGER,updated INTEGER,notified INTEGER);' +
      'CREATE TABLE IF NOT EXISTS alert_mutes(key TEXT PRIMARY KEY,updated INTEGER);',
  )
  const lookup = db.prepare('SELECT status,sent,notified FROM alert_state WHERE key=?')
  const update = db.prepare('INSERT OR REPLACE INTO alert_state VALUES(?,?,?,?,?)')
  const lookupMute = db.prepare('SELECT 1 FROM alert_mutes WHERE key=?')
  const addMute = db.prepare('INSERT OR REPLACE INTO alert_mutes(key,updated) VALUES(?,?)')
  const delMute = db.prepare('DELETE FROM alert_mutes WHERE key=?')
  const listMutes = db.prepare('SELECT key FROM alert_mutes ORDER BY key')
  const isMuted = (key) => !!lookupMute.get(key)
  const jobs = new Map()
  async function send(fields) {
    const headers = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = 'Bearer ' + token
    const res = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      headers,
      body: render(template, fields),
      signal: AbortSignal.timeout(5000),
    })
    // OneBot reports application errors inside an HTTP 200 response.
    if (res.ok && /\/send_private_msg\/?$/.test(url.pathname)) {
      if (!res.body) throw new Error()
      const chunks = []
      let size = 0
      for await (const chunk of res.body) {
        size += chunk.length
        if (size > 65536) throw new Error()
        chunks.push(chunk)
      }
      const payload = JSON.parse(Buffer.concat(chunks).toString())
      if (payload?.status !== 'ok' || payload?.retcode !== 0) throw new Error()
    } else {
      await res.body?.cancel()
      if (!res.ok) throw new Error()
    }
  }
  function transition(kind, id, name, status, message, muteKey) {
    const key = kind + ':' + id
    const mKey = muteKey || key
    const silenced = isMuted(mKey) || (mKey !== key && isMuted(key))
    const prev = lookup.get(key)
    const now = Date.now()
    const recovery = status === 'ok'
    const changed = (prev?.status ?? 'ok') !== status
    const muted = prev?.sent && now - prev.sent < cooldown * 1000
    // A flap suppressed during cooldown must not produce an orphan recovery.
    const deliver = url && !silenced && (recovery ? !!prev?.notified : !muted && (changed || !prev?.notified))
    if (!changed && !deliver) return
    const full = jobs.size >= 64 && !jobs.has(key)
    const queued = deliver && !full
    update.run(
      key,
      status,
      deliver && !recovery ? now : prev?.sent || 0,
      now,
      silenced ? 0 : Number(!recovery && !!(prev?.notified || queued)),
    )
    const text = '花见 · ' + name + ' · ' + labels[status] + (message ? ' · ' + message : '')
    if (!silenced && changed && (kind !== 'system' || status === 'stale' || prev?.status === 'stale'))
      event(text, recovery ? 'info' : 'warn')
    if (!deliver) return
    if (full) return event('Webhook 队列已满 · ' + name, 'warn')
    // Serialize delivery per affected system, without blocking subsequent samples.
    const job = (jobs.get(key) || Promise.resolve())
      .then(async (previousDelivered) => {
        if (recovery && previousDelivered === false) return false
        await send({ kind, name, status, message, text, time: new Date(now).toISOString() })
        event('Webhook 已送达 · ' + name + ' · ' + labels[status])
        return true
      })
      .catch(() => {
        if (!recovery) db.prepare('UPDATE alert_state SET notified=0 WHERE key=? AND sent=?').run(key, now)
        event('Webhook 发送失败 · ' + name + ' · 请检查接收端和凭据', 'warn')
        return false
      })
      .finally(() => {
        if (jobs.get(key) === job) jobs.delete(key)
      })
    jobs.set(key, job)
  }
  function resources(point) {
    let high = false
    for (const [key, name, percent, threshold] of [
      ['memory', '内存', point.memory.percent, memory],
      ['swap', 'Swap', point.swap?.percent, swap],
    ]) {
      const exceeded = percent != null && percent >= threshold
      if (exceeded) high = true
      transition(
        'resource',
        key,
        name,
        exceeded ? 'degraded' : 'ok',
        percent == null ? '未启用' : percent + '%（阈值 ' + threshold + '%）',
      )
    }
    return high
  }
  function result(s, status, report) {
    if (!s.enabled) return
    if (s.kind === 'docker' && report) {
      for (const c of report.data.containers)
        transition('container', c.id, c.name, containerProblem(c) || 'ok', c.project || '', 'container:' + c.name)
    }
    // Container and resource alerts already identify the affected member.
    const aggregate = ['host', 'docker'].includes(s.kind)
    transition(
      'system',
      s.id,
      s.name,
      aggregate && status === 'degraded' ? 'ok' : status,
      ['http', 'tcp'].includes(s.kind) ? report?.message || '' : '',
    )
  }
  return {
    resources,
    result,
    endpoint: (r) => {
      const sslWarn = r.tls && typeof r.daysLeft === 'number' && r.daysLeft <= 14
      const status = !r.ok ? 'down' : sslWarn ? 'degraded' : 'ok'
      const msg = !r.ok
        ? r.error || `${r.host}:${r.port} 不可达`
        : sslWarn
          ? `${r.host}:${r.port} 证书剩余 ${r.daysLeft} 天`
          : `${r.host}:${r.port} 正常`
      transition('endpoint', r.id, r.name, status, msg)
    },
    service: (svc) => {
      const ok = svc.active === 'active'
      transition(
        'service',
        svc.name,
        '宿主机服务 ' + svc.name,
        ok ? 'ok' : 'down',
        ok ? '运行正常' : `状态 ${svc.active}/${svc.sub}`,
      )
    },
    sendTest: async () => {
      if (!url) throw new Fault('未配置 QQ / Webhook 告警通道', 400)
      const now = Date.now()
      const text = '🌸 花见告警测试 · QQ 联动推送正常（' + new Date(now).toLocaleString('zh-CN', { hour12: false }) + '）'
      await send({
        kind: 'test',
        name: '花见平台',
        status: 'ok',
        message: '推送通道连通性测试',
        text,
        time: new Date(now).toISOString(),
      })
      event('QQ / Webhook 测试推送已发送')
    },
    stale: (s) => transition('system', s.id, s.name, 'stale', '已超过上报周期和 15 秒宽限期'),
    remove: (id) => {
      db.prepare('DELETE FROM alert_state WHERE key=?').run('system:' + id)
      delMute.run('system:' + id)
    },
    mutedKeys: () => listMutes.all().map((r) => r.key),
    isMuted,
    setMuted: (key, muted) => {
      if (muted) {
        addMute.run(key, Date.now())
        // Clear notified flag so unmuting later starts fresh without orphan recovery.
        db.prepare('UPDATE alert_state SET notified=0 WHERE key=?').run(key)
      } else {
        delMute.run(key)
      }
      return !!muted
    },
    prune: () =>
      db
        .prepare("DELETE FROM alert_state WHERE updated<? AND (status='ok' OR key LIKE 'container:%')")
        .run(Date.now() - 7 * 86400000),
    summary: { webhook: !!url, memory, swap, cooldown },
    close: () => Promise.allSettled(jobs.values()),
  }
}
