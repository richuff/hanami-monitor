import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import path from 'node:path'
import { app, listen, temp } from './fixtures.js'
import { mockDocker } from './docker.js'
import { createMonitor } from '../server/monitor.js'
import { collectLight, probeURL, vault } from '../server/protocol.js'
import { diskCounters, swapUsage } from '../server/probes.js'
import { alertOptions, createAlerts } from '../server/alerts.js'

test('old database retains system history and gains metadata and nullable swap points', async (t) => {
  const dir = temp(t)
  vault(dir)
  const db = new DatabaseSync(path.join(dir, 'hanami.sqlite'))
  db.exec(
    'CREATE TABLE sources(id TEXT PRIMARY KEY,kind TEXT,name TEXT COLLATE NOCASE UNIQUE,url TEXT,secret TEXT,interval INTEGER,enabled INTEGER,last INTEGER);' +
      "INSERT INTO sources VALUES('node','node','运行环境','','',30,1,1);" +
      'CREATE TABLE samples(id INTEGER PRIMARY KEY,source TEXT,time INTEGER,trigger TEXT,elapsed INTEGER,status TEXT,message TEXT,payload TEXT);' +
      "INSERT INTO samples VALUES(1,'node',1,'manual',1,'ok','v24','{}');" +
      'CREATE TABLE events(id INTEGER PRIMARY KEY,time INTEGER,level TEXT,content TEXT);' +
      "INSERT INTO events VALUES(1,1,'info','运行环境 · 手动采集 · 正常 · node · node · #1');" +
      'CREATE TABLE points(time INTEGER PRIMARY KEY,cpu REAL,mem REAL,disk REAL);' +
      'INSERT INTO points VALUES(' +
      (Date.now() - 10000) +
      ',1,2,3)',
  )
  db.close()
  const m = createMonitor({ dir })
  assert.equal(m.state().points[0].swap, null)
  assert.equal(m.source('node').last, 1)
  assert.equal(m.events()[0].sampleId, 1)
  assert.equal(m.state().sources.find((s) => s.id === 'node').pinned, false)
  const config = {
    name: 'Web UI',
    url: 'https://example.com',
    interval: 30,
    entryUrl: 'http://{host}:6099/app?token=hidden',
    token: 'vault-secret',
    group: 'AI Bot',
    tags: ['ops', 'ops'],
    icon: '🐱',
    pinned: true,
    container: 'napcat',
  }
  const id = m.save(null, config)
  m.save(id, { name: 'Renamed', interval: 15, url: config.url })
  for (const entryUrl of [
    'javascript:alert(1)',
    'file:///test',
    'https://a:b@host',
    'http://{host}.other',
    '',
  ]) {
    assert.throws(() => m.save(id, { ...config, entryUrl }))
  }
  assert.throws(() => m.save(id, { ...config, kind: 'http' }))
  assert.throws(() => m.save(null, { ...config, kind: 'host' }))
  await m.close()
  const next = createMonitor({ dir })
  t.after(() => next.close())
  const s = next.state().sources.find((s) => s.id === id)
  assert.equal(s.entryUrl, config.entryUrl)
  assert.equal(s.group, 'AI Bot')
  assert.equal(s.pinned, true)
  assert.deepEqual(s.tags, ['ops'])
  assert.equal(s.secured, true)
  assert.doesNotMatch(JSON.stringify(next.exportConfig()), /vault-secret|hidden|secret|token/)
})

