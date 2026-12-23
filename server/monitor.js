import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { randomUUID, randomBytes, createHash } from 'node:crypto'
import { createAlerts } from './alerts.js'
import {
  resourceProbe,
  containerProblem,
  hostReport,
  dockerReport,
  nodeReport,
  dockerAction,
  dockerDetail,
  dockerExecCommand,
  dockerImagesSummary,
  dockerPruneImages,
  dockerAllStats,
  probeEndpoints,
  hostServices,
  isProtected,
} from './probes.js'
import { Fault, probeURL, metadata, collectLight, collectRemote, normalize, vault } from './protocol.js'

const intervals = [15, 30, 60, 300, 900, 3600]
const json = JSON.stringify
const builtins = { host: '本机服务器', docker: 'Docker Engine', node: 'Node.js' }
const pullKinds = ['remote', 'http', 'tcp']
const pointLimit = 24 * 3600 * 1000

export function createMonitor({
  dir,
  socket = '/var/run/docker.sock',
  allowControl = false,
  protectedPrefixes = [],
  allowed = new Set(),
  displayName = '管理员',
  auth = false,
  entryHost = '',
  requester = () => '',
  botStack = false,
  services = [],
  alerts,
}) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
  const filesDir = path.join(dir, 'files')
  fs.mkdirSync(filesDir, { recursive: true, mode: 0o700 })
  const clipImagesDir = path.join(dir, 'clip_images')
  fs.mkdirSync(clipImagesDir, { recursive: true, mode: 0o700 })
  const backupsDir = path.join(dir, 'backups')
  fs.mkdirSync(backupsDir, { recursive: true, mode: 0o700 })
  const secrets = vault(dir)
  const db = new DatabaseSync(path.join(dir, 'hanami.sqlite'))
  db.exec(
    'PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;' +
      'CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY, kind TEXT, name TEXT COLLATE NOCASE UNIQUE, url TEXT, secret TEXT, interval INTEGER, enabled INTEGER, last INTEGER);' +
      'CREATE TABLE IF NOT EXISTS samples(id INTEGER PRIMARY KEY AUTOINCREMENT, source TEXT REFERENCES sources ON DELETE CASCADE,time INTEGER,trigger TEXT,elapsed INTEGER,status TEXT,message TEXT,payload TEXT);' +
      'CREATE INDEX IF NOT EXISTS by_source ON samples(source,id DESC);CREATE INDEX IF NOT EXISTS by_time ON samples(time);' +
      'CREATE TABLE IF NOT EXISTS points (time INTEGER PRIMARY KEY,cpu REAL,mem REAL,disk REAL);' +
      'CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY,time INTEGER,level TEXT,content TEXT);' +
      'CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY,value TEXT);' +
      'CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY,expires INTEGER,pw TEXT);' +
      'CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY,name TEXT,size INTEGER,type TEXT,time INTEGER);' +
      'CREATE INDEX IF NOT EXISTS by_files_time ON files(time DESC);' +
      'CREATE TABLE IF NOT EXISTS clipboard (id TEXT PRIMARY KEY,content TEXT NOT NULL,device TEXT NOT NULL,time INTEGER NOT NULL);',
  )
  const one = (sql, ...p) => db.prepare(sql).get(...p)
  const all = (sql, ...p) => db.prepare(sql).all(...p)
  const run = (sql, ...p) => db.prepare(sql).run(...p)
  const addColumn = (table, name, spec) => {
    if (all('PRAGMA table_info(' + table + ')').some((c) => c.name === name)) return false
    db.exec('ALTER TABLE ' + table + ' ADD COLUMN ' + name + ' ' + spec)
    return true
  }
  addColumn('sources', 'meta', "TEXT NOT NULL DEFAULT '{}'")
  if (addColumn('events', 'sampleId', 'INTEGER')) {
    // Match the previous log format only when the source and the stored snapshot agree.
    const link = db.prepare(
      'UPDATE events SET sampleId=? WHERE id=? AND EXISTS (SELECT 1 FROM samples WHERE id=? AND source=?)',
    )
    for (const row of all('SELECT id,content FROM events ORDER BY id DESC LIMIT 1000')) {
      const match = row.content?.match(
        / · (?:手动采集|状态更新) · [^·]+ · \w+ · ([a-z0-9-]+) · #(\d+)(?: · 来源 .+)?$/,
      )
      if (match) link.run(match[2], row.id, match[2], match[1])
    }
  }
  addColumn('points', 'swap', 'REAL')
  addColumn('clipboard', 'pinned', 'INTEGER NOT NULL DEFAULT 0')
  addColumn('clipboard', 'kind', "TEXT NOT NULL DEFAULT 'text'")
  addColumn('clipboard', 'mime', "TEXT NOT NULL DEFAULT ''")
  addColumn('sessions', 'created', 'INTEGER NOT NULL DEFAULT 0')
  addColumn('sessions', 'ua', "TEXT NOT NULL DEFAULT ''")
  addColumn('sessions', 'ip', "TEXT NOT NULL DEFAULT ''")
  db.exec('CREATE INDEX IF NOT EXISTS by_clip_order ON clipboard(pinned DESC, time DESC, id DESC);')
  db.exec(
    'CREATE TABLE IF NOT EXISTS file_shares (token TEXT PRIMARY KEY,fileId TEXT NOT NULL,expiresAt INTEGER NOT NULL,maxDownloads INTEGER NOT NULL DEFAULT 0,downloadCount INTEGER NOT NULL DEFAULT 0,codeHash TEXT NOT NULL DEFAULT \'\',createdAt INTEGER NOT NULL);',
  )
  db.exec('CREATE INDEX IF NOT EXISTS by_share_file ON file_shares(fileId, createdAt DESC);')
  {
    const seenClip = new Set()
    for (const row of all("SELECT id,content,COALESCE(kind,'text') AS kind FROM clipboard ORDER BY COALESCE(pinned,0) DESC, time DESC, id DESC")) {
      if (row.kind !== 'text') continue
      const norm = row.content.replace(/\r\n?/g, '\n').trim()
      if (seenClip.has(norm)) run('DELETE FROM clipboard WHERE id=?', row.id)
      else {
        seenClip.add(norm)
        if (norm !== row.content) run('UPDATE clipboard SET content=? WHERE id=?', norm, row.id)
      }
    }
  }
  for (const [id, name] of Object.entries(builtins))
    run(
      'INSERT OR IGNORE INTO sources(id,kind,name,url,secret,interval,enabled) VALUES(?,?,?,?,?,?,?)',
      id,
      id,
      name,
      '',
      '',
      60,
      1,
    )
  const saved = JSON.parse(one('SELECT value FROM config WHERE key=?', 'settings')?.value || '{}')
  // Retention is a platform invariant. Never reinstate a saved numeric TTL.
  const config = { name: saved.name ?? displayName, retention: 'forever' }
  if (saved.retention !== config.retention)
    run('INSERT OR REPLACE INTO config VALUES(?,?)', 'settings', json(config))
  function event(content, level = 'info', sampleId = null) {
    const address = requester()
    if (address) content += ' · 来源 ' + address
    run(
      'INSERT INTO events(time,level,content,sampleId) VALUES(?,?,?,?)',
      Date.now(),
      level,
      content,
      sampleId,
    )
  }
  const notifier = createAlerts(db, event, alerts)
  function configure(body) {
    if (typeof body.name !== 'string' || !body.name.trim() || body.name.length > 24)
      throw new Fault('请检查显示名称')
    const name = body.name.trim()
    run('INSERT OR REPLACE INTO config VALUES(?,?)', 'settings', json({ ...config, name }))
    event(name === config.name ? '已更新平台设置' : '已更新平台设置 · 修改显示名称')
    config.name = name
  }
  function prune() {
    notifier.prune()
    run('DELETE FROM sessions WHERE expires<=?', Date.now())
    run('DELETE FROM file_shares WHERE expiresAt<=?', Date.now())
    run('DELETE FROM points WHERE time<?', Date.now() - pointLimit)
    run('DELETE FROM events WHERE id<=(SELECT id FROM events ORDER BY id DESC LIMIT 1 OFFSET 1000)')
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
      'INSERT OR REPLACE INTO points(time,cpu,mem,disk,swap) VALUES(?,?,?,?,?)',
      point.time,
      point.cpu,
      point.memory.percent,
      point.disk.percent,
      point.swap?.percent ?? null,
    )
    if (source('host').enabled) notifier.resources(point)
    const now = Date.now()
    const pushRows = all(base + " WHERE s.kind='push' AND s.enabled=1 AND h.time IS NOT NULL")
    for (const s of pushRows) {
      const meta = metadata({}, JSON.parse(s.meta))
      const limitMs = meta.staleAfter > 0 ? meta.staleAfter * 1000 : s.interval * 1000 + 15000
      if (s.time + limitMs < now) notifier.stale(s)
    }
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
    const kind = body.kind ?? prev?.kind ?? 'remote'
    if (prev ? prev.kind !== kind : !pullKinds.includes(kind)) throw new Fault('采集类型无效或不可修改')
    const url = pullKinds.includes(kind) ? probeURL(kind, body.url, allowed) : ''
    const meta = metadata(body, prev ? JSON.parse(prev.meta) : {})
    const moved = prev && url !== prev.url
    if (body.token != null && (typeof body.token !== 'string' || !/^[\x21-\x7e]{0,1024}$/.test(body.token)))
      throw new Fault('令牌必须为不含空格的可见 ASCII 字符')
    if (moved && prev.secret && body.token == null)
      throw new Fault('修改地址时请重新输入令牌，或明确选择清除')
    if (kind !== 'remote' && body.token) throw new Fault('此采集类型不支持令牌')
    const secret =
      kind !== 'remote' ? '' : body.token == null ? prev?.secret || '' : secrets.encrypt(body.token)
    const key = id || randomUUID()
    if (prev)
      run(
        'UPDATE sources SET name=?,url=?,secret=?,interval=?,last=?,meta=? WHERE id=?',
        name,
        url,
        secret,
        body.interval,
        moved ? null : prev.last,
        json(meta),
        key,
      )
    else
      run(
        'INSERT INTO sources(id,kind,name,url,secret,interval,enabled,meta) VALUES(?,?,?,?,?,?,1,?)',
        key,
        kind,
        name,
        url,
        secret,
        body.interval,
        json(meta),
      )
    event(
      [
        prev ? '已更新系统' : '已接入系统',
        name,
        kind,
        key,
        prev && prev.name !== name && '原名称 ' + prev.name,
        '周期 ' +
          (prev && prev.interval !== body.interval ? prev.interval + ' → ' : '') +
          body.interval +
          ' 秒',
        moved && '变更采集地址',
        body.token != null && (secret ? '更新令牌' : '移除令牌'),
      ]
        .filter(Boolean)
        .join(' · '),
    )
    return key
  }
  if (botStack && !one("SELECT 1 FROM config WHERE key='botStack'")) {
    db.exec('BEGIN IMMEDIATE')
    try {
      for (const [name, kind, port, container] of [
        ['QQ Bot', 'http', 8000, 'bot'],
        ['NapCat', 'http', 6099, 'napcat'],
        ['PostgreSQL', 'tcp', 5432, 'postgres'],
      ]) {
        const url = kind + '://127.0.0.1:' + port
        if (one('SELECT 1 FROM sources WHERE name=? OR url=?', name, probeURL(kind, url, allowed))) continue
        save(null, {
          name,
          kind,
          url,
          interval: 60,
          container,
          group: 'AI Bot',
          pinned: kind === 'http',
          entryUrl: kind === 'http' ? 'http://{host}:' + port : '',
        })
      }
      run("INSERT INTO config VALUES('botStack','1')")
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
  }
  function ingest(body) {
    const id = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : 'push-default'
    if (!/^[a-z0-9-]{1,40}$/.test(id)) throw new Fault('系统 id 须为 1–40 位小写字母、数字或连字符')
    const report = normalize(body)
    const rawName = typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 40) : id
    const interval = intervals.includes(Number(body.interval)) ? Number(body.interval) : 60
    let s = one(base + ' WHERE s.id=?', id)
    if (!s) {
      if (one('SELECT count(*) AS n FROM sources').n >= 50) throw new Fault('最多可接入 50 个系统')
      if (one('SELECT id FROM sources WHERE name=? AND id!=?', rawName, id)) throw new Fault('系统名称已存在')
      run(
        'INSERT INTO sources(id,kind,name,url,secret,interval,enabled) VALUES(?,?,?,?,?,?,1)',
        id,
        'push',
        rawName,
        '',
        '',
        interval,
      )
      event('已接入推送系统 · ' + rawName + ' · ' + id)
      s = one(base + ' WHERE s.id=?', id)
    } else {
      if (s.kind !== 'push') throw new Fault('该系统不支持被动推送', 409)
      if (!s.enabled) return { ok: true, id, paused: true }
    }
    const result = record(s, 'push', 0, report.status, report.message, report, interval)
    return { ok: true, id: s.id, sampleId: result.id, status: result.status }
  }
  function enable(id, enabled) {
    const s = writable(id)
    if (typeof enabled !== 'boolean') throw new Fault('无效开关')
    run('UPDATE sources SET enabled=? WHERE id=?', Number(enabled), id)
    event((enabled ? '已恢复采集 · ' : '已暂停采集 · ') + [s.name, s.kind, id].join(' · '))
  }
  function remove(id) {
    const s = writable(id)
    if (Object.hasOwn(builtins, s.kind)) throw new Fault('内置系统不可删除')
    run('DELETE FROM sources WHERE id=?', id)
    notifier.remove(id)
    event('已删除系统和记录 · ' + [s.name, s.kind, id].join(' · '), 'warn')
  }

  async function execute(s, trigger) {
    const start = performance.now()
    let report = null,
      message,
      status
    try {
      if (s.kind === 'host') {
        report = hostReport(point)
        if (s.enabled && notifier.resources(point)) {
          report.status = 'degraded'
          report.message = '内存或 Swap 使用率达到阈值'
        }
      } else if (s.kind === 'node') report = nodeReport()
      else if (s.kind === 'docker') report = await dockerReport(socket, protectedPrefixes)
      else if (s.kind === 'http' || s.kind === 'tcp') report = await collectLight(s.kind, s.url, allowed)
      else report = await collectRemote(s.url, secrets.decrypt(s.secret), allowed)
      message = report.message
      status = report.status
    } catch (err) {
      status = 'error'
      message = err instanceof Fault || s.kind === 'docker' ? err.message : '采集失败，请检查配置和凭据'
    }
    const elapsed = Math.round(performance.now() - start)
    return record(s, trigger, elapsed, status, message, report)
  }
  function record(s, trigger, elapsed, status, message, report, interval = s.interval) {
    let sampleId
    db.exec('BEGIN IMMEDIATE')
    try {
      sampleId = run(
        'INSERT INTO samples(source,time,trigger,elapsed,status,message,payload) VALUES(?,?,?,?,?,?,?)',
        s.id,
        Date.now(),
        trigger,
        elapsed,
        status,
        message,
        json(report),
      ).lastInsertRowid
      run('UPDATE sources SET last=?,interval=? WHERE id=?', sampleId, interval, s.id)
      // Keep routine successes in history. Include changed failures without flooding the audit log.
      if (
        s.status !== status ||
        !['auto', 'push'].includes(trigger) ||
        (status !== 'ok' && ['http', 'tcp'].includes(s.kind) && message !== s.message)
      ) {
        const labels = { ok: '正常', degraded: '告警', down: '故障', error: '采集失败' }
        const action = {
          manual: '手动采集',
          auto: '定时采集',
          control: '操作检查',
          setup: '配置检查',
          push: '主动推送',
        }[trigger]
        const transition =
          s.status === status ? labels[status] : (labels[s.status] || '首次') + ' → ' + labels[status]
        // Remote and push messages may contain private data. Leave their payload in the snapshot.
        const reason =
          s.kind === 'docker' && report?.metrics.unhealthy
            ? report.data.containers
                .filter(containerProblem)
                .slice(0, 8)
                .map((c) => c.name + ' ' + containerProblem(c))
                .join(', ')
            : ['http', 'tcp', 'host', 'node', 'docker'].includes(s.kind) || status === 'error'
              ? message
              : ''
        event(
          [
            s.name,
            action,
            transition,
            reason,
            trigger !== 'push' && elapsed + ' ms',
            '周期 ' + interval + ' 秒',
            s.kind,
            s.id,
            '#' + sampleId,
          ]
            .filter(Boolean)
            .join(' · '),
          status === 'ok' ? 'info' : 'warn',
          sampleId,
        )
      }
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
    notifier.result(s, status, report)
    return { id: sampleId, status, message }
  }
  function collect(id, trigger = 'manual') {
    const s = source(id)
    if (s.kind === 'push') throw new Fault('推送系统由客户端主动上报，无需手动拉取', 400)
    if (busy.has(id)) return busy.get(id)
    const task = execute(s, trigger).finally(() => busy.delete(id))
    busy.set(id, task)
    return task
  }
  function collectAll(trigger = 'manual', due = false) {
    const rows = all(base + " WHERE s.enabled=1 AND s.kind!='push'")
    return Promise.all(
      rows
        .filter((s) => !due || !s.time || s.time + s.interval * 1000 <= Date.now())
        .map((s) => collect(s.id, trigger)),
    )
  }
  async function batch({ ids, action }) {
    if (
      !Array.isArray(ids) ||
      !ids.length ||
      ids.length > 50 ||
      ids.some((id) => typeof id !== 'string') ||
      !['pause', 'resume', 'collect', 'delete'].includes(action)
    )
      throw new Fault('请选择系统及批量操作')
    const rows = [...new Set(ids)].map((id) => (action === 'collect' ? source(id) : writable(id)))
    const targets = rows.filter((s) =>
      action === 'collect'
        ? s.kind !== 'push'
        : action === 'delete'
          ? !Object.hasOwn(builtins, s.kind)
          : !!s.enabled === (action === 'pause'),
    )
    if (action === 'delete') {
      for (const s of targets) remove(s.id)
      return { count: targets.length, skipped: rows.length - targets.length, failed: 0 }
    }
    if (action !== 'collect') for (const s of targets) enable(s.id, action === 'resume')
    const results =
      action === 'pause'
        ? []
        : await Promise.all(
            targets
              .filter((s) => s.kind !== 'push')
              .map((s) => collect(s.id, action === 'collect' ? 'manual' : 'setup')),
          )
    return {
      count: targets.length,
      skipped: rows.length - targets.length,
      failed: results.filter((r) => r.status === 'error').length,
    }
  }
  function clearSamples(id) {
    const s = writable(id)
    const removed = Number(run('DELETE FROM samples WHERE source=?', id).changes || 0)
    run('UPDATE sources SET last=NULL WHERE id=?', id)
    event('已清空历史样本 · ' + [s.name, s.kind, id, removed + ' 条'].join(' · '), 'warn')
    return { ok: true, id, removed }
  }
  function fileSize(name) {
    try {
      return fs.statSync(path.join(dir, name)).size
    } catch {
      return 0
    }
  }
  function storage() {
    const dbBytes = fileSize('hanami.sqlite')
    const walBytes = fileSize('hanami.sqlite-wal')
    const shmBytes = fileSize('hanami.sqlite-shm')
    const sampleStat = one(
      'SELECT count(*) AS n, COALESCE(sum(length(CAST(payload AS BLOB))),0) AS bytes, min(time) AS oldest, max(time) AS newest FROM samples',
    )
    const points = one('SELECT count(*) AS n FROM points').n
    const events = one('SELECT count(*) AS n FROM events').n
    const perSource = all(
      'SELECT s.id,s.name,s.kind,s.enabled,s.meta,count(h.id) AS count,COALESCE(sum(length(CAST(h.payload AS BLOB))),0) AS bytes,min(h.time) AS oldest,max(h.time) AS newest FROM sources s LEFT JOIN samples h ON h.source=s.id GROUP BY s.id ORDER BY bytes DESC, count DESC, s.rowid ASC',
    ).map(({ meta, enabled, ...row }) => ({
      ...row,
      enabled: !!enabled,
      group: metadata({}, JSON.parse(meta)).group,
    }))
    return {
      dbBytes,
      walBytes,
      totalBytes: dbBytes + walBytes + shmBytes,
      payloadBytes: Number(sampleStat.bytes || 0),
      samples: Number(sampleStat.n || 0),
      points: Number(points || 0),
      events: Number(events || 0),
      retention: config.retention,
      oldest: sampleStat.oldest || null,
      newest: sampleStat.newest || null,
      sources: perSource,
    }
  }
  function files() {
    return all('SELECT id,name,size,type,time FROM files ORDER BY time DESC, id DESC')
  }
  function filesUsed() {
    return Number(one('SELECT COALESCE(sum(size),0) AS n FROM files').n || 0)
  }
  function file(id) {
    return one('SELECT id,name,size,type,time FROM files WHERE id=?', id)
  }
  function addFile(item) {
    run(
      'INSERT INTO files(id,name,size,type,time) VALUES(?,?,?,?,?)',
      item.id,
      item.name,
      item.size,
      item.type,
      item.time,
    )
    event('已上传中转文件 · ' + item.name + ' · ' + item.size + ' 字节')
  }
  function removeFile(id) {
    const row = file(id)
    if (!row) return null
    run('DELETE FROM file_shares WHERE fileId=?', id)
    run('DELETE FROM files WHERE id=?', id)
    event('已删除中转文件 · ' + row.name + ' · ' + row.size + ' 字节')
    return row
  }
  const hashShareCode = (code) =>
    code ? createHash('sha256').update('hanami-share:' + String(code)).digest('hex') : ''
  function createFileShare(fileId, { ttlHours = 24, maxDownloads = 0, code = '' } = {}) {
    const item = file(fileId)
    if (!item) throw new Fault('文件不存在', 404)
    const hours = Math.max(0.5, Math.min(24 * 30, Number(ttlHours) || 24))
    const maxDl = Math.max(0, Math.min(1000, Math.floor(Number(maxDownloads) || 0)))
    const cleanCode = String(code || '').trim().slice(0, 24)
    const token = randomBytes(9).toString('base64url')
    const now = Date.now()
    const expiresAt = now + Math.round(hours * 3600 * 1000)
    run(
      'INSERT INTO file_shares(token,fileId,expiresAt,maxDownloads,downloadCount,codeHash,createdAt) VALUES(?,?,?,?,0,?,?)',
      token,
      fileId,
      expiresAt,
      maxDl,
      hashShareCode(cleanCode),
      now,
    )
    event('已生成文件分享外链 · ' + item.name)
    return {
      token,
      fileId,
      expiresAt,
      maxDownloads: maxDl,
      downloadCount: 0,
      hasCode: !!cleanCode,
      createdAt: now,
    }
  }
  function listFileShares(fileId) {
    const now = Date.now()
    run('DELETE FROM file_shares WHERE expiresAt<=?', now)
    return all(
      'SELECT token,fileId,expiresAt,maxDownloads,downloadCount,codeHash,createdAt FROM file_shares WHERE fileId=? ORDER BY createdAt DESC',
      fileId,
    ).map((r) => ({
      token: r.token,
      fileId: r.fileId,
      expiresAt: r.expiresAt,
      maxDownloads: r.maxDownloads,
      downloadCount: r.downloadCount,
      hasCode: !!r.codeHash,
      createdAt: r.createdAt,
    }))
  }
  function deleteFileShare(token) {
    if (!/^[A-Za-z0-9_-]{8,32}$/.test(token)) return false
    const res = run('DELETE FROM file_shares WHERE token=?', token)
    return Number(res?.changes || 0) > 0
  }
  function inspectFileShare(token) {
    if (!/^[A-Za-z0-9_-]{8,32}$/.test(token)) return null
    const row = one(
      'SELECT s.token,s.fileId,s.expiresAt,s.maxDownloads,s.downloadCount,s.codeHash,s.createdAt,f.name,f.size,f.type AS mime FROM file_shares s JOIN files f ON f.id=s.fileId WHERE s.token=?',
      token,
    )
    if (!row) return null
    if (row.expiresAt <= Date.now()) {
      run('DELETE FROM file_shares WHERE token=?', token)
      return null
    }
    return {
      token: row.token,
      fileId: row.fileId,
      expiresAt: row.expiresAt,
      maxDownloads: row.maxDownloads,
      downloadCount: row.downloadCount,
      hasCode: !!row.codeHash,
      codeHash: row.codeHash,
      createdAt: row.createdAt,
      name: row.name,
      size: row.size,
      mime: row.mime,
    }
  }
  function consumeFileShare(token, code = '') {
    const share = inspectFileShare(token)
    if (!share) throw new Fault('分享链接不存在或已过期', 404)
    if (share.maxDownloads > 0 && share.downloadCount >= share.maxDownloads)
      throw new Fault('该分享链接已达到最大下载次数', 410)
    if (share.hasCode) {
      if (!code || hashShareCode(String(code).trim()) !== share.codeHash) {
        throw new Fault('提取码错误', 403)
      }
    }
    run('UPDATE file_shares SET downloadCount=downloadCount+1 WHERE token=?', token)
    return share
  }
  function clips(query = '') {
    const terms = String(query || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 8)
    const cols = "id,content,device,time,COALESCE(pinned,0) AS pinned,COALESCE(kind,'text') AS kind,COALESCE(mime,'') AS mime"
    if (!terms.length) {
      return all(
        `SELECT ${cols} FROM clipboard ORDER BY COALESCE(pinned,0) DESC, time DESC, id DESC`,
      )
    }
    const where = terms
      .map(() => '(instr(lower(content), lower(?))>0 OR instr(lower(device), lower(?))>0)')
      .join(' AND ')
    const args = terms.flatMap((t) => [t, t])
    return all(
      `SELECT ${cols} FROM clipboard WHERE ${where} ORDER BY COALESCE(pinned,0) DESC, time DESC, id DESC`,
      ...args,
    )
  }
  function clip(id) {
    return one(
      "SELECT id,content,device,time,COALESCE(pinned,0) AS pinned,COALESCE(kind,'text') AS kind,COALESCE(mime,'') AS mime FROM clipboard WHERE id=?",
      id,
    )
  }
  function addClip(item) {
    const content = String(item.content || '').replace(/\r\n?/g, '\n').trim()
    const existing = all(
      "SELECT id,content,device,time,COALESCE(pinned,0) AS pinned,COALESCE(kind,'text') AS kind,COALESCE(mime,'') AS mime FROM clipboard WHERE COALESCE(kind,'text')='text' AND content=? ORDER BY COALESCE(pinned,0) DESC, time DESC, id DESC",
      content,
    )
    if (existing.length) {
      const keep = existing[0]
      run('UPDATE clipboard SET device=?, time=? WHERE id=?', item.device, item.time, keep.id)
      for (const dup of existing.slice(1)) run('DELETE FROM clipboard WHERE id=?', dup.id)
      event('已更新剪贴板记录（自动去重） · ' + item.device + ' · ' + content.length + ' 字')
      return { ...keep, device: item.device, time: item.time }
    }
    run(
      "INSERT INTO clipboard(id,content,device,time,pinned,kind,mime) VALUES(?,?,?,?,?,'text','')",
      item.id,
      content,
      item.device,
      item.time,
      item.pinned ? 1 : 0,
    )
    event('已保存剪贴板内容 · ' + item.device + ' · ' + content.length + ' 字')
    return { ...item, content, kind: 'text', mime: '' }
  }
  function addClipImage(item) {
    const content = item.content || '[图片] ' + (item.name || 'image.png')
    run(
      "INSERT INTO clipboard(id,content,device,time,pinned,kind,mime) VALUES(?,?,?,?,?,'image',?)",
      item.id,
      content,
      item.device,
      item.time,
      item.pinned ? 1 : 0,
      item.mime || 'image/png',
    )
    event('已保存剪贴板图片 · ' + item.device + ' · ' + content)
    return { ...item, content, kind: 'image' }
  }
  function pinClip(id, pinned) {
    const row = clip(id)
    if (!row) return null
    const next = pinned ? 1 : 0
    run('UPDATE clipboard SET pinned=? WHERE id=?', next, id)
    event((next ? '已置顶' : '已取消置顶') + '剪贴板内容 · ' + row.id)
    return { ...row, pinned: next }
  }
  function removeClip(id) {
    const row = clip(id)
    if (!row) return null
    run('DELETE FROM clipboard WHERE id=?', id)
    if (row.kind === 'image') fs.rmSync(path.join(clipImagesDir, id), { force: true })
    event('已删除剪贴板内容 · ' + row.id)
    return row
  }
  function clearClips(includePinned = false) {
    const imgRows = includePinned
      ? all("SELECT id FROM clipboard WHERE kind='image'")
      : all("SELECT id FROM clipboard WHERE COALESCE(pinned,0)=0 AND kind='image'")
    const res = includePinned
      ? run('DELETE FROM clipboard')
      : run('DELETE FROM clipboard WHERE COALESCE(pinned,0)=0')
    for (const r of imgRows) fs.rmSync(path.join(clipImagesDir, r.id), { force: true })
    const removed = Number(res?.changes || 0)
    if (removed > 0) event('已清空剪贴板记录 · ' + removed + ' 条')
    return { removed }
  }
  function pruneClipsOlderThan(days) {
    const d = Math.max(1, Math.min(3650, Math.floor(Number(days) || 0)))
    if (!d) throw new Fault('清理天数须为正整数', 400)
    const cutoff = Date.now() - d * 86400000
    const imgRows = all("SELECT id FROM clipboard WHERE COALESCE(pinned,0)=0 AND time < ? AND kind='image'", cutoff)
    const res = run('DELETE FROM clipboard WHERE COALESCE(pinned,0)=0 AND time < ?', cutoff)
    for (const r of imgRows) fs.rmSync(path.join(clipImagesDir, r.id), { force: true })
    const removed = Number(res?.changes || 0)
    if (removed > 0) event(`已清理 ${d} 天前未置顶剪贴板 · ${removed} 条`)
    return { removed, days: d }
  }
  function pruneFilesOlderThan(days) {
    const d = Math.max(1, Math.min(3650, Math.floor(Number(days) || 0)))
    if (!d) throw new Fault('清理天数须为正整数', 400)
    const cutoff = Date.now() - d * 86400000
    const rows = all('SELECT id,name FROM files WHERE time < ?', cutoff)
    if (rows.length) {
      for (const r of rows) run('DELETE FROM file_shares WHERE fileId=?', r.id)
      run('DELETE FROM files WHERE time < ?', cutoff)
      event(`已清理 ${d} 天前中转文件 · ${rows.length} 个`)
    }
    return { items: rows, days: d }
  }
  function pruneNow() {
    // Older clients may still request a cleanup. Samples are never expired.
    prune()
    const info = storage()
    return { ok: true, removed: 0, remaining: info.samples, storage: info }
  }
  function vacuum() {
    const before = storage().totalBytes
    db.exec('PRAGMA wal_checkpoint(TRUNCATE); VACUUM;')
    const after = storage().totalBytes
    event('已执行数据库 VACUUM 压缩')
    return { ok: true, before, after, storage: storage() }
  }
  function listBackups() {
    return fs
      .readdirSync(backupsDir)
      .filter((name) => /^hanami-backup-\d{4}-\d{2}-\d{2}\.json$/.test(name))
      .map((name) => {
        const st = fs.statSync(path.join(backupsDir, name))
        return { name, size: st.size, time: st.mtimeMs }
      })
      .sort((a, b) => b.name.localeCompare(a.name))
  }
  function backupFile(name) {
    if (!/^hanami-backup-\d{4}-\d{2}-\d{2}\.json$/.test(name)) return null
    const full = path.join(backupsDir, name)
    return fs.existsSync(full) ? full : null
  }
  function runAutoBackup(force = false) {
    const d = new Date()
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const name = `hanami-backup-${stamp}.json`
    const target = path.join(backupsDir, name)
    if (!force && fs.existsSync(target)) return { name, skipped: true }
    const temp = target + '.part'
    const fd = fs.openSync(temp, 'w', 0o600)
    try {
      for (const chunk of exportBackup()) fs.writeSync(fd, chunk)
    } finally {
      fs.closeSync(fd)
    }
    fs.renameSync(temp, target)
    for (const old of listBackups().slice(7)) {
      fs.rmSync(path.join(backupsDir, old.name), { force: true })
    }
    event('已完成自动备份 · ' + name)
    return { name, skipped: false }
  }
  function* exportBackup() {
    // Keep a consistent snapshot without holding a cursor on the writer connection.
    const reader = new DatabaseSync(path.join(dir, 'hanami.sqlite'), { readOnly: true })
    let count = 0
    try {
      const header = {
        version: 1,
        exportedAt: new Date().toISOString(),
        config: exportConfig(),
        events: events(),
      }
      const rows = reader.prepare(
        'SELECT id,source,time,trigger,elapsed,status,message,payload FROM samples ORDER BY id DESC',
      )
      const cursor = rows.iterate()
      let next = cursor.next()
      yield json(header).slice(0, -1) + ',"samples":['
      while (!next.done) {
        const row = next.value
        yield (count++ ? ',' : '') + json({ ...row, payload: JSON.parse(row.payload) })
        next = cursor.next()
      }
      yield ']}'
    } finally {
      reader.close()
    }
    event('已导出全量归档包 · ' + count + ' 条样本')
  }
  function recordsCsv(params) {
    const { rows } = records(params, true)
    const esc = (raw) => {
      let s = raw == null ? '' : String(raw)
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
    }
    const header = ['ID', '系统名称', '系统ID', '类型', '采集方式', '状态', '耗时(ms)', '采集时间', '消息']
    const lines = [
      header.map(esc).join(','),
      ...rows.map((r) =>
        [
          r.id,
          r.name,
          r.source,
          r.kind,
          r.trigger,
          r.status,
          r.elapsed,
          new Date(r.time).toISOString(),
          r.message,
        ]
          .map(esc)
          .join(','),
      ),
    ]
    return '\uFEFF' + lines.join('\r\n') + '\r\n'
  }
  function exportConfig() {
    const systems = all('SELECT id,kind,name,url,interval,enabled,meta FROM sources ORDER BY rowid').map(
      ({ meta, ...s }) => {
        const fields = metadata({}, JSON.parse(meta))
        return { ...s, enabled: !!s.enabled, ...fields, entryUrl: fields.entryUrl.split(/[?#]/)[0] }
      },
    )
    event('已导出配置 · ' + systems.length + ' 个系统')
    return { version: 1, settings: { name: config.name, retention: config.retention }, systems }
  }
  function events(limit = 1000) {
    return all(
      'SELECT e.id,e.time,e.level,e.content,s.id AS sampleId FROM events e LEFT JOIN samples s ON e.sampleId=s.id ORDER BY e.id DESC LIMIT ?',
      limit,
    )
  }
  function exportEvents() {
    event('已导出事件日志')
    return all('SELECT * FROM events ORDER BY id DESC LIMIT 1000')
  }
  const controlling = new Set()
  async function control(id, action, group) {
    const locked = []
    let context = 'Docker · ' + (['start', 'stop', 'restart'].includes(action) ? action : '无效操作')
    try {
      if (!allowControl) throw new Fault('容器操作未启用', 403)
      if (!['start', 'stop', 'restart'].includes(action)) throw new Fault('无效的容器操作')
      const {
        data: { containers },
      } = await dockerReport(socket, protectedPrefixes)
      let targets
      if (group) {
        const { project, service, ids } = group
        if (
          action !== 'restart' ||
          !project ||
          typeof project !== 'string' ||
          !Array.isArray(ids) ||
          !ids.length
        )
          throw new Fault('请选择要重启的 Compose 项目')
        targets = containers.filter(
          (c) =>
            c.project === project &&
            (!service || c.service === service) &&
            c.state === 'running' &&
            !c.protected,
        )
        // Only restart the exact set the administrator saw in the confirmation.
        if (targets.length !== ids.length || targets.some((c) => !ids.includes(c.id)))
          throw new Fault('项目成员或保护规则已变化，请重新采集后确认', 409)
        context += ' · ' + project + (service ? '/' + service : '')
      } else {
        targets = containers.filter((c) => c.id === id)
        if (!targets.length) throw new Fault('容器不存在', 404)
        context += ' · ' + targets[0].name + ' · ' + id.slice(0, 12)
        if (action !== 'start' && targets[0].protected) throw new Fault('受保护容器不可停止或重启', 403)
      }
      if (targets.some((c) => controlling.has(c.id))) throw new Fault('容器正在操作中', 409)
      for (const c of targets) {
        controlling.add(c.id)
        locked.push(c.id)
      }
      const results = await Promise.allSettled(
        targets.map(async (c) => {
          const label = [c.project, c.service, c.name, c.id.slice(0, 12), c.state].filter(Boolean).join(' · ')
          try {
            await dockerAction(socket, c.id, action)
            event('Docker ' + action + ' 成功 · ' + label)
          } catch (e) {
            event('Docker ' + action + ' 失败 · ' + label + ' · ' + e.message, 'warn')
            throw e
          }
        }),
      )
      if (busy.has('docker')) await busy.get('docker')
      await collect('docker', 'control')
      const failures = results.filter((r) => r.status === 'rejected')
      if (failures.length) throw new Fault(failures.length + ' 个容器操作失败，请查看事件日志', 502)
    } catch (err) {
      event(context + ' · ' + err.message, 'warn')
      throw err instanceof Fault ? err : new Fault(err.message, 502)
    } finally {
      for (const key of locked) controlling.delete(key)
    }
  }
  async function inspect(id, kind, opts) {
    try {
      return await dockerDetail(socket, id, kind, opts)
    } catch (err) {
      throw err instanceof Fault ? err : new Fault('Docker 查询失败，请检查本机套接字和访问权限', 502)
    }
  }
  async function execContainer(id, cmd, workdir = '/') {
    if (!allowControl) throw new Fault('容器操作未启用，无法执行终端命令', 403)
    const result = await dockerExecCommand(socket, id, cmd, workdir)
    event('Docker 终端执行 · ' + id.slice(0, 12) + ' · ' + String(cmd).trim().slice(0, 60))
    return result
  }
  async function dockerImages() {
    try {
      return await dockerImagesSummary(socket)
    } catch (err) {
      throw err instanceof Fault ? err : new Fault('读取镜像信息失败', 502)
    }
  }
  async function pruneDockerImages() {
    if (!allowControl) throw new Fault('容器操作未启用，无法清理镜像', 403)
    const result = await dockerPruneImages(socket)
    event(`Docker 镜像清理 · 删除 ${result.deletedCount} 个悬空镜像 · 释放 ${result.reclaimed} 字节`)
    return result
  }
  async function dockerStatsBatch(ids) {
    return dockerAllStats(socket, ids)
  }
  const defaultEndpoints = [
    { id: 'richuff-https', name: '花见主站 HTTPS', host: 'richuff.top', port: 443, tls: true },
    { id: 'clash-https', name: 'Traffic Server HTTPS', host: 'clash.richuff.top', port: 443, tls: true },
    { id: 'hanami-3000', name: '花见直连端口', host: '106.52.177.138', port: 3000, tls: false },
    { id: 'traffic-7900', name: 'Traffic 直连端口', host: '106.52.177.138', port: 7900, tls: false },
  ]
  function getEndpoints() {
    const raw = one('SELECT value FROM config WHERE key=?', 'endpoints')?.value
    if (!raw) return defaultEndpoints
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : defaultEndpoints
    } catch {
      return defaultEndpoints
    }
  }
  function saveEndpoints(list) {
    if (!Array.isArray(list) || list.length > 30) throw new Fault('巡检目标列表无效（最多 30 条）', 400)
    const clean = list
      .map((item, idx) => ({
        id: String(item.id || `ep-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || `ep-${idx + 1}`,
        name: String(item.name || '').trim().slice(0, 40) || String(item.host || '').trim().slice(0, 40),
        host: String(item.host || '').trim().slice(0, 120),
        port: Math.max(1, Math.min(65535, Math.floor(Number(item.port) || 443))),
        tls: Boolean(item.tls),
      }))
      .filter((item) => item.host && !/[\s/\\]/.test(item.host))
    run('INSERT OR REPLACE INTO config VALUES(?,?)', 'endpoints', json(clean))
    event('已更新 SSL 与端口巡检目标 · ' + clean.length + ' 项')
    return clean
  }
  let cachedEndpointResults = []
  async function runEndpointProbes(force = false) {
    const targets = getEndpoints()
    if (!force && cachedEndpointResults.length === targets.length) {
      return { targets, results: cachedEndpointResults }
    }
    const results = await probeEndpoints(targets)
    cachedEndpointResults = results
    for (const r of results) {
      notifier.endpoint(r)
      if (r.tls && typeof r.daysLeft === 'number' && r.daysLeft <= 14) {
        event(`SSL 证书即将过期 · ${r.name} (${r.host}:${r.port}) 剩余 ${r.daysLeft} 天`, 'warn')
      } else if (!r.ok && force) {
        event(`端口巡检异常 · ${r.name} (${r.host}:${r.port}) · ${r.error || '不可达'}`, 'warn')
      }
    }
    return { targets, results }
  }
  async function checkHostServices() {
    if (!services.length) return
    const list = await hostServices(services)
    for (const svc of list) notifier.service(svc)
  }
  function listAlertTargets() {
    const mutedSet = new Set(notifier.mutedKeys())
    const srcRows = all('SELECT id,kind,name,url,enabled,last FROM sources ORDER BY id')
    const systemItems = srcRows.map((s) => ({
      key: 'system:' + s.id,
      name: s.name,
      detail: s.url || s.kind,
      enabled: !!s.enabled,
      muted: mutedSet.has('system:' + s.id),
    }))
    let containerItems = []
    const dockerSrc = srcRows.find((s) => s.id === 'docker')
    if (dockerSrc?.last) {
      const sampleRow = one('SELECT payload FROM samples WHERE id=?', dockerSrc.last)
      if (sampleRow?.payload) {
        try {
          const parsed = JSON.parse(sampleRow.payload)
          const list = parsed?.data?.containers
          if (Array.isArray(list)) {
            containerItems = list.map((c) => ({
              key: 'container:' + c.name,
              name: c.name,
              detail: [c.project, c.state].filter(Boolean).join(' · ') || c.image || '',
              enabled: true,
              muted: mutedSet.has('container:' + c.name),
            }))
          }
        } catch {}
      }
    }
    const endpointItems = getEndpoints().map((ep) => ({
      key: 'endpoint:' + ep.id,
      name: ep.name,
      detail: `${ep.host}:${ep.port} · ${ep.tls ? 'TLS' : 'TCP'}`,
      enabled: true,
      muted: mutedSet.has('endpoint:' + ep.id),
    }))
    const serviceItems = services.map((name) => ({
      key: 'service:' + name,
      name,
      detail: 'systemd 服务',
      enabled: true,
      muted: mutedSet.has('service:' + name),
    }))
    const resourceItems = [
      {
        key: 'resource:memory',
        name: '内存占用',
        detail: `阈值 ${notifier.summary.memory}%`,
        enabled: true,
        muted: mutedSet.has('resource:memory'),
      },
      {
        key: 'resource:swap',
        name: 'Swap 占用',
        detail: `阈值 ${notifier.summary.swap}%`,
        enabled: true,
        muted: mutedSet.has('resource:swap'),
      },
    ]
    return {
      webhook: notifier.summary.webhook,
      muted: [...mutedSet],
      groups: [
        { kind: 'system', title: '监控系统', items: systemItems },
        { kind: 'container', title: 'Docker 容器', items: containerItems },
        { kind: 'endpoint', title: 'SSL 与端口巡检', items: endpointItems },
        { kind: 'service', title: '宿主机服务', items: serviceItems },
        { kind: 'resource', title: '本机资源阈值', items: resourceItems },
      ].filter((g) => g.items.length > 0),
    }
  }
  function setAlertMute(key, muted) {
    if (typeof key !== 'string' || !/^(system|container|endpoint|service|resource):[A-Za-z0-9_.:@-]{1,128}$/.test(key)) {
      throw new Fault('无效的告警目标标识', 400)
    }
    const next = Boolean(muted)
    notifier.setMuted(key, next)
    event((next ? '已静音告警通知 · ' : '已恢复告警通知 · ') + key)
    return listAlertTargets()
  }

  function records(
    { id, status, page = 1, trigger, hours, q },
    exporting = false,
    insights = false,
    recentOnly = false,
  ) {
    const args = [],
      filters = []
    const abnormalOnly = status === 'abnormal'
    if (abnormalOnly) {
      filters.push("h.status!='ok'")
      status = ''
    }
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
    const summary = insights
      ? one(
          `SELECT count(*) AS n,count(distinct h.source) systems,
      count(*) filter(where h.status!='ok') abnormal,
      round(avg(h.elapsed) filter(where h.trigger!='push')) avgMs,
      max(h.elapsed) filter(where h.trigger!='push') peakMs,
      max(h.id) filter(where h.status!='ok') lastProblem` + from,
          ...args,
        )
      : undefined
    const total = recentOnly ? undefined : (summary?.n ?? one('SELECT count(*) AS n' + from, ...args).n)
    // A missed push has no failed snapshot. Compare consecutive reports before applying status/search filters.
    if (summary && (!trigger || trigger === 'push') && !q?.trim() && !status && !abnormalOnly) {
      summary.gap = one(
        `SELECT name, time, id, gap FROM (
        SELECT s.name,h.time,h.id,h.time-lag(h.time) OVER (PARTITION BY h.source ORDER BY h.id) gap` +
          from +
          (filters.length ? ' AND ' : ' WHERE ') +
          "h.trigger='push') WHERE gap IS NOT NULL ORDER BY gap DESC LIMIT 1",
        ...args,
      )
    }
    const offset = (Math.max(1, Math.min((total ?? 0) + 1, Math.floor(Number(page) || 1))) - 1) * 12
    const rows = all(
      'SELECT h.id,h.source,h.time,h.elapsed,h.trigger,h.status,h.message,s.name,s.kind' +
        (insights ? ",json_extract(h.payload,'$.metrics') metrics" : '') +
        from +
        ' ORDER BY h.id DESC LIMIT ? OFFSET ?',
      ...args,
      exporting ? 50000 : 12,
      exporting ? 0 : offset,
    )
    if (insights) for (const row of rows) row.metrics = JSON.parse(row.metrics || '{}')
    return { rows, total, summary }
  }
  function detail(id) {
    const row = one(
      'SELECT h.*,s.kind,s.name FROM samples h JOIN sources s ON h.source=s.id WHERE h.id=?',
      id,
    )
    if (!row) throw new Fault('该记录已删除或过期', 404)
    const payload = JSON.parse(row.payload)
    if (row.kind === 'docker' && payload) {
      for (const c of payload.data.containers) c.protected = isProtected(c, protectedPrefixes)
    }
    return { ...row, payload }
  }
  // Only share built-in aggregate metrics. Never relay other connected systems.
  function publish() {
    const metrics = { cpu: point.cpu, memory: point.memory.percent, disk: point.disk.percent }
    if (point.swap) metrics.swap = point.swap.percent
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
  function history(id, limit = 60) {
    source(id)
    const max = Math.max(1, Math.min(240, Math.floor(Number(limit) || 60)))
    return all(
      "SELECT time,elapsed,status,json_extract(payload,'$.metrics') AS metrics FROM samples WHERE source=? ORDER BY id DESC LIMIT ?",
      id,
      max,
    )
      .reverse()
      .map(({ metrics, ...s }) => ({ ...s, metrics: JSON.parse(metrics) || {} }))
  }
  function state(minutes = 15, day) {
    const now = Date.now()
    const span = ([15, 60, 1440].includes(minutes) ? minutes : 15) * 60000
    const bucket = Math.max(5000, Math.floor(span / 180))
    const points = all(
      'SELECT max(time) time,round(avg(cpu),2) cpu,round(avg(mem),2) mem,round(avg(disk),2) disk,round(avg(swap),2) swap FROM points WHERE time>? GROUP BY CAST(time/? AS integer) ORDER BY time',
      now - span,
      bucket,
    )
    const checks = db.prepare('SELECT time,status FROM samples WHERE source=? ORDER BY id DESC LIMIT 30')
    const sources = all(base + ' ORDER BY s.rowid').map(({ secret, meta, ...s }) => ({
      ...s,
      ...metadata({}, JSON.parse(meta)),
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
      config: { ...config, allowControl, auth, entryHost, alerts: notifier.summary },
      recent: records({}, false, false, true).rows.slice(0, 5),
      events: events(100),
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
      setInterval(safely(() => runAutoBackup(false)), 6 * 3600 * 1000),
      setInterval(safely(() => runEndpointProbes(true)), 30 * 60 * 1000),
      setInterval(safely(checkHostServices), 120 * 1000),
    )
    timers.push(setTimeout(safely(() => runAutoBackup(false)), 15000))
    timers.push(setTimeout(safely(() => runEndpointProbes(true)), 5000))
    timers.push(setTimeout(safely(checkHostServices), 8000))
  }
  async function close() {
    timers.forEach(clearTimeout)
    await Promise.allSettled(busy.values())
    await notifier.close()
    db.close()
  }
  function createSession(tokenHash, ttlMs, pwDigest, meta = {}) {
    const now = Date.now()
    run('DELETE FROM sessions WHERE expires<=?', now)
    run(
      'DELETE FROM sessions WHERE token IN (SELECT token FROM sessions ORDER BY expires DESC LIMIT -1 OFFSET 31)',
    )
    run(
      'INSERT OR REPLACE INTO sessions(token,expires,pw,created,ua,ip) VALUES(?,?,?,?,?,?)',
      tokenHash,
      now + ttlMs,
      pwDigest,
      now,
      String(meta.ua || '').slice(0, 120),
      String(meta.ip || '').slice(0, 64),
    )
  }
  function checkSession(tokenHash, pwDigest, meta = null) {
    if (!tokenHash) return false
    const row = one('SELECT expires,pw,COALESCE(ua,\'\') AS ua,COALESCE(ip,\'\') AS ip FROM sessions WHERE token=?', tokenHash)
    if (!row) return false
    const now = Date.now()
    if (row.expires <= now || row.pw !== pwDigest) {
      run('DELETE FROM sessions WHERE token=?', tokenHash)
      return false
    }
    if (meta && (!row.ua || !row.ip)) {
      const nextUa = row.ua || String(meta.ua || '').slice(0, 120)
      const nextIp = row.ip || String(meta.ip || '').slice(0, 64)
      if (nextUa !== row.ua || nextIp !== row.ip) {
        run('UPDATE sessions SET ua=?, ip=? WHERE token=?', nextUa, nextIp, tokenHash)
      }
    }
    return true
  }
  function deleteSession(tokenHash) {
    if (tokenHash) run('DELETE FROM sessions WHERE token=?', tokenHash)
  }
  function listSessions(currentTokenHash = '') {
    run('DELETE FROM sessions WHERE expires<=?', Date.now())
    return all('SELECT token,expires,COALESCE(created,0) AS created,COALESCE(ua,\'\') AS ua,COALESCE(ip,\'\') AS ip FROM sessions ORDER BY expires DESC').map(
      (r) => ({
        id: r.token.slice(0, 16),
        current: !!currentTokenHash && r.token === currentTokenHash,
        created: r.created,
        expires: r.expires,
        ua: r.ua,
        ip: r.ip,
      }),
    )
  }
  function revokeSession(prefix, currentTokenHash = '') {
    if (!/^[0-9a-f]{16}$/.test(prefix)) return false
    const row = one('SELECT token FROM sessions WHERE substr(token,1,16)=?', prefix)
    if (!row) return false
    if (currentTokenHash && row.token === currentTokenHash) throw new Fault('不能在此踢出当前登录会话，请使用退出登录', 400)
    run('DELETE FROM sessions WHERE token=?', row.token)
    event('已下线旧登录会话 · ' + prefix.slice(0, 8))
    return true
  }
  function revokeOtherSessions(currentTokenHash = '') {
    if (!currentTokenHash) return 0
    const res = run('DELETE FROM sessions WHERE token!=?', currentTokenHash)
    const count = Number(res?.changes || 0)
    if (count > 0) event('已下线其余登录会话 · ' + count + ' 个')
    return count
  }
  return {
    start,
    close,
    filesDir,
    clipImagesDir,
    files,
    filesUsed,
    file,
    addFile,
    removeFile,
    pruneFilesOlderThan,
    clips,
    clip,
    addClip,
    addClipImage,
    pinClip,
    removeClip,
    clearClips,
    pruneClipsOlderThan,
    createSession,
    checkSession,
    deleteSession,
    listSessions,
    revokeSession,
    revokeOtherSessions,
    collect,
    collectAll,
    save,
    ingest,
    source,
    enable,
    remove,
    records,
    recordsCsv,
    detail,
    history,
    clearSamples,
    storage,
    pruneNow,
    vacuum,
    listBackups,
    backupFile,
    runAutoBackup,
    exportBackup,
    publish,
    state,
    configure,
    batch,
    exportConfig,
    events,
    exportEvents,
    boardEvent: event,
    control,
    inspect,
    execContainer,
    dockerImages,
    pruneDockerImages,
    dockerStatsBatch,
    getEndpoints,
    saveEndpoints,
    runEndpointProbes,
    createFileShare,
    listFileShares,
    deleteFileShare,
    inspectFileShare,
    consumeFileShare,
    testAlert: () => notifier.sendTest(),
    listAlertTargets,
    setAlertMute,
    sample,
  }
}
