import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { app, temp, listen } from './fixtures.js'

test('board endpoints require the admin session and configured integration', async (t) => {
  const key = 'test-read-'.repeat(4)
  const url = await app(t, { HANAMI_PASSWORD: 'test-board-password', HANAMI_API_TOKEN: key })
  const headers = { 'X-Hanami': '1' }
  const endpoint = url + '/api/boards/bot/api/overview'
  assert.equal((await fetch(endpoint, { headers })).status, 401)
  assert.equal(
    (await fetch(endpoint, { headers: { ...headers, Authorization: 'Bearer ' + key } })).status,
    403,
  )
  const login = await fetch(url + '/api/login', {
    method: 'POST',
    headers,
    body: JSON.stringify({ password: 'test-board-password' }),
  })
  headers.Cookie = login.headers.get('set-cookie').split(';')[0]
  assert.equal((await fetch(endpoint, { headers })).status, 503)
  const vaultRes = await fetch(url + '/api/boards/vault/api/status', { headers })
  assert.equal(vaultRes.status, 200)
  const vaultJson = await vaultRes.json()
  assert.ok('health' in vaultJson && 'db' in vaultJson)
  assert.equal((await fetch(url + '/api/boards/vault/api/unknown', { headers })).status, 404)
  assert.equal((await fetch(url + '/api/boards/traffic/api/login', { headers })).status, 404)
  assert.equal(
    (
      await fetch(url + '/api/boards/traffic/api/reports', {
        headers,
        method: 'POST',
        body: JSON.stringify({ title: 'x'.repeat(18000) }),
      })
    ).status,
    503,
  )
})
test('native boards relay only selected service credentials and preserve request body', async (t) => {
  const dir = temp(t)
  const previous = process.env.CREDENTIALS_DIRECTORY
  process.env.CREDENTIALS_DIRECTORY = dir
  t.after(() => {
    if (previous) process.env.CREDENTIALS_DIRECTORY = previous
    else delete process.env.CREDENTIALS_DIRECTORY
  })
  fs.writeFileSync(path.join(dir, 'bot-board'), 'test-bot')
  fs.writeFileSync(path.join(dir, 'traffic-board'), 'test-traffic')
  const { forwardBoard } = await import('../server/boards.js?test')
  const request = globalThis.fetch
  const seen = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    seen.push({ url, headers: init.headers, body: await new Response(ReadableStream.from(init.body)).text() })
    return Response.json({ ok: true })
  })
  const url = await listen(t, (req, res) =>
    forwardBoard(req, res, new URL(req.url, 'http://localhost'), () => {}),
  )
  for (const route of ['bot/api/tasks', 'traffic/api/budget']) {
    const res = await request(url + '/api/boards/' + route, {
      method: 'POST',
      headers: { Cookie: 'unrelated=abc', 'Content-Type': 'application/json' },
      body: '{"x":1}',
    })
    assert.deepEqual(await res.json(), { ok: true })
  }
  assert.equal(seen[0].headers['x-manage-token'], 'test-bot')
  assert.equal(seen[1].headers['x-hanami-service'], 'test-traffic')
  assert.ok(seen.every((x) => x.body === '{"x":1}' && !JSON.stringify(x.headers).includes('unrelated')))
})