test('HTTP/TCP probes, explicit TCP allowlist, push and batch actions share history', async (t) => {
  const calls = []
  const url = await listen(t, (req, res) => {
    calls.push(req.url)
    if (req.url === '/go') return res.writeHead(302, { location: '/redirected' }).end()
    if (req.url === '/slow') return
    res.writeHead(+req.url.slice(1) || 200).end('not JSON')
  })
  const tcp = url.replace('http:', 'tcp:'),
    allowed = new Set([url, tcp])
  for (const raw of [tcp + '/command', tcp + '?token=foo', 'tcp://localhost:0', 'tcp://user@host:80', url])
    assert.throws(() => probeURL('tcp', raw, new Set([raw])))
  assert.throws(() => probeURL('tcp', tcp, new Set([url, 'null'])))
  await assert.rejects(
    collectLight('tcp', 'tcp://169.254.169.254:80', new Set(['tcp://169.254.169.254:80'])),
    /地址受限/,
  )
  assert.equal((await collectLight('http', url + '/go', allowed)).status, 'ok')
  assert.deepEqual(calls, ['/go'])
  assert.equal((await collectLight('http', url + '/403', allowed)).status, 'degraded')
  assert.equal((await collectLight('http', url + '/500', allowed)).status, 'down')
  assert.match((await collectLight('http', url + '/slow', allowed, 80)).message, /超时/)
  const m = createMonitor({ dir: temp(t), allowed })
  t.after(() => m.close())
  const a = m.save(null, { name: 'Web', kind: 'http', url, interval: 30 })
  const b = m.save(null, { name: 'DB', kind: 'tcp', url: tcp, interval: 30 })
  const push = { id: 'client', name: '推送', version: 1, status: 'ok' }
  m.ingest(push)
  const ids = [a, b, push.id, a]
  await assert.rejects(m.batch({ ids: [a, 'missing'], action: 'pause' }))
  assert.equal(m.source(a).enabled, 1)
  assert.equal((await m.batch({ ids, action: 'pause' })).count, 3)
  assert.equal(m.ingest(push).paused, true)
  assert.deepEqual(await m.batch({ ids, action: 'collect' }), { count: 2, skipped: 1, failed: 0 })
  assert.equal(m.history(a)[0].metrics.status_code, 200)
  assert.equal(m.history(b)[0].status, 'ok')
  assert.equal(m.source(b).enabled, 0)
  await m.batch({ ids, action: 'resume' })
  assert.equal(m.state().sources.find((s) => s.id === a).checks.length, 2)
  m.remove(b)
  assert.equal(m.records({ id: b }).total, 0)
})

test('optional bot stack bootstraps only once, without changing a later deletion', async (t) => {
  const options = {
    dir: temp(t),
    botStack: true,
    allowed: new Set(['http://127.0.0.1:8000', 'http://127.0.0.1:6099', 'tcp://127.0.0.1:5432']),
  }
  const m = createMonitor(options)
  const seeded = m.state().sources.filter((s) => s.group === 'AI Bot')
  assert.deepEqual(
    seeded.map((s) => s.kind),
    ['http', 'http', 'tcp'],
  )
  assert.equal(seeded.filter((s) => s.pinned).length, 2)
  m.remove(seeded[0].id)
  await m.close()
  const next = createMonitor(options)
  t.after(() => next.close())
  assert.equal(next.state().sources.length, 5)
})

test('Docker APIs decode logs, redact inspect and stats, and protect single and grouped control', async (t) => {
  const { socket, id, protectedId, calls, list } = await mockDocker(t)
  const url = await app(t, {
    HANAMI_SOCKET: socket,
    HANAMI_DOCKER_CONTROL: '1',
    HANAMI_DOCKER_PROTECTED: ' postgres,hanami ',
  })
  const api = (route, body) =>
    fetch(url + '/api/' + route, {
      headers: { 'x-hanami': '1' },
      method: body ? 'POST' : 'GET',
      body: body ? JSON.stringify(body) : undefined,
    })
  const get = async (route) => (await api('docker/' + id + '/' + route)).json()
  const { id: record } = await (await api('systems/docker/collect', {})).json()
  const auditEntry = (await (await api('events')).json()).find((e) => e.sampleId === record)
  assert.match(auditEntry.content, /手动采集.*\d+ ms.*周期.*来源/)
  const { payload } = await (await api('records/' + record)).json()
  assert.equal(payload.data.containers[1].protected, true)
  assert.equal(payload.data.containers[0].project, 'bot-stack')
  assert.doesNotMatch(JSON.stringify(payload), /label-secret/)
  assert.equal(
    calls.some((c) => c.includes('/stats') || c.includes('/logs')),
    false,
  )
  assert.deepEqual(await get('stats'), { cpuPercent: 150, memory: { used: 1024, limit: 4096, percent: 25 } })
  const info = await get('inspect')
  assert.equal(info.restartCount, 3)
  assert.equal(info.health.output, 'ok')
  assert.deepEqual(info.mounts, [{ type: 'volume', destination: '/data', rw: true }])
  assert.doesNotMatch(JSON.stringify(info), /secret|private-path|Config/)
  assert.equal((await get('logs')).logs, '服务启动\nworker ERROR\n')
  assert.ok(calls.some((c) => c.endsWith('tail=200')))
  assert.equal((await (await api('docker/' + protectedId + '/logs?tail=2')).json()).logs, 'plain TTY')
  for (const tail of ['0', '-1', 'all', '1001', '2.5'])
    assert.equal((await api('docker/' + id + '/logs?tail=' + tail)).status, 400)
  assert.equal((await api('docker/abc/logs')).status, 404)
  for (const action of ['stop', 'restart'])
    assert.equal((await api('docker', { id: protectedId, action })).status, 403)
  const restart = (ids) => api('docker', { action: 'restart', group: { project: 'bot-stack', ids } })
  assert.equal((await restart([protectedId, id])).status, 409)
  assert.equal((await restart([id])).status, 200)
  list[0].State = 'exited'
  assert.equal((await restart([id])).status, 409)
  assert.deepEqual(
    calls.filter((c) => c.startsWith('POST')),
    ['POST /containers/' + id + '/restart?t=10'],
  )
  const audit = await (await api('events/export')).json()
  assert.ok(audit.some((e) => e.content.includes('受保护')))
  assert.ok(audit.some((e) => e.content.includes(id.slice(0, 12))))
})

