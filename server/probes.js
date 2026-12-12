import os from 'node:os'
import fs from 'node:fs'
import http from 'node:http'
import { performance } from 'node:perf_hooks'

const round = (n) => Math.round(n * 100) / 100
const read = (file) => {
  try {
    return fs.readFileSync(file, 'utf8').trim()
  } catch {
    return ''
  }
}
const cgroup = (name) => read('/sys/fs/cgroup/' + name)
const counter = (name, key) =>
  Number(
    cgroup(name)
      .split('\n')
      .find((x) => x.startsWith(key + ' '))
      ?.split(' ')[1],
  )
const clamp = (n) => round(Math.max(0, Math.min(100, n)))

function cpuCounters() {
  const [quota, period] = cgroup('cpu.max').split(' ').map(Number)
  const usage = counter('cpu.stat', 'usage_usec')
  if (quota && period && Number.isFinite(usage)) {
    const cores = Math.min(os.availableParallelism(), quota / period)
    return { cores, busy: usage, total: performance.now() * 1000 * cores, limited: true }
  }
  const times = os.cpus().map((c) => c.times)
  const total = times.reduce((n, t) => n + Object.values(t).reduce((s, v) => s + v, 0), 0)
  return { cores: times.length, busy: total - times.reduce((n, t) => n + t.idle, 0), total, limited: false }
}

function memory() {
  const limit = Number(cgroup('memory.max')),
    current = Number(cgroup('memory.current'))
  const limited = limit > 0 && limit <= os.totalmem() && current > 0
  const total = limited ? limit : os.totalmem()
  const used = limited
    ? Math.max(0, current - (counter('memory.stat', 'inactive_file') || 0))
    : total - os.freemem()
  return { total, used, limited, percent: clamp((used / total) * 100) }
}

function traffic() {
  const lines = read('/proc/net/dev').split('\n').slice(2)
  if (!lines.length) return null
  let rx = 0,
    tx = 0
  for (const line of lines) {
    const [iface, stats] = line.split(':')
    if (!stats || iface.trim() === 'lo') continue
    const fields = stats.trim().split(/\s+/).map(Number)
    rx += fields[0]
    tx += fields[8]
  }
  return { rx, tx }
}

export function resourceProbe() {
  let previous = cpuCounters(),
    prevNet = traffic(),
    prevAt = performance.now()
  return () => {
    const cpu = cpuCounters(),
      net = traffic(),
      now = performance.now()
    const delta = cpu.total - previous.total
    const usage = delta > 0 ? clamp(((cpu.busy - previous.busy) / delta) * 100) : 0
    const rate = (key) =>
      net && prevNet && now > prevAt
        ? Math.max(0, Math.round(((net[key] - prevNet[key]) * 1000) / (now - prevAt)))
        : null
    const network = { receive: rate('rx'), send: rate('tx') }
    previous = cpu
    prevNet = net
    prevAt = now
    const { blocks, bfree, bsize } = fs.statfsSync(process.cwd())
    const disk = {
      used: (blocks - bfree) * bsize,
      total: blocks * bsize,
      percent: clamp(((blocks - bfree) / blocks) * 100),
    }
    return {
      time: Date.now(),
      cpu: usage,
      cores: cpu.cores,
      limited: cpu.limited,
      memory: memory(),
      disk,
      network,
    }
  }
}

export function hostReport(r) {
  return {
    version: 1,
    status: 'ok',
    message: os.hostname(),
    metrics: { cpu: r.cpu, memory: r.memory.percent, disk: r.disk.percent, uptime: Math.round(os.uptime()) },
    data: {
      ...r,
      hostname: os.hostname(),
      platform: os.platform(),
      release: os.release(),
      distribution: read('/etc/os-release').match(/^PRETTY_NAME="?([^"\n]+)/m)?.[1] || os.type(),
      arch: os.arch(),
      cpuModel: os.cpus()[0]?.model || os.arch(),
      load: os.loadavg().map(round),
    },
  }
}

