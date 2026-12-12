import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { after } from 'node:test'
import { randomUUID } from 'node:crypto'

// Windows keeps SQLite files locked until the test's monitor / child process has closed.
const directories = []
after(() => {
  for (const dir of directories) rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
})
export function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), 'hanami-test-'))
  directories.push(dir)
  return dir
}
export async function listen(t, handler, socket) {
  const server = http.createServer(handler)
  if (socket && process.platform === 'win32') socket = '\\\\.\\pipe\\hanami-' + randomUUID()
  if (socket) server.listen(socket)
  else server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(
    () =>
      new Promise((resolve) => {
        server.close(resolve)
        server.closeAllConnections()
      }),
  )
  return socket || 'http://127.0.0.1:' + server.address().port
}
export async function app(t, options = {}) {
  const server = http.createServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const port = server.address().port
  await new Promise((resolve) => server.close(resolve))
  const dir = temp(t)
  const proc = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', 'server/main.js'], {
    env: {
      PATH: process.env.PATH,
      PORT: String(port),
      HANAMI_DATA: dir,
      HANAMI_SOCKET: join(dir, 'absent.sock'),
      ...options,
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  t.after(async () => {
    if (proc.exitCode === null) {
      proc.kill()
      await once(proc, 'exit')
    }
  })
  await Promise.race([
    once(proc.stdout, 'data'),
    once(proc, 'exit').then(() => {
      throw new Error('Server exited')
    }),
  ])
  return 'http://127.0.0.1:' + port
}