test('separate read token cannot read Docker logs, settings or perform mutations', async (t) => {
  const key = 'a-token-for-readonly-access'
  const url = await app(t, { HANAMI_PASSWORD: 'my-strong-password', HANAMI_API_TOKEN: key })
  const read = (route, method = 'GET') =>
    fetch(url + '/api/' + route, { method, headers: { 'x-hanami': '1', authorization: 'Bearer ' + key } })
  assert.equal((await read('state')).status, 200)
  assert.equal((await read('settings/export')).status, 403)
  assert.equal((await read('storage')).status, 403)
  assert.equal((await read('storage/backup')).status, 403)
  assert.equal((await read('storage/prune', 'POST')).status, 403)
  assert.equal((await read('storage/vacuum', 'POST')).status, 403)
  assert.equal((await read('docker/' + 'a'.repeat(64) + '/logs')).status, 403)
  assert.equal((await read('collect', 'POST')).status, 403)
})

test('Swap and disk counters handle unavailable sources and skip partitions', () => {
  assert.deepEqual(swapUsage('SwapTotal:  512 kB\nSwapFree: 128 kB'), {
    total: 524288,
    used: 393216,
    percent: 75,
  })
  assert.equal(swapUsage('SwapTotal: 0 kB\nSwapFree: 0 kB'), null)
  assert.equal(swapUsage(''), null)
  const line = '8 0 sda 1 2 3 4 5 6 7 8 9 10 11'
  assert.deepEqual(
    diskCounters(line + '\n' + line.replace('sda', 'sda1'), (n) => n === 'sda'),
    { read: 1536, write: 3584 },
  )
  assert.equal(diskCounters(''), null)
})