test('vault board exposes safe metadata only and never leaks secrets', async (t) => {
  const dir = temp(t)
  const vwData = path.join(dir, 'vw-data')
  fs.mkdirSync(vwData, { recursive: true })
  fs.writeFileSync(
    path.join(dir, '.env'),
    [
      'DOMAIN=https://vault.example.test',
      'SIGNUPS_ALLOWED=false',
      'WEBSOCKET_ENABLED=true',
      'ADMIN_TOKEN=super-secret-admin-token-do-not-leak',
    ].join('\n') + '\n',
  )
  const db = new DatabaseSync(path.join(vwData, 'db.sqlite3'))
  db.exec(`
    CREATE TABLE users (uuid TEXT PRIMARY KEY, email TEXT, name TEXT, created_at TEXT, updated_at TEXT, enabled INTEGER, password_hash TEXT);
    CREATE TABLE twofactor (uuid TEXT PRIMARY KEY, user_uuid TEXT, atype INTEGER, enabled INTEGER, data TEXT);
    CREATE TABLE ciphers (uuid TEXT PRIMARY KEY, deleted_at TEXT, data TEXT);
    CREATE TABLE folders (uuid TEXT PRIMARY KEY, name TEXT);
    CREATE TABLE attachments (id TEXT PRIMARY KEY, cipher_uuid TEXT, file_name TEXT, file_size INTEGER);
    INSERT INTO users VALUES ('u1', 'alice@example.test', 'Alice', '2026-12-15 07:00:00', '2026-12-15 08:00:00', 1, 'secret-password-hash-never-expose');
    INSERT INTO twofactor VALUES ('tf1', 'u1', 0, 1, 'secret-totp-seed');
    INSERT INTO ciphers VALUES ('c1', NULL, 'encrypted-cipher-blob-1');
    INSERT INTO ciphers VALUES ('c2', NULL, 'encrypted-cipher-blob-2');
    INSERT INTO ciphers VALUES ('c3', '2026-12-15 07:30:00', 'encrypted-cipher-trashed');
    INSERT INTO folders VALUES ('f1', 'Personal');
    INSERT INTO attachments VALUES ('a1', 'c1', 'key.txt', 2048);
  `)
  db.close()

  const mockVault = await listen(t, (req, res) => {
    if (req.url === '/alive') {
      res.setHeader('Content-Type', 'application/json')
      return res.end('"2026-12-15T08:00:00Z"')
    }
    if (req.url === '/api/config') {
      res.setHeader('Content-Type', 'application/json')
      return res.end(JSON.stringify({ version: '2026.10.1', server: { name: 'Vaultwarden', version: '1.37.5' } }))
    }
    res.statusCode = 404
    res.end()
  })

  const key = 'test-read-'.repeat(4)
  const url = await app(t, {
    HANAMI_PASSWORD: 'test-vault-password',
    HANAMI_API_TOKEN: key,
    HANAMI_VAULT_DIR: dir,
    HANAMI_VAULT_URL: 'https://vault.example.test',
    HANAMI_VAULT_ALIVE: mockVault + '/alive',
  })
  const headers = { 'X-Hanami': '1' }
  assert.equal((await fetch(url + '/api/boards/vault/api/status', { headers })).status, 401)
  assert.equal(
    (await fetch(url + '/api/boards/vault/api/status', { headers: { ...headers, Authorization: 'Bearer ' + key } })).status,
    403,
  )

  const login = await fetch(url + '/api/login', {
    method: 'POST',
    headers,
    body: JSON.stringify({ password: 'test-vault-password' }),
  })
  headers.Cookie = login.headers.get('set-cookie').split(';')[0]

  const res = await fetch(url + '/api/boards/vault/api/status', { headers })
  assert.equal(res.status, 200)
  const raw = await res.text()
  assert.ok(!raw.includes('super-secret-admin-token-do-not-leak'))
  assert.ok(!raw.includes('secret-password-hash-never-expose'))
  assert.ok(!raw.includes('secret-totp-seed'))
  assert.ok(!raw.includes('encrypted-cipher-blob'))

  const body = JSON.parse(raw)
  assert.equal(body.health.alive, true)
  assert.equal(body.version, '1.37.5')
  assert.equal(body.settings.signupsAllowed, false)
  assert.equal(body.settings.websocketEnabled, true)
  assert.equal(body.settings.hasAdminToken, true)
  assert.equal(body.db.exists, true)
  assert.equal(body.db.userCount, 1)
  assert.equal(body.db.cipherCount, 2)
  assert.equal(body.db.trashedCount, 1)
  assert.equal(body.db.folderCount, 1)
  assert.equal(body.db.attachmentCount, 1)
  assert.equal(body.db.attachmentBytes, 2048)
  assert.equal(body.db.users[0].email, 'alice@example.test')
  assert.equal(body.db.users[0].twoFactorEnabled, true)

  const badSignups = await fetch(url + '/api/boards/vault/api/signups', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled: 'yes' }),
  })
  assert.equal(badSignups.status, 400)
})

test('triodock proxy enforces session auth, strips hanami_sid cookie, and supports disabling', async (t) => {
  const seen = []
  const mockUpstream = await listen(t, (req, res) => {
    seen.push({
      url: req.url,
      cookie: req.headers.cookie || '',
      prefix: req.headers['x-forwarded-prefix'] || '',
    })
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true, path: req.url }))
  })

  const url = await app(t, {
    HANAMI_PASSWORD: 'test-triodock-password',
    HANAMI_TRIODOCK_URL: mockUpstream,
  })
  const headers = { 'X-Hanami': '1' }

  // Unauthenticated API & preview calls must fail closed
  assert.equal((await fetch(url + '/triodock/api/health')).status, 401)
  assert.equal((await fetch(url + '/preview/demo/index.html')).status, 401)
  const htmlRedirect = await fetch(url + '/triodock/', {
    headers: { Accept: 'text/html' },
    redirect: 'manual',
  })
  assert.equal(htmlRedirect.status, 302)
  assert.equal(htmlRedirect.headers.get('location'), '/')
  assert.equal(seen.length, 0)

  // Authenticated request forwards upstream and strips hanami_sid while preserving upstream cookies
  const login = await fetch(url + '/api/login', {
    method: 'POST',
    headers,
    body: JSON.stringify({ password: 'test-triodock-password' }),
  })
  const sidCookie = login.headers.get('set-cookie').split(';')[0]
  const res1 = await fetch(url + '/triodock/api/health?x=1', {
    headers: { Cookie: `${sidCookie}; upstream_tok=abc` },
  })
  assert.equal(res1.status, 200)
  assert.deepEqual(await res1.json(), { ok: true, path: '/api/health?x=1' })
  assert.equal(seen[0].prefix, '/triodock')
  assert.equal(seen[0].cookie, 'upstream_tok=abc')

  const res2 = await fetch(url + '/preview/app/main.js', {
    headers: { Cookie: sidCookie },
  })
  assert.equal(res2.status, 200)
  assert.equal(seen[1].url, '/preview/app/main.js')
  assert.equal(seen[1].prefix, '')
  assert.equal(seen[1].cookie, '')

  // Explicitly disabled via HANAMI_TRIODOCK_URL=off
  const disabledUrl = await app(t, {
    HANAMI_PASSWORD: 'test-triodock-password',
    HANAMI_TRIODOCK_URL: 'off',
  })
  const disabledRes = await fetch(disabledUrl + '/triodock/api/health')
  assert.equal(disabledRes.status, 404)
})