// Read process accounting only. Arguments and environment can contain credentials.
function nodeProcesses() {
  if (process.platform !== 'linux') return null
  try {
    const rows = []
    for (const entry of fs.readdirSync('/proc')) {
      if (!/^\d+$/.test(entry)) continue
      const file = '/proc/' + entry
      if (!['node', 'nodejs', 'MainThread'].includes(read(file + '/comm'))) continue
      const info = read(file + '/status')
      if (Number(info.match(/^Uid:\s+(\d+)/m)?.[1]) !== process.getuid()) continue
      try {
        if (!/\/node(js)?( \(deleted\))?$/.test(fs.readlinkSync(file + '/exe'))) continue
      } catch {
        continue
      }
      rows.push({
        pid: Number(entry),
        rss: 1024 * (Number(info.match(/^VmRSS:\s+(\d+)/m)?.[1]) || 0),
        threads: Number(info.match(/^Threads:\s+(\d+)/m)?.[1]) || 0,
      })
    }
    return rows.sort((a, b) => b.rss - a.rss).slice(0, 100)
  } catch {
    return null
  }
}
export function nodeReport() {
  const { rss, heapUsed, heapTotal, external } = process.memoryUsage()
  return {
    version: 1,
    status: 'ok',
    message: process.version,
    metrics: { rss, heapUsed, heapTotal, external, uptime: Math.round(process.uptime()) },
    data: {
      processes: nodeProcesses(),
      version: process.version,
      pid: process.pid,
      arch: process.arch,
      v8: process.versions.v8,
      openssl: process.versions.openssl,
      uv: process.versions.uv,
      sqlite: process.versions.sqlite,
      env: process.env.NODE_ENV || 'production',
    },
  }
}

// Use only local Unix socket calls. Do not expose inspect, logs, environment or shell commands.
export function dockerRequest(socketPath, path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const fail = () => reject(new Error('无法连接 Docker，请检查本机套接字和访问权限'))
    const req = http.request({ socketPath, path, method, agent: false }, (res) => {
      let size = 0,
        body = ''
      res.setEncoding('utf8')
      res.on('data', (chunk) => {
        size += Buffer.byteLength(chunk)
        if (size > 4 * 1024 * 1024) req.destroy(new Error('oversize'))
        else body += chunk
      })
      res.on('error', fail)
      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300)
          return reject(new Error('Docker 返回 HTTP ' + res.statusCode))
        try {
          resolve(body ? JSON.parse(body) : null)
        } catch {
          fail()
        }
      })
    })
    const deadline = setTimeout(() => req.destroy(new Error('timeout')), method === 'POST' ? 18000 : 4500)
    req.on('close', () => clearTimeout(deadline))
    req.on('error', fail)
    req.end()
  })
}
export async function dockerReport(socket) {
  const [version, list] = await Promise.all([
    dockerRequest(socket, '/version'),
    dockerRequest(socket, '/containers/json?all=1'),
  ])
  const containers = list.map((c) => ({
    id: c.Id,
    name: c.Names?.[0]?.replace(/^\//, '') || c.Id.slice(0, 12),
    image: c.Image,
    state: c.State,
    status: c.Status,
    created: c.Created,
    ports: [
      ...new Set(
        (c.Ports || [])
          .filter((p) => p.PublicPort)
          .map((p) => p.PublicPort + '→' + p.PrivatePort + '/' + p.Type),
      ),
    ],
  }))
  const running = containers.filter((c) => c.state === 'running').length
  const unhealthy = containers.filter(
    (c) => c.status.includes('(unhealthy)') || ['restarting', 'dead'].includes(c.state),
  ).length
  return {
    version: 1,
    status: unhealthy ? 'degraded' : 'ok',
    message: 'Docker ' + version.Version,
    metrics: { total: containers.length, running, unhealthy },
    data: {
      version: version.Version,
      api: version.ApiVersion,
      os: version.Os,
      arch: version.Arch,
      containers,
    },
  }
}

export async function dockerAction(socket, id, action) {
  if (!/^[0-9a-f]{64}$/.test(id) || !['start', 'stop', 'restart'].includes(action))
    throw new Error('无效的容器操作')
  await dockerRequest(
    socket,
    '/containers/' + id + '/' + action + (action === 'start' ? '' : '?t=10'),
    'POST',
  )
}