test('webhook sends escaped private-message JSON on anomalies, recovery, stale push and resource crossings', async (t) => {
  const received = []
  const url = await listen(t, async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    received.push({ auth: req.headers.authorization, ...JSON.parse(body) })
    res.end(JSON.stringify({ status: 'ok', retcode: 0 }))
  })
  const options = alertOptions({
    HANAMI_WEBHOOK_URL: url + '/send_private_msg',
    HANAMI_WEBHOOK_TOKEN: 'hook-secret',
    HANAMI_WEBHOOK_TEMPLATE:
      '{"user_id":42,"message":"{{text}}","kind":"{{kind}}","status":"{{status}}","auto_escape":true}',
  })
  const db = new DatabaseSync(':memory:')
  const events = []
  const alerts = createAlerts(db, (s) => events.push(s), options)
  const s = { name: '测试 "Bot"', id: 'bot', kind: 'push', enabled: true }
  alerts.result(s, 'ok')
  alerts.result(s, 'down', { message: 'private-payload' })
  alerts.result(s, 'down')
  alerts.result(s, 'ok')
  alerts.result(s, 'down')
  alerts.result(s, 'ok')
  alerts.result(s, 'down')
  alerts.stale({ ...s, id: 'previous' })
  const point = { memory: { percent: 91 }, swap: { percent: 80 } }
  alerts.resources(point)
  alerts.resources(point)
  alerts.result({ id: 'docker', kind: 'docker', enabled: true }, 'degraded', {
    data: {
      containers: [
        { id: 'a', state: 'exited', name: 'app' },
        { id: 'b', state: 'running', status: 'Up (unhealthy)', name: 'pg' },
      ],
    },
  })
  await alerts.close()
  assert.equal(received.length, 7)
  assert.ok(received.every((r) => r.auth === 'Bearer hook-secret' && r.user_id === 42))
  assert.ok(received.some((r) => r.message.includes(s.name) && r.status === 'down'))
  assert.ok(received.some((r) => r.status === 'stale'))
  assert.equal(received.filter((r) => r.kind === 'resource').length, 2)
  assert.doesNotMatch(JSON.stringify(events), /secret|private-payload/)
  assert.doesNotMatch(JSON.stringify(received), /private-payload/)
  assert.equal(events.filter((e) => e.includes('已送达')).length, 7)
  db.close()
  assert.throws(() => alertOptions({ HANAMI_WEBHOOK_URL: url, HANAMI_WEBHOOK_TEMPLATE: 'invalid' }))
  assert.equal(received.filter((r) => r.status === 'ok').length, 1)
})

test('OneBot rejects a request with HTTP 200, no false recovery or leaked webhook details', async (t) => {
  let calls = 0
  const url = await listen(t, (_, res) => {
    calls++
    res.end(JSON.stringify({ status: 'failed', retcode: 100, message: 'private-response' }))
  })
  const options = alertOptions({ HANAMI_WEBHOOK_URL: url + '/send_private_msg?access_token=private-key' })
  const db = new DatabaseSync(':memory:')
  const events = []
  const alerts = createAlerts(db, (s) => events.push(s), options)
  const s = { id: 'bot', name: 'QQ Bot', kind: 'push', enabled: true }
  alerts.result(s, 'down')
  alerts.result(s, 'ok')
  await alerts.close()
  assert.equal(calls, 1)
  assert.match(events.join(' '), /发送失败/)
  assert.doesNotMatch(events.join(' '), /private-|已送达/)
  db.close()
})

test('push silence is detected during resource sampling and cooldown survives monitor restart', async (t) => {
  const messages = []
  const url = await listen(t, async (req, res) => {
    let text = ''
    for await (const chunk of req) text += chunk
    messages.push(JSON.parse(text).text)
    res.writeHead(204).end()
  })
  const dir = temp(t)
  const options = { dir, alerts: alertOptions({ HANAMI_WEBHOOK_URL: url }) }
  const m = createMonitor(options)
  m.enable('host', false)
  const body = { id: 'client', name: '上报客户端', interval: 15, version: 1, status: 'ok' }
  const { sampleId } = m.ingest(body)
  const db = new DatabaseSync(path.join(dir, 'hanami.sqlite'))
  const expire = db.prepare('UPDATE samples SET time=? WHERE id=?')
  expire.run(Date.now() - 32000, sampleId)
  m.sample()
  m.sample()
  const recovered = m.ingest(body)
  await m.close()
  assert.equal(messages.length, 2)
  assert.match(messages[0], /上报超时/)
  assert.match(messages[1], /已恢复/)
  expire.run(Date.now() - 32000, recovered.sampleId)
  db.close()
  const next = createMonitor(options)
  next.sample()
  await next.close()
  assert.equal(messages.length, 2)
})

