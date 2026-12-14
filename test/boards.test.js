import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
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
