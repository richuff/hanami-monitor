import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { endpoint, normalize, checkAddress, collectRemote, vault } from '../server/protocol.js'
import { dockerReport, dockerAction, resourceProbe, hostReport, nodeReport } from '../server/probes.js'
import { createMonitor } from '../server/monitor.js'
import { app, temp, listen } from './fixtures.js'

const response = { version: 1, status: 'ok', metrics: { rate: 80 }, data: { list: [1, 2] }, message: '在线' }
test('snapshot checks types, limits and known fields', () => {
  assert.deepEqual(normalize({ ...response, extra: true }), response)
  for (const payload of [
    null,
    {},
    { version: '1' },
    { status: 'good' },
    { metrics: [] },
    { metrics: { key: null } },
    { metrics: { n: Infinity } },
    { message: 'x'.repeat(241) },
    { data: 'test' },
  ]) {
    assert.throws(() =>
      normalize(payload === null || !Object.keys(payload).length ? payload : { ...response, ...payload }),
    )
  }
})
test('outbound URLs cannot bypass address or transport policy', () => {
  const allowed = new Set(['http://127.0.0.1:3612'])
  for (const url of [
    'file:///etc',
    'http://127.0.0.1:3613',
    'https://user:pass@example.org',
    'https://host/?token=abc',
    'https://host:8000',
    'https://[::1]',
  ])
    assert.throws(() => endpoint(url, allowed))
  assert.equal(endpoint('http://127.0.0.1:3612/api', allowed).pathname, '/api')
  for (const ip of ['169.254.169.254', '0.0.0.0', '100.100.100.200', '::1', '255.255.255.255'])
    assert.throws(() => checkAddress(ip, true))
  for (const ip of ['127.0.0.1', '10.0.0.1', '172.20.1.2', '192.168.1.20'])
    assert.throws(() => checkAddress(ip, false))
  checkAddress('192.168.11.21', true)
  checkAddress('1.1.1.1', false)
})
test('encrypted token survives restart and detects tampering', (t) => {
  const dir = temp(t),
    token = 'abc-123456',
    v = vault(dir),
    encoded = v.encrypt(token)
  assert.notEqual(encoded, v.encrypt(token))
  assert.equal(vault(dir).decrypt(encoded), token)
  const raw = Buffer.from(encoded, 'base64')
  raw[7] ^= 1
  assert.throws(() => v.decrypt(raw.toString('base64')))
})
test('HTTP collector enforces bearer, body size, status, redirect and deadline', async (t) => {
  const url = await listen(t, (req, res) => {
    res.setHeader('content-type', 'application/json; charset=utf-8')
    switch (req.url) {
      case '/go':
        res.writeHead(302, { Location: '/' }).end()
        break
      case '/big':
        res.end('a'.repeat(300000))
        break
      case '/invalid':
        res.end('{')
        break
      case '/slow':
        break
      case '/echo':
        res.end(JSON.stringify({ ...response, message: req.headers.authorization }))
        break
      default:
        if (req.headers.authorization !== 'Bearer my-token') res.writeHead(401).end()
        else res.end(JSON.stringify(response))
    }
  })
  const get = (suffix, token = 'my-token', timeout = 8000) =>
    collectRemote(url + suffix, token, new Set([url]), timeout)
  assert.deepEqual(await get('/'), response)
  await assert.rejects(get('/', 'bad'), /401/)
  await assert.rejects(get('/go'), /302/)
  await assert.rejects(get('/big'), /256/)
  await assert.rejects(get('/invalid'), /JSON/)
  await assert.rejects(get('/slow', 'my-token', 80), /超时/)
  await assert.rejects(get('/echo'), /回显/)
})
test('real host and runtime probes return bounded values', async () => {
  const probe = resourceProbe()
  await sleep(25)
  const { metrics } = hostReport(probe())
  for (const n of [metrics.cpu, metrics.memory, metrics.disk]) assert.ok(n >= 0 && n <= 100)
  assert.equal(nodeReport().data.pid, process.pid)
})
test('mock Docker socket exposes a strict subset of fields and lifecycle routes', async (t) => {
  const dir = temp(t),
    id = 'a'.repeat(64),
    seen = []
  const socket = await listen(
    t,
    (req, res) => {
      seen.push(req.method + ' ' + req.url)
      if (req.url === '/version') return res.end(JSON.stringify({ Version: 'test', ApiVersion: '1.45' }))
      if (req.url === '/containers/json?all=1')
        return res.end(
          JSON.stringify([
            {
              Id: id,
              State: 'running',
              Image: 'sample',
              Names: ['/sample'],
              Ports: [{ PrivatePort: 80, PublicPort: 3100, Type: 'tcp' }],
              Status: 'Up (unhealthy)',
              Command: 'secret',
            },
          ]),
        )
      res.writeHead(204).end()
    },
    path.join(dir, 'docker.sock'),
  )
  const report = await dockerReport(socket)
  assert.equal(report.status, 'degraded')
  assert.equal(report.metrics.running, 1)
  assert.ok(!JSON.stringify(report).includes('secret'))
  const m = createMonitor({ dir, socket })
  await assert.rejects(m.control(id, 'stop'), /未启用/)
  await m.close()
  const admin = createMonitor({ dir, socket, allowControl: true })
  t.after(() => admin.close())
  await admin.control(id, 'restart')
  assert.ok(seen.includes('POST /containers/' + id + '/restart?t=10'))
  await assert.rejects(dockerAction(socket, id, 'delete'))
  await assert.rejects(dockerAction(socket, '../danger', 'start'))
  assert.equal(seen.filter((s) => s.startsWith('POST')).length, 1)
})
test('collector deduplicates simultaneous calls and preserves state across restarts', async (t) => {
  const dir = temp(t)
  let calls = 0
  const url = await listen(t, async (req, res) => {
    calls++
    await sleep(25)
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ ...response, status: 'down' }))
  })
  const settings = { dir, allowed: new Set([url]) }
  const m = createMonitor(settings)
  const body = { name: 'Order API', interval: 15, url, token: 'super-secret-token' }
  const id = m.save(null, body)
  assert.throws(() => m.save(null, body))
  assert.throws(() => m.remove('node'))
  assert.throws(() => m.save(id, { ...body, url: url + '/other', token: undefined }))
  const first = m.collect(id)
  assert.throws(() => m.remove(id), /正在采集/)
  const r = await Promise.all([first, m.collect(id)])
  assert.equal(r[0].id, r[1].id)
  assert.equal(m.records({ id, q: '在线', hours: '1' }).total, 1)
  assert.equal(m.records({ id, q: 'order api' }, true).rows.length, 1)
  assert.equal(m.records({ id, q: '%' }).total, 0)
  assert.throws(() => m.records({ hours: '-1' }))
  assert.equal(calls, 1)
  assert.equal(m.history(id)[0].metrics.rate, 80)
  assert.equal(m.detail(r[0].id).status, 'down')
  assert.equal(m.records({ id, status: 'error' }).total, 0)
  m.enable(id, false)
  await m.collectAll()
  assert.equal(calls, 1)
  assert.ok(!JSON.stringify(m.state()).includes('super-secret-token'))
  m.configure({ name: '管理员 A', retention: 3 })
  await m.close()
  assert.equal(fs.readFileSync(path.join(dir, 'hanami.sqlite')).includes('super-secret-token'), false)
  const next = createMonitor(settings)
  t.after(() => next.close())
  assert.equal(next.state().config.retention, 'forever')
  assert.equal(next.source(id).enabled, 0)
  assert.equal(next.records({ id, trigger: 'manual' }).total, 1)
  next.remove(id)
  assert.equal(next.records({ id }).total, 0)
})
test('automatic snapshots, failed endpoint and recovery status are persisted', async (t) => {
  const dir = temp(t)
  let failed = true
  const url = await listen(t, (_, res) => {
    res.setHeader('Content-Type', 'application/json')
    if (failed) return res.writeHead(503).end()
    res.end(JSON.stringify(response))
  })
  const m = createMonitor({ dir, allowed: new Set([url]), socket: path.join(dir, 'missing') })
  t.after(() => m.close())
  const id = m.save(null, { name: 'Service', url, interval: 15 })
  m.start()
  await sleep(750)
  assert.equal(m.source(id).status, 'error')
  assert.equal(m.records({ id, trigger: 'auto' }).total, 1)
  assert.equal(m.state().points.length, 1)
  failed = false
  await m.collect(id)
  assert.equal(m.source(id).status, 'ok')
  assert.equal(m.state().sources.find((s) => s.id === id).checks.length, 2)
})
test('session auth checks origin and invalidates a logged out session', async (t) => {
  const password = 'only-for-test-suite'
  const url = await app(t, { HANAMI_PASSWORD: password })
  const api = (route, method = 'GET', body, headers = {}) =>
    fetch(url + '/api/' + route, {
      method,
      headers: { 'x-hanami': '1', ...headers },
      body: body ? JSON.stringify(body) : undefined,
    })
  assert.equal((await api('state')).status, 401)
  assert.equal((await api('login', 'POST', { password: 'nope' })).status, 401)
  const login = await api('login', 'POST', { password })
  const cookie = login.headers.get('set-cookie').split(';')[0]
  assert.equal((await api('state', 'GET', null, { cookie })).status, 200)
  assert.equal((await api('collect', 'POST', null, { cookie, origin: 'https://example.org' })).status, 403)
  assert.equal((await api('docker', 'POST', {}, { cookie })).status, 403)
  assert.equal((await api('systems/node', 'DELETE', null, { cookie })).status, 400)
  assert.equal((await api('logout', 'POST', null, { cookie })).status, 200)
  assert.equal((await api('state', 'GET', null, { cookie })).status, 401)
})
test('file relay stores uploads and allows browser and Android style downloads', async (t) => {
  const password = 'file-relay-test-password'
  const url = await app(t, { HANAMI_PASSWORD: password })
  const login = await fetch(url + '/api/login', {
    method: 'POST',
    headers: { 'x-hanami': '1', 'content-type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  assert.equal(login.status, 200)
  const cookie = login.headers.get('set-cookie').split(';')[0]
  const payload = Buffer.from('花见中转文件\nhello', 'utf8')
  const name = '报告 2026.txt'
  const upload = await fetch(url + '/api/files?name=' + encodeURIComponent(name), {
    method: 'POST',
    headers: {
      'x-hanami': '1',
      cookie,
      'content-type': 'text/plain; charset=utf-8',
    },
    body: payload,
  })
  assert.equal(upload.status, 201)
  const { file } = await upload.json()
  assert.equal(file.name, name)
  assert.equal(file.size, payload.length)
  assert.equal(file.type, 'text/plain')

  const list = await (
    await fetch(url + '/api/files', { headers: { 'x-hanami': '1', cookie } })
  ).json()
  assert.equal(list.files.length, 1)
  assert.equal(list.used, payload.length)
  assert.ok(list.limit >= list.fileLimit)

  // A plain anchor click cannot set X-Hanami, so the download route accepts same-origin cookie auth.
  const download = await fetch(url + '/api/files/' + file.id + '/download', { headers: { cookie } })
  assert.equal(download.status, 200)
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), payload)
  assert.match(download.headers.get('content-disposition'), /filename\*=UTF-8''/)
  assert.match(download.headers.get('content-disposition'), /attachment/)
  assert.equal(
    (await fetch(url + '/api/files/' + file.id + '/download')).status,
    401,
  )

  // Android's download manager sends the same custom header and session cookie.
  const android = await fetch(url + '/api/files/' + file.id + '/download', {
    headers: { 'x-hanami': '1', cookie },
  })
  assert.equal(android.status, 200)
  assert.deepEqual(Buffer.from(await android.arrayBuffer()), payload)

  const removed = await fetch(url + '/api/files/' + file.id, {
    method: 'DELETE',
    headers: { 'x-hanami': '1', cookie },
  })
  assert.equal(removed.status, 200)
  const empty = await (
    await fetch(url + '/api/files', { headers: { 'x-hanami': '1', cookie } })
  ).json()
  assert.equal(empty.files.length, 0)
  assert.equal(empty.used, 0)
})

test('file relay rejects oversized uploads and read-only API tokens', async (t) => {
  const password = 'file-limit-test-password'
  const token = 'independent-file-readonly-token'
  const url = await app(t, {
    HANAMI_PASSWORD: password,
    HANAMI_FILE_LIMIT: '4',
    HANAMI_API_TOKEN: token,
  })
  const login = await fetch(url + '/api/login', {
    method: 'POST',
    headers: { 'x-hanami': '1', 'content-type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  const cookie = login.headers.get('set-cookie').split(';')[0]
  const upload = await fetch(url + '/api/files?name=big.txt', {
    method: 'POST',
    headers: { 'x-hanami': '1', cookie, 'content-type': 'text/plain' },
    body: Buffer.from('12345'),
  })
  assert.equal(upload.status, 413)
  const readonly = await fetch(url + '/api/files', {
    headers: { 'x-hanami': '1', authorization: 'Bearer ' + token },
  })
  assert.equal(readonly.status, 403)
})
test('optional federation token grants only a non-recursive snapshot, never admin access', async (t) => {
  const token = 'independent-federation-test-token'
  const url = await app(t, { HANAMI_PASSWORD: 'private-admin-password', HANAMI_REPORT_TOKEN: token })
  const headers = { Authorization: 'Bearer ' + token }
  const endpoint = url + '/api/hanami/v1/snapshot'
  assert.equal((await fetch(endpoint)).status, 401)
  const snapshot = normalize(await (await fetch(endpoint, { headers })).json())
  assert.equal(typeof snapshot.metrics.cpu, 'number')
  assert.equal(snapshot.data.hostname, undefined)
  assert.equal(snapshot.data.containers, undefined)
  assert.equal((await fetch(url + '/api/state', { headers: { ...headers, 'X-Hanami': '1' } })).status, 401)
})
test('hostile deep JSON cannot break later SQLite history queries', () => {
  const data = {}
  let current = data
  for (let i = 0; i < 40; i++) current = current.nested = {}
  assert.throws(() => normalize({ ...response, data }), /32/)
})
test('restoring the database without its original key fails closed', (t) => {
  const dir = temp(t)
  fs.writeFileSync(path.join(dir, 'hanami.sqlite'), '')
  assert.throws(() => vault(dir), /credentials.key/)
})

test('legacy retention, scheduled maintenance and restart preserve old records beyond page and archive limits', async (t) => {
  const dir = temp(t)
  await createMonitor({ dir }).close()
  const db = new DatabaseSync(path.join(dir, 'hanami.sqlite'))
  db.prepare('UPDATE config SET value=? WHERE key=?').run(
    JSON.stringify({ name: 'Archive', retention: 1 }),
    'settings',
  )
  db.exec(`WITH RECURSIVE ids(n) AS (VALUES(1) UNION ALL SELECT n+1 FROM ids WHERE n<60001)
 INSERT INTO samples(source,time,trigger,elapsed,status,message,payload)
 SELECT 'host',n,'auto',1,'ok','original','{"metrics":{"cpu":1}}' FROM ids`)
  db.close()
  const m = createMonitor({ dir })
  t.after(() => m.close())
  assert.equal(m.state().config.name, 'Archive')
  assert.equal(m.state().config.retention, 'forever')
  m.configure({ name: 'Archive', retention: 3 })
  assert.equal(m.pruneNow().remaining, 60001)
  assert.equal(m.records({ page: 5001 }).rows[0].id, 1)
  let count = 0
  for (const chunk of m.exportBackup()) if (chunk.includes('"source":"host"')) count++
  assert.equal(count, 60001)
  assert.equal(m.detail(1).payload.metrics.cpu, 1)
})
