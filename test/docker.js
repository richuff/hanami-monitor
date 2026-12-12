import path from 'node:path'
import { listen, temp } from './fixtures.js'

export async function mockDocker(t) {
  const id = 'a'.repeat(64),
    protectedId = 'b'.repeat(64),
    other = 'c'.repeat(64)
  const member = (Id, service, ports = []) => ({
    Id,
    Names: ['/bot-stack-' + service + '-1'],
    Image: service + ':latest',
    Status: 'Up 5 days (healthy)',
    State: 'running',
    Labels: {
      'com.docker.compose.project': 'bot-stack',
      'com.docker.compose.service': service,
      other: 'label-secret',
    },
    Ports: ports,
  })
  const list = [
    member(id, 'bot', [
      { PublicPort: 8000, PrivatePort: 8000, Type: 'tcp' },
      { PublicPort: 1800, PrivatePort: 1800, Type: 'udp' },
    ]),
    member(protectedId, 'postgres'),
    { ...member(other, 'task'), State: 'exited', Status: 'Exited (0)' },
  ]
  const calls = []
  const socket = await listen(
    t,
    (req, res) => {
      calls.push(req.method + ' ' + req.url)
      const send = (body) => res.end(JSON.stringify(body))
      if (req.url === '/version')
        return send({ Version: '27.2', ApiVersion: '1.45', Os: 'linux', Arch: 'amd64' })
      if (req.url === '/containers/json?all=1') return send(list)
      if (req.method === 'POST') return res.writeHead(204).end()
      if (req.url.endsWith('/stats?stream=false'))
        return send({
          cpu_stats: { cpu_usage: { total_usage: 350 }, system_cpu_usage: 1200, online_cpus: 4 },
          precpu_stats: { cpu_usage: { total_usage: 200 }, system_cpu_usage: 800 },
          memory_stats: { usage: 2048, limit: 4096, stats: { inactive_file: 1024 } },
          networks: { secret: 'stats-secret' },
        })
      if (req.url.endsWith('/json'))
        return send({
          RestartCount: 3,
          Config: { Env: ['TOKEN=env-secret'] },
          Mounts: [{ Type: 'volume', Source: '/private-path', Destination: '/data', RW: true }],
          State: {
            StartedAt: '2026-01-01T02:00:00Z',
            Health: { Status: 'healthy', Log: [{ Output: 'old-secret' }, { ExitCode: 0, Output: 'ok' }] },
          },
        })
      if (req.url.includes('/logs?stdout=1&stderr=1&tail=')) {
        if (req.url.includes(protectedId)) return res.end('plain TTY')
        const frame = (channel, text) => {
          const body = Buffer.from(text),
            head = Buffer.alloc(8)
          head[0] = channel
          head.writeUInt32BE(body.length, 4)
          return Buffer.concat([head, body])
        }
        const data = Buffer.concat([frame(1, '服务启动\n'), frame(2, 'worker ERROR\n')])
        res.write(data.subarray(0, 10))
        return res.end(data.subarray(10))
      }
      res.writeHead(404).end()
    },
    path.join(temp(t), 'engine.sock'),
  )
  return { id, protectedId, other, list, socket, calls }
}