test('storage stats, prune, vacuum, single-system clear, secret-free backup, CSV export, batch delete and custom staleAfter', async (t) => {
  const dir = temp(t)
  const m = createMonitor({ dir })
  t.after(() => m.close())
  for (let i = 0; i < 4; i++) {
    m.ingest({
      id: 'traffic-ledger',
      name: '本机 Clash 代理流量',
      interval: 60,
      version: 1,
      status: 'ok',
      message: '=SUM(A1) 正常上报 #' + i,
      metrics: { proxy_down_rate_bps: 1024 * (i + 1), proxy_today_mb: 12.5 + i },
      data: { node: 'HK-01', topHosts: [{ host: 'github.com', up: 100, down: 500, total: 600 }] },
    })
  }
  m.save('traffic-ledger', { name: '本机 Clash 代理流量', interval: 60, staleAfter: 180, group: '代理网络' })
  assert.equal(m.history('traffic-ledger', 2).length, 2)
  assert.equal(m.history('traffic-ledger', 120).length, 4)

  const info = m.storage()
  assert.ok(info.dbBytes > 0)
  assert.equal(info.samples, 4)
  const ledger = info.sources.find((s) => s.id === 'traffic-ledger')
  assert.equal(ledger.count, 4)
  assert.equal(ledger.group, '代理网络')

  const csv = m.recordsCsv({ id: 'traffic-ledger' })
  assert.ok(csv.startsWith('\uFEFF'))
  assert.match(csv, /'=SUM\(A1\)/)

  const backup = JSON.parse([...m.exportBackup()].join(''))
  assert.equal(backup.samples.length, 4)
  assert.doesNotMatch(JSON.stringify(backup), /vault-secret/)

  const pruned = m.pruneNow()
  assert.equal(pruned.ok, true)
  const vac = m.vacuum()
  assert.equal(vac.ok, true)

  const cleared = m.clearSamples('traffic-ledger')
  assert.equal(cleared.removed, 4)
  assert.equal(m.storage().samples, 0)
  assert.equal(m.source('traffic-ledger').last, null)

  const delRes = await m.batch({ ids: ['host', 'traffic-ledger'], action: 'delete' })
  assert.deepEqual(delRes, { count: 1, skipped: 1, failed: 0 })
  assert.throws(() => m.source('traffic-ledger'))
})

test('persistent browser sessions survive monitor restart and invalidate on password change', async (t) => {
  const dir = temp(t)
  const m1 = createMonitor({ dir })
  m1.createSession('tok-hash-1', 30 * 86400000, 'pw-a')
  assert.equal(m1.checkSession('tok-hash-1', 'pw-a'), true)
  await m1.close()

  const m2 = createMonitor({ dir })
  t.after(() => m2.close())
  assert.equal(m2.checkSession('tok-hash-1', 'pw-a'), true)
  assert.equal(m2.checkSession('tok-hash-1', 'pw-b'), false)
  assert.equal(m2.checkSession('tok-hash-1', 'pw-a'), false)
})

test('event history links transitions, skips steady pushes and hides private payloads', async (t) => {
  const m = createMonitor({ dir: temp(t) })
  t.after(() => m.close())
  const push = (status) =>
    m.ingest({
      version: 1,
      id: 'queue',
      name: 'queue',
      status,
      message: 'private-message',
      data: { token: 'private-token' },
    })
  push('ok')
  const count = m.events().length
  push('ok')
  assert.equal(m.events().length, count)
  const { sampleId } = push('down')
  const failure = m.events().find((e) => e.sampleId === sampleId)
  assert.match(failure.content, /主动推送.*正常 → 故障/)
  assert.equal(failure.level, 'warn')
  assert.doesNotMatch(JSON.stringify(m.events()), /private-/)
  m.clearSamples('queue')
  assert.equal(m.events().find((e) => e.id === failure.id).sampleId, null)
})

test('history summarizes the entire selection, keeps metrics and separates missed pushes from pull latency', async (t) => {
  const m = createMonitor({ dir: temp(t) })
  t.after(() => m.close())
  for (let i = 0; i < 15; i++)
    m.ingest({
      id: 'history',
      version: 1,
      status: i === 1 ? 'down' : 'ok',
      message: 'test',
      metrics: { queue: i },
      data: { private: 'hidden' },
    })
  await m.collect('node')
  const result = m.records({ id: 'history' }, false, true)
  assert.equal(result.rows.length, 12)
  assert.equal(result.summary.abnormal, 1)
  assert.equal(result.summary.avgMs, null)
  assert.equal(result.summary.gap.name, 'history')
  assert.equal(result.rows[0].metrics.queue, 14)
  assert.doesNotMatch(JSON.stringify(result), /hidden/)
  const filtered = m.records({ id: 'history', status: 'abnormal' }, false, true)
  assert.equal(filtered.total, 1)
  assert.equal(filtered.rows[0].id, result.summary.lastProblem)
  assert.equal(filtered.summary.gap, undefined)
  assert.equal(m.records({ id: 'history' }).rows[0].metrics, undefined)
})
