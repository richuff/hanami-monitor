import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { resourceProbe, hostReport, dockerReport, nodeReport, dockerAction } from './probes.js'
import { Fault, endpoint, collectRemote, vault } from './protocol.js'

const intervals = [15, 30, 60, 300, 900, 3600]
const json = JSON.stringify
const builtins = { host: '本机服务器', docker: 'Docker Engine', node: 'Node.js' }
const pointLimit = 24 * 3600 * 1000

export function createMonitor({
  dir,
  socket = '/var/run/docker.sock',
  allowControl = false,
  allowed = new Set(),
  displayName = '管理员',
  auth = false,
}) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
  const secrets = vault(dir)
  const db = new DatabaseSync(path.join(dir, 'hanami.sqlite'))
  db.exec(
    'PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;' +
      'CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY, kind TEXT, name TEXT COLLATE NOCASE UNIQUE, url TEXT, secret TEXT, interval INTEGER, enabled INTEGER, last INTEGER);' +
      'CREATE TABLE IF NOT EXISTS samples(id INTEGER PRIMARY KEY AUTOINCREMENT, source TEXT REFERENCES sources ON DELETE CASCADE,time INTEGER,trigger TEXT,elapsed INTEGER,status TEXT,message TEXT,payload TEXT);' +
      'CREATE INDEX IF NOT EXISTS by_source ON samples(source,id DESC);CREATE INDEX IF NOT EXISTS by_time ON samples(time);' +
      'CREATE TABLE IF NOT EXISTS points (time INTEGER PRIMARY KEY,cpu REAL,mem REAL,disk REAL);' +
      'CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY,time INTEGER,level TEXT,content TEXT);' +
      'CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY,value TEXT);',
  )
  const one = (sql, ...p) => db.prepare(sql).get(...p)
  const all = (sql, ...p) => db.prepare(sql).all(...p)
  const run = (sql, ...p) => db.prepare(sql).run(...p)
  for (const [id, name] of Object.entries(builtins))
    run('INSERT OR IGNORE INTO sources VALUES(?,?,?,?,?,?,?,NULL)', id, id, name, '', '', 60, 1)
  const config = {
    name: displayName,
    retention: 7,
    ...JSON.parse(one('SELECT value FROM config WHERE key=?', 'settings')?.value || '{}'),
  }
  function event(content, level = 'info') {
    run('INSERT INTO events(time,level,content) VALUES(?,?,?)', Date.now(), level, content)
  }
  function configure(body) {
    if (
      typeof body.name !== 'string' ||
      !body.name.trim() ||
      body.name.length > 24 ||
      ![1, 3, 7, 14, 30].includes(body.retention)
    )
      throw new Fault('请检查显示名称和保留天数')
    Object.assign(config, { name: body.name.trim(), retention: body.retention })
    run('INSERT OR REPLACE INTO config VALUES(?,?)', 'settings', json(config))
    event('已更新平台设置')
    prune()
  }
  function prune() {
    run('DELETE FROM points WHERE time<?', Date.now() - pointLimit)
    run('DELETE FROM events WHERE id<=(SELECT id FROM events ORDER BY id DESC LIMIT 1 OFFSET 1000)')
    run(
      'DELETE FROM samples WHERE time<? OR id<=(SELECT id FROM samples ORDER BY id DESC LIMIT 1 OFFSET 50000)',
      Date.now() - config.retention * 86400000,
    )
    // Bound retained payloads even when an endpoint always returns its maximum.
    const cutoff = one(
      'SELECT max(id) AS cutoff FROM (SELECT id,sum(length(CAST(payload AS BLOB))) OVER(ORDER BY id DESC) AS bytes FROM samples) WHERE bytes>268435456',
    ).cutoff
    if (cutoff) run('DELETE FROM samples WHERE id<=?', cutoff)
    run(
      'UPDATE sources SET last=NULL WHERE last IS NOT NULL AND NOT EXISTS(SELECT 1 FROM samples WHERE samples.id=sources.last)',
    )
  }
  const busy = new Map()
  const probe = resourceProbe()
  let point = probe()
  function sample() {
    point = probe()
    run(
      'INSERT OR REPLACE INTO points VALUES(?,?,?,?)',
      point.time,
      point.cpu,
      point.memory.percent,
      point.disk.percent,
    )
  }
  const base =
    'SELECT s.*,h.status,h.message,h.time,h.elapsed FROM sources s LEFT JOIN samples h ON s.last=h.id'
  function source(id) {
    const row = one(base + ' WHERE s.id=?', id)
    if (!row) throw new Fault('系统不存在', 404)
    return row
  }
  function writable(id) {
    const s = source(id)
    if (busy.has(id)) throw new Fault('正在采集，请稍后再试', 409)
    return s
  }
  function save(id, body) {
    const prev = id ? writable(id) : null
    if (!prev && one('SELECT count(*) AS n FROM sources').n >= 50) throw new Fault('最多可接入 50 个系统')
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name || name.length > 40 || !intervals.includes(body.interval))
      throw new Fault('名称需为 1–40 字，请选择有效周期')
    if (one('SELECT id FROM sources WHERE name=? AND id!=?', name, id || ''))
      throw new Fault('系统名称已存在')
    const kind = prev?.kind || 'remote'
    const url = kind === 'remote' ? endpoint(body.url, allowed).href : ''
    const moved = prev && url !== prev.url
    if (body.token != null && (typeof body.token !== 'string' || !/^[\x21-\x7e]{0,1024}$/.test(body.token)))
      throw new Fault('令牌必须为不含空格的可见 ASCII 字符')
    if (moved && prev.secret && body.token == null)
      throw new Fault('修改地址时请重新输入令牌，或明确选择清除')
    const secret =
      kind !== 'remote' ? '' : body.token == null ? prev?.secret || '' : secrets.encrypt(body.token)
    const key = id || randomUUID()
    if (prev)
      run(
        'UPDATE sources SET name=?,url=?,secret=?,interval=?,last=? WHERE id=?',
        name,
        url,
        secret,
        body.interval,
        moved ? null : prev.last,
        key,
      )
    else run('INSERT INTO sources VALUES(?,?,?,?,?,?,1,NULL)', key, kind, name, url, secret, body.interval)
    event((prev ? '已更新系统 · ' : '已接入系统 · ') + name)
    return key
  }
  function enable(id, enabled) {
    const s = writable(id)
    if (typeof enabled !== 'boolean') throw new Fault('无效开关')
    run('UPDATE sources SET enabled=? WHERE id=?', Number(enabled), id)
    event((enabled ? '已恢复定时采集 · ' : '已暂停定时采集 · ') + s.name)
  }
  function remove(id) {
    const s = writable(id)
    if (s.kind !== 'remote') throw new Fault('内置系统不可删除')
    run('DELETE FROM sources WHERE id=?', id)
    event('已删除系统和记录 · ' + s.name, 'warn')
  }

  async function execute(s, trigger) {
    const start = performance.now()
    let report = null,
      message,
      status
    try {
      if (s.kind === 'host') report = hostReport(point)
      else if (s.kind === 'node') report = nodeReport()
      else if (s.kind === 'docker') report = await dockerReport(socket)
      else report = await collectRemote(s.url, secrets.decrypt(s.secret), allowed)
      message = report.message
      status = report.status
    } catch (err) {
      status = 'error'
      message = err instanceof Fault || s.kind === 'docker' ? err.message : '采集失败，请检查配置和凭据'
    }
    const elapsed = Math.round(performance.now() - start)
    db.exec('BEGIN IMMEDIATE')
    try {
      const { lastInsertRowid } = run(
        'INSERT INTO samples(source,time,trigger,elapsed,status,message,payload) VALUES(?,?,?,?,?,?,?)',
        s.id,
        Date.now(),
        trigger,
        elapsed,
        status,
        message,
        json(report),
      )
      run('UPDATE sources SET last=? WHERE id=?', lastInsertRowid, s.id)
      if (s.status !== status || trigger === 'manual') {
        const label = { ok: '正常', degraded: '告警', down: '故障', error: '采集失败' }[status]
        event(
          s.name + ' · ' + (trigger === 'manual' ? '手动采集' : '状态更新') + ' · ' + label,
          status === 'ok' ? 'info' : 'warn',
        )
      }
      db.exec('COMMIT')
      return { id: lastInsertRowid, status, message }
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
  }
  function collect(id, trigger = 'manual') {
    if (busy.has(id)) return busy.get(id)
    const task = execute(source(id), trigger).finally(() => busy.delete(id))
    busy.set(id, task)
    return task
  }
  function collectAll(trigger = 'manual', due = false) {
    const rows = all(base + ' WHERE s.enabled=1')
    return Promise.all(
      rows
        .filter((s) => !due || !s.time || s.time + s.interval * 1000 <= Date.now())
        .map((s) => collect(s.id, trigger)),
    )
  }
  const controlling = new Set()
  async function control(id, action) {
    if (!allowControl) throw new Fault('容器操作未启用', 403)
    if (controlling.has(id)) throw new Fault('容器正在操作中', 409)
    controlling.add(id)
    try {
      const latest = await dockerReport(socket)
      const c = latest.data.containers.find((c) => c.id === id)
      if (!c) throw new Fault('容器不存在', 404)
      await dockerAction(socket, id, action)
      event(c.name + ' · Docker ' + action)
      if (busy.has('docker')) await busy.get('docker')
      await collect('docker', 'control')
    } catch (err) {
      event('Docker 操作失败', 'warn')
      throw err instanceof Fault ? err : new Fault(err.message, 502)
    } finally {
      controlling.delete(id)
    }
  }

  function records({ id, status, page = 1, trigger, hours, q }, exporting = false) {
    const args = [],
      filters = []
    for (const [key, value] of Object.entries({ source: id, status, trigger }))
      if (value) {
        filters.push('h.' + key + '=?')
        args.push(value)
      }
    if (hours) {
      if (![1, 6, 24, 168].includes(Number(hours))) throw new Fault('不支持的时间范围')
      filters.push('h.time>=?')
      args.push(Date.now() - Number(hours) * 3600000)
    }
    if (q?.trim()) {
      if (q.length > 80) throw new Fault('关键词最多 80 字')
      filters.push('(instr(lower(s.name), lower(?))>0 OR instr(lower(h.message), lower(?))>0)')
      args.push(q.trim(), q.trim())
    }
    const from =
      ' FROM samples h JOIN sources s ON s.id=h.source' +
      (filters.length ? ' WHERE ' + filters.join(' AND ') : '')
    const total = one('SELECT count(*) AS n' + from, ...args).n
    const offset = (Math.max(1, Math.min(5000, Math.floor(Number(page) || 1))) - 1) * 12
    const rows = all(
      'SELECT h.id,h.source,h.time,h.elapsed,h.trigger,h.status,h.message,s.name,s.kind' +
        from +
        ' ORDER BY h.id DESC LIMIT ? OFFSET ?',
      ...args,
      exporting ? 50000 : 12,
      exporting ? 0 : offset,
    )
    return { rows, total }
  }
  function detail(id) {
    const row = one(
      'SELECT h.*,s.kind,s.name FROM samples h JOIN sources s ON h.source=s.id WHERE h.id=?',
      id,
    )
    if (!row) throw new Fault('该记录已删除或过期', 404)
    return { ...row, payload: JSON.parse(row.payload) }
  }
  // Only share built-in aggregate metrics. Never relay other connected systems.
  function publish() {
    const metrics = { cpu: point.cpu, memory: point.memory.percent, disk: point.disk.percent }
    const data = { cores: point.cores }
    let status = 'ok'
    for (const key of ['node', 'docker']) {
      const s = source(key)
      if (!s.enabled) continue
      if (!s.last || Date.now() - s.time > s.interval * 1000 + 15000 || s.status !== 'ok') status = 'degraded'
      if (!s.last) continue
      const payload = detail(s.last).payload
      if (!payload) continue
      data[key] = payload.data.version
      for (const [name, n] of Object.entries(payload.metrics)) metrics[key + '_' + name] = n
    }
    return { version: 1, status, message: 'Hanami Monitor', metrics, data }
  }
  function history(id) {
    source(id)
    return all(
      "SELECT time,elapsed,status,json_extract(payload,'$.metrics') AS metrics FROM samples WHERE source=? ORDER BY id DESC LIMIT 60",
      id,
    )
      .reverse()
      .map(({ metrics, ...s }) => ({ ...s, metrics: JSON.parse(metrics) || {} }))
  }
  function state(minutes = 15, day) {
    const now = Date.now()
    const span = ([15, 60, 1440].includes(minutes) ? minutes : 15) * 60000
    const bucket = Math.max(5000, Math.floor(span / 180))
    const points = all(
      'SELECT max(time) time,round(avg(cpu),2) cpu,round(avg(mem),2) mem,round(avg(disk),2) disk FROM points WHERE time>? GROUP BY CAST(time/? AS integer) ORDER BY time',
      now - span,
      bucket,
    )
    const checks = db.prepare('SELECT time,status FROM samples WHERE source=? ORDER BY id DESC LIMIT 30')
    const sources = all(base + ' ORDER BY s.rowid').map(({ secret, ...s }) => ({
      ...s,
      enabled: !!s.enabled,
      secured: !!secret,
      busy: busy.has(s.id),
      checks: checks.all(s.id).reverse(),
    }))
    const since = day > now - 90000000 && day <= now ? day : new Date(now).setHours(0, 0, 0, 0)
    const today = one(
      "SELECT count(*) n,count(CASE WHEN status='error' THEN 1 END) failed FROM samples WHERE time>=?",
      since,
    )
    const activity = all(
      'SELECT CAST((?-time)/60000 AS int) AS ago,count(*) n FROM samples WHERE time>? GROUP BY ago',
      now,
      now - 900000,
    )
    return {
      now,
      sources,
      points,
      point,
      today,
      activity,
      config: { ...config, allowControl, auth },
      recent: records({}).rows.slice(0, 5),
      events: all('SELECT * FROM events ORDER BY id DESC LIMIT 100'),
    }
  }
  const timers = []
  function start() {
    event('花见采集服务已启动')
    prune()
    const safely = (fn) => () =>
      Promise.resolve()
        .then(fn)
        .catch((err) => console.error('后台任务异常', err.message))
    timers.push(
      setTimeout(
        safely(async () => {
          sample()
          await collectAll('auto', true)
        }),
        350,
      ),
    )
    timers.push(
      setInterval(safely(sample), 5000),
      setInterval(
        safely(() => collectAll('auto', true)),
        1000,
      ),
      setInterval(safely(prune), 300000),
    )
  }
  async function close() {
    timers.forEach(clearTimeout)
    await Promise.allSettled(busy.values())
    db.close()
  }
  return {
    start,
    close,
    collect,
    collectAll,
    save,
    source,
    enable,
    remove,
    records,
    detail,
    history,
    publish,
    state,
    configure,
    control,
    sample,
  }
}
