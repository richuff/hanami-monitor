import os from 'node:os'
import fs from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import tls from 'node:tls'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { performance } from 'node:perf_hooks'
import { Fault } from './protocol.js'

const execFileAsync = promisify(execFile)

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

export function swapUsage(info) {
  const total = Number(info.match(/^SwapTotal:\s+(\d+)/m)?.[1]) * 1024
  const free = Number(info.match(/^SwapFree:\s+(\d+)/m)?.[1]) * 1024
  if (!total || !(free >= 0 && free <= total)) return null
  return { total, used: total - free, percent: clamp(((total - free) * 100) / total) }
}

// Sum whole backing devices only, excluding partitions and virtual device stacks.
export function diskCounters(stats, device = (name) => fs.existsSync('/sys/block/' + name + '/device')) {
  let result = null
  for (const line of stats.split('\n')) {
    const fields = line.trim().split(/\s+/)
    if (fields.length < 14 || !device(fields[2])) continue
    result ??= { read: 0, write: 0 }
    result.read += Number(fields[5]) * 512
    result.write += Number(fields[9]) * 512
  }
  return result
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
    prevDisk = diskCounters(read('/proc/diskstats')),
    prevAt = performance.now()
  return () => {
    const cpu = cpuCounters(),
      net = traffic(),
      io = diskCounters(read('/proc/diskstats')),
      now = performance.now()
    const delta = cpu.total - previous.total
    const usage = delta > 0 ? clamp(((cpu.busy - previous.busy) / delta) * 100) : 0
    const rate = (curr, prev, key) =>
      curr && prev && now > prevAt
        ? Math.max(0, Math.round(((curr[key] - prev[key]) * 1000) / (now - prevAt)))
        : null
    const network = { receive: rate(net, prevNet, 'rx'), send: rate(net, prevNet, 'tx') }
    const diskIO = { read: rate(io, prevDisk, 'read'), write: rate(io, prevDisk, 'write') }
    prevDisk = io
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
      swap: swapUsage(read('/proc/meminfo')),
      diskIO,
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
    metrics: {
      cpu: r.cpu,
      memory: r.memory.percent,
      disk: r.disk.percent,
      uptime: Math.round(os.uptime()),
      ...(r.swap && { swap: r.swap.percent }),
      ...(r.diskIO.read != null && { disk_read_bps: r.diskIO.read, disk_write_bps: r.diskIO.write }),
    },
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

// Socket paths are built from fixed routes and validated IDs, never caller-provided paths.
export function dockerRequest(socketPath, reqPath, method = 'GET', binary = false, body = null, withHeaders = false) {
  return new Promise((resolve, reject) => {
    const fail = () => reject(new Error('无法连接 Docker，请检查本机套接字和访问权限'))
    const payload = body === null ? null : Buffer.from(JSON.stringify(body), 'utf8')
    const headers = payload
      ? { 'Content-Type': 'application/json', 'Content-Length': payload.length }
      : undefined
    const req = http.request({ socketPath, path: reqPath, method, headers, agent: false }, (res) => {
      let size = 0
      const chunks = []
      res.on('data', (chunk) => {
        size += chunk.length
        if (size > 4 * 1024 * 1024) {
          reject(new Fault('Docker 响应超过 4 MiB' + (binary ? '，请减少日志行数' : ''), 502))
          req.destroy()
        } else chunks.push(chunk)
      })
      res.on('error', fail)
      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300)
          return reject(new Fault('Docker 返回 HTTP ' + res.statusCode, res.statusCode === 404 ? 404 : 502))
        if (withHeaders) return resolve({ headers: res.headers, body: Buffer.concat(chunks) })
        const raw = Buffer.concat(chunks)
        if (binary) return resolve(raw)
        try {
          resolve(size ? JSON.parse(raw.toString()) : null)
        } catch {
          fail()
        }
      })
    })
    const deadline = setTimeout(() => req.destroy(new Error('timeout')), method === 'POST' ? 18000 : 6000)
    req.on('close', () => clearTimeout(deadline))
    req.on('error', fail)
    if (payload) req.write(payload)
    req.end()
  })
}
export const containerProblem = (c) =>
  c.status?.includes('(unhealthy)')
    ? 'unhealthy'
    : ['restarting', 'dead', 'exited'].includes(c.state)
      ? c.state
      : ''

export function isProtected(c, prefixes) {
  return prefixes.some((prefix) => c.name.startsWith(prefix) || c.service?.startsWith(prefix))
}
export async function dockerReport(socket, prefixes = []) {
  const [version, list] = await Promise.all([
    dockerRequest(socket, '/version'),
    dockerRequest(socket, '/containers/json?all=1'),
  ])
  const containers = list.map((c) => ({
    id: c.Id,
    name: c.Names?.[0]?.replace(/^\//, '') || c.Id.slice(0, 12),
    project: c.Labels?.['com.docker.compose.project'] || '',
    service: c.Labels?.['com.docker.compose.service'] || '',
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
  for (const c of containers) c.protected = isProtected(c, prefixes)
  const running = containers.filter((c) => c.state === 'running').length
  const unhealthy = containers.filter(containerProblem).length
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

function decodeLogs(buffer) {
  // Non-TTY logs use 8-byte headers. Decode UTF-8 after joining all frame payloads.
  if (buffer.length < 8 || buffer.readUIntBE(1, 3) !== 0 || buffer[0] > 2) return buffer.toString('utf8')
  let written = 0
  for (let offset = 0; offset < buffer.length;) {
    if (offset + 8 > buffer.length || buffer[offset] > 2 || buffer.readUIntBE(offset + 1, 3) !== 0)
      throw new Fault('Docker 日志帧无效', 502)
    const size = buffer.readUInt32BE(offset + 4)
    offset += 8
    if (offset + size > buffer.length) throw new Fault('Docker 日志不完整', 502)
    buffer.copy(buffer, written, offset, offset + size)
    written += size
    offset += size
  }
  return buffer.toString('utf8', 0, written)
}

function normalizeContainerPath(raw = '/') {
  const input = String(raw || '/').trim()
  if (input.includes('\0')) throw new Fault('路径包含非法字符', 400)
  const prefixed = input.startsWith('/') ? input : '/' + input
  const norm = path.posix.normalize(prefixed)
  return norm.length > 1 && norm.endsWith('/') ? norm.slice(0, -1) : norm
}

function parseLsOutput(output) {
  const entries = []
  for (const line of String(output || '').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('total ')) continue
    const m = /^([bcdlps-][rwxsStT-]{9}[.+@]?)\s+\d+\s+\S+\s+\S+\s+(\d+)\s+([A-Za-z]+\s+\d+\s+[\d:]+|\d{4}-\d{2}-\d{2}\s+[\d:]+)\s+(.+)$/.exec(
      trimmed,
    )
    if (!m) continue
    const [, perms, sizeStr, mtime, rawName] = m
    if (rawName === '.' || rawName === '..') continue
    const type = perms[0] === 'd' ? 'dir' : perms[0] === 'l' ? 'link' : 'file'
    let name = rawName
    let target = ''
    if (type === 'link') {
      const arrow = rawName.indexOf(' -> ')
      if (arrow !== -1) {
        name = rawName.slice(0, arrow)
        target = rawName.slice(arrow + 4)
      }
    }
    if (name === '.' || name === '..') continue
    entries.push({ name, type, size: Number(sizeStr) || 0, perms, mtime, target })
  }
  const order = { dir: 0, link: 1, file: 2 }
  return entries.sort((a, b) => order[a.type] - order[b.type] || a.name.localeCompare(b.name))
}

export async function dockerDetail(socket, id, kind, opts = {}) {
  if (!/^[0-9a-f]{64}$/.test(id)) throw new Fault('无效的容器 ID')
  const tail = typeof opts === 'string' ? opts : String(opts?.tail || '200')
  const basePath = '/containers/' + id
  if (kind === 'logs') {
    if (!/^\d{1,4}$/.test(tail) || +tail < 1 || +tail > 1000) throw new Fault('日志行数须为 1–1000')
    const logs = await dockerRequest(
      socket,
      basePath + '/logs?stdout=1&stderr=1&tail=' + Number(tail),
      'GET',
      true,
    )
    return { logs: decodeLogs(logs) }
  }
  if (kind === 'inspect') {
    const { RestartCount, State, Mounts, Config } = await dockerRequest(socket, basePath + '/json')
    const health = State?.Health
    const last = health?.Log?.at(-1)
    return {
      restartCount: RestartCount ?? 0,
      startedAt: State?.StartedAt || null,
      workingDir: Config?.WorkingDir || '/',
      health: health
        ? { status: health.Status, exitCode: last?.ExitCode, output: last?.Output?.slice(-4096) || '' }
        : null,
      mounts: (Mounts || []).map((m) => ({ type: m.Type, destination: m.Destination, rw: !!m.RW })),
    }
  }
  if (kind === 'files') {
    const dirPath = normalizeContainerPath(typeof opts === 'object' ? opts.path : '/')
    const created = await dockerRequest(socket, basePath + '/exec', 'POST', false, {
      AttachStdout: true,
      AttachStderr: true,
      Tty: false,
      Cmd: ['ls', '-la', dirPath],
    })
    if (!created?.Id) throw new Fault('无法创建容器目录读取任务', 502)
    const raw = await dockerRequest(socket, '/exec/' + created.Id + '/start', 'POST', true, {
      Detach: false,
      Tty: false,
    })
    const status = await dockerRequest(socket, '/exec/' + created.Id + '/json')
    const text = decodeLogs(raw)
    if (status?.ExitCode && status.ExitCode !== 0) {
      throw new Fault(text.trim() || '无法读取容器目录（请确认容器正在运行且路径存在）', 400)
    }
    return { path: dirPath, entries: parseLsOutput(text) }
  }
  if (kind === 'file') {
    let filePath = normalizeContainerPath(typeof opts === 'object' ? opts.path : '')
    if (!filePath || filePath === '/') throw new Fault('请指定具体文件路径', 400)
    let tar = null
    let stat = null
    for (let hop = 0; hop < 4; hop++) {
      const encoded = encodeURIComponent(filePath)
      const head = await dockerRequest(socket, basePath + '/archive?path=' + encoded, 'HEAD', true, null, true)
      const statRaw = head?.headers?.['x-docker-container-path-stat']
      stat = null
      if (statRaw) {
        try {
          stat = JSON.parse(Buffer.from(statRaw, 'base64').toString('utf8'))
        } catch {}
      }
      if (stat && (stat.mode >>> 31) === 1) throw new Fault('目标是目录，请选择具体文件', 400)
      if (stat && stat.size > 512 * 1024) throw new Fault('文件超过 512 KB，暂不支持在线预览', 413)
      tar = await dockerRequest(socket, basePath + '/archive?path=' + encoded, 'GET', true)
      if (!Buffer.isBuffer(tar) || tar.length < 512) throw new Fault('读取容器文件失败', 502)
      const typeflag = String.fromCharCode(tar[156])
      if (typeflag === '5') throw new Fault('目标是目录，请选择具体文件', 400)
      if (typeflag === '2') {
        const linkTarget = tar.subarray(157, 257).toString('utf8').replace(/\0.*$/, '').trim()
        if (!linkTarget) throw new Fault('无效的符号链接', 400)
        filePath = linkTarget.startsWith('/')
          ? normalizeContainerPath(linkTarget)
          : normalizeContainerPath(path.posix.join(path.posix.dirname(filePath), linkTarget))
        continue
      }
      break
    }
    if (!tar || tar.length < 512) throw new Fault('读取容器文件失败', 502)
    const oct = tar.subarray(124, 136).toString('ascii').replace(/\0.*$/, '').trim()
    const size = parseInt(oct || '0', 8) || 0
    const payload = tar.subarray(512, Math.min(tar.length, 512 + size))
    const isBinary = payload.subarray(0, 4096).includes(0)
    const name = stat?.name || path.posix.basename(filePath)
    if (isBinary) return { path: filePath, name, size, binary: true, truncated: false, content: '' }
    const limit = 256 * 1024
    const truncated = payload.length > limit
    return {
      path: filePath,
      name,
      size,
      binary: false,
      truncated,
      content: payload.subarray(0, limit).toString('utf8'),
    }
  }
  if (kind !== 'stats') throw new Fault('未知容器查询')
  const {
    cpu_stats: cpu,
    precpu_stats: prev,
    memory_stats: mem,
  } = await dockerRequest(socket, basePath + '/stats?stream=false')
  const diff = cpu?.cpu_usage?.total_usage - prev?.cpu_usage?.total_usage
  const system = cpu?.system_cpu_usage - prev?.system_cpu_usage
  const cores = cpu?.online_cpus || cpu?.cpu_usage?.percpu_usage?.length || 1
  const cache = mem?.stats?.total_inactive_file ?? mem?.stats?.inactive_file ?? mem?.stats?.cache ?? 0
  const used = mem?.usage == null ? null : mem.usage - (cache <= mem.usage ? cache : 0)
  return {
    cpuPercent: diff >= 0 && system > 0 ? round((diff / system) * cores * 100) : null,
    memory: {
      used,
      limit: mem?.limit ?? null,
      percent: used != null && mem.limit ? clamp((used / mem.limit) * 100) : null,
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

export async function hostServices(names = []) {
  const list = names.filter((n) => /^[a-zA-Z0-9_.@-]+$/.test(n))
  if (!list.length) return []
  try {
    const { stdout } = await execFileAsync(
      'systemctl',
      [
        'show',
        ...list,
        '--property=Id,ActiveState,SubState,Description,ExecMainStartTimestamp',
        '--no-pager',
      ],
      { timeout: 4000 },
    )
    const blocks = stdout.trim().split(/\r?\n\r?\n/)
    return list.map((name, idx) => {
      const map = {}
      for (const line of (blocks[idx] || '').split(/\r?\n/)) {
        const eq = line.indexOf('=')
        if (eq > 0) map[line.slice(0, eq)] = line.slice(eq + 1)
      }
      return {
        name: map.Id || name,
        active: map.ActiveState || 'unknown',
        sub: map.SubState || 'unknown',
        description: map.Description || '',
        startedAt: map.ExecMainStartTimestamp || '',
      }
    })
  } catch {
    return list.map((name) => ({
      name,
      active: 'unknown',
      sub: 'unavailable',
      description: '',
      startedAt: '',
    }))
  }
}

export async function restartHostService(name) {
  if (!/^[a-zA-Z0-9_.@-]+$/.test(name)) throw new Fault('无效的服务名称', 400)
  try {
    if (typeof process.getuid === 'function' && process.getuid() === 0) {
      await execFileAsync('systemctl', ['restart', name], { timeout: 15000 })
    } else {
      await execFileAsync('sudo', ['-n', 'systemctl', 'restart', name], { timeout: 15000 })
    }
  } catch (e) {
    throw new Fault('重启服务失败：' + (e.stderr?.trim() || e.message || '权限不足'), 502)
  }
}

function calcContainerStats(raw) {
  if (!raw || typeof raw !== 'object') return null
  const cpu = raw.cpu_stats
  const prev = raw.precpu_stats
  const mem = raw.memory_stats
  const diff = cpu?.cpu_usage?.total_usage - prev?.cpu_usage?.total_usage
  const system = cpu?.system_cpu_usage - prev?.system_cpu_usage
  const cores = cpu?.online_cpus || cpu?.cpu_usage?.percpu_usage?.length || 1
  const cache = mem?.stats?.total_inactive_file ?? mem?.stats?.inactive_file ?? mem?.stats?.cache ?? 0
  const used = mem?.usage == null ? null : mem.usage - (cache <= mem.usage ? cache : 0)
  return {
    cpuPercent: diff >= 0 && system > 0 ? round((diff / system) * cores * 100) : null,
    memUsed: used,
    memLimit: mem?.limit ?? null,
    memPercent: used != null && mem?.limit ? clamp((used / mem.limit) * 100) : null,
  }
}

export async function dockerAllStats(socket, ids = []) {
  const valid = ids.filter((id) => /^[0-9a-f]{64}$/.test(id)).slice(0, 40)
  const out = {}
  const concurrency = 6
  for (let i = 0; i < valid.length; i += concurrency) {
    const chunk = valid.slice(i, i + concurrency)
    await Promise.all(
      chunk.map(async (id) => {
        try {
          const raw = await Promise.race([
            dockerRequest(socket, `/containers/${id}/stats?stream=false`),
            new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500)),
          ])
          const parsed = calcContainerStats(raw)
          if (parsed) out[id] = parsed
        } catch {}
      }),
    )
  }
  return out
}

export async function dockerExecCommand(socket, id, cmd, workdir = '/') {
  if (!/^[0-9a-f]{64}$/.test(id)) throw new Fault('无效的容器 ID', 400)
  const command = String(cmd || '').trim()
  if (!command) throw new Fault('请输入要执行的命令', 400)
  if (command.length > 4000) throw new Fault('命令过长', 400)
  let dir = normalizeContainerPath(workdir || '/')
  const marker = '__HANAMI_PWD__:'
  const wrapped = `${command}\n__hc=$?\nprintf '\\n${marker}%s\\n' "$(pwd)"\nexit $__hc`
  const created = await dockerRequest(socket, `/containers/${id}/exec`, 'POST', false, {
    AttachStdout: true,
    AttachStderr: true,
    Tty: false,
    WorkingDir: dir,
    Env: ['TERM=xterm-256color'],
    Cmd: ['/bin/sh', '-c', wrapped],
  })
  if (!created?.Id) throw new Fault('无法在容器中创建执行会话', 502)
  const raw = await dockerRequest(socket, `/exec/${created.Id}/start`, 'POST', true, {
    Detach: false,
    Tty: false,
  })
  const status = await dockerRequest(socket, `/exec/${created.Id}/json`)
  let text = decodeLogs(raw)
  const idx = text.lastIndexOf(marker)
  if (idx !== -1) {
    const pwdLine = text.slice(idx + marker.length).trim().split(/\r?\n/)[0]
    if (pwdLine && pwdLine.startsWith('/')) {
      try {
        dir = normalizeContainerPath(pwdLine)
      } catch {}
    }
    text = text.slice(0, idx).replace(/\r?\n$/, '')
  }
  const maxBytes = 128 * 1024
  let truncated = false
  if (Buffer.byteLength(text, 'utf8') > maxBytes) {
    text = text.slice(0, maxBytes)
    truncated = true
  }
  return {
    stdout: text,
    exitCode: typeof status?.ExitCode === 'number' ? status.ExitCode : 0,
    workdir: dir,
    truncated,
  }
}

export async function dockerImagesSummary(socket) {
  const list = await dockerRequest(socket, '/images/json?all=0')
  let totalSize = 0
  let danglingCount = 0
  let danglingSize = 0
  for (const img of Array.isArray(list) ? list : []) {
    const size = Number(img.Size) || 0
    totalSize += size
    const tags = Array.isArray(img.RepoTags) ? img.RepoTags : []
    if (!tags.length || (tags.length === 1 && tags[0] === '<none>:<none>')) {
      danglingCount += 1
      danglingSize += size
    }
  }
  return {
    totalCount: Array.isArray(list) ? list.length : 0,
    totalSize,
    danglingCount,
    danglingSize,
  }
}

export async function dockerPruneImages(socket) {
  const filters = encodeURIComponent(JSON.stringify({ dangling: ['true'] }))
  const res = await dockerRequest(socket, `/images/prune?filters=${filters}`, 'POST')
  return {
    deletedCount: Array.isArray(res?.ImagesDeleted) ? res.ImagesDeleted.length : 0,
    reclaimed: Number(res?.SpaceReclaimed) || 0,
  }
}

function probeSingleEndpoint(target) {
  const host = String(target.host || '').trim()
  const port = Number(target.port) || 443
  const useTls = Boolean(target.tls)
  const start = performance.now()
  return new Promise((resolve) => {
    let done = false
    const finish = (patch) => {
      if (done) return
      done = true
      resolve({
        id: target.id || `${host}:${port}`,
        name: target.name || `${host}:${port}`,
        host,
        port,
        tls: useTls,
        checkedAt: Date.now(),
        latencyMs: Math.round(performance.now() - start),
        ...patch,
      })
    }
    if (!host || port < 1 || port > 65535) {
      return finish({ ok: false, error: '无效主机或端口' })
    }
    const timer = setTimeout(() => {
      try {
        sock.destroy()
      } catch {}
      finish({ ok: false, error: '连接超时' })
    }, 5000)
    const sock = useTls
      ? tls.connect({
          host,
          port,
          servername: net.isIP(host) ? undefined : host,
          rejectUnauthorized: false,
          timeout: 5000,
        })
      : net.connect({ host, port, timeout: 5000 })
    sock.once(useTls ? 'secureConnect' : 'connect', () => {
      clearTimeout(timer)
      if (!useTls) {
        sock.end()
        return finish({ ok: true })
      }
      const cert = sock.getPeerCertificate()
      const authorized = Boolean(sock.authorized)
      const authError = sock.authorizationError ? String(sock.authorizationError) : ''
      sock.end()
      if (!cert || !cert.valid_to) {
        return finish({ ok: true, authorized, error: '未返回有效证书' })
      }
      const validToMs = Date.parse(cert.valid_to)
      const daysLeft = Number.isFinite(validToMs) ? Math.floor((validToMs - Date.now()) / 86400000) : null
      finish({
        ok: daysLeft == null ? true : daysLeft > 0,
        authorized,
        authError,
        subject: cert.subject?.CN || '',
        issuer: cert.issuer?.O || cert.issuer?.CN || '',
        validTo: Number.isFinite(validToMs) ? validToMs : null,
        daysLeft,
      })
    })
    sock.once('error', (err) => {
      clearTimeout(timer)
      finish({ ok: false, error: err?.message || '连接失败' })
    })
  })
}

export async function probeEndpoints(targets = []) {
  const valid = (Array.isArray(targets) ? targets : []).slice(0, 30)
  return Promise.all(valid.map(probeSingleEndpoint))
}

const RUNBOOKS = [
  { id: 'disk-top', name: '磁盘与大目录排行', desc: '查看根分区用量与占用前 12 的目录', write: false, cmd: 'df -h / && echo "---" && du -xh --max-depth=1 / 2>/dev/null | sort -hr | head -n 12' },
  { id: 'memory-top', name: '内存占用 Top 15', desc: '查看当前物理内存占用最高的进程', write: false, cmd: 'ps -eo pid,ppid,comm,%mem,%cpu --sort=-%mem | head -n 16' },
  { id: 'ports', name: '监听端口状态', desc: '查看本机 TCP 监听端口与进程', write: false, cmd: 'ss -tlnp 2>/dev/null || netstat -tlnp 2>/dev/null' },
  { id: 'nginx-test', name: 'Nginx 配置校验', desc: '检查 Nginx 配置语法是否正确', write: false, cmd: 'nginx -t 2>&1 || sudo -n nginx -t 2>&1' },
  { id: 'journal-size', name: '系统日志体积', desc: '查看 systemd journal 日志磁盘占用', write: false, cmd: 'journalctl --disk-usage 2>&1' },
  { id: 'journal-vacuum', name: '清理 7 天前系统日志', desc: '释放过期 systemd journal 磁盘空间', write: true, cmd: 'sudo -n journalctl --vacuum-time=7d 2>&1' },
  { id: 'nginx-reload', name: '重载 Nginx 配置', desc: '校验配置并平滑重载 Nginx', write: true, cmd: 'sudo -n nginx -t 2>&1 && sudo -n systemctl reload nginx 2>&1 && echo "Nginx reloaded"' },
]

export function listRunbooks() {
  return RUNBOOKS.map(({ id, name, desc, write }) => ({ id, name, desc, write }))
}

export async function runRunbook(id, allowControl = false) {
  const rb = RUNBOOKS.find((x) => x.id === id)
  if (!rb) throw new Fault('运维指令不存在', 404)
  if (rb.write && !allowControl) throw new Fault('当前为只读模式，无法执行修改类运维指令', 403)
  const start = performance.now()
  try {
    const { stdout, stderr } = await execFileAsync('sh', ['-c', rb.cmd], {
      timeout: 15000,
      maxBuffer: 512 * 1024,
    })
    return {
      id: rb.id,
      name: rb.name,
      exitCode: 0,
      elapsedMs: Math.round(performance.now() - start),
      output: [stdout, stderr].filter(Boolean).join('\n').trim(),
    }
  } catch (e) {
    return {
      id: rb.id,
      name: rb.name,
      exitCode: typeof e.code === 'number' ? e.code : 1,
      elapsedMs: Math.round(performance.now() - start),
      output: [e.stdout, e.stderr, e.message].filter(Boolean).join('\n').trim(),
    }
  }
}

function readTail(filePath, maxBytes) {
  if (!fs.existsSync(filePath)) return ''
  const stat = fs.statSync(filePath)
  const len = Math.min(stat.size, maxBytes)
  const buf = Buffer.alloc(len)
  const fd = fs.openSync(filePath, 'r')
  try {
    fs.readSync(fd, buf, 0, len, stat.size - len)
  } finally {
    fs.closeSync(fd)
  }
  const text = buf.toString('utf8')
  if (stat.size > maxBytes) {
    const nl = text.indexOf('\n')
    return nl >= 0 ? text.slice(nl + 1) : text
  }
  return text
}

export function nginxLogSnapshot() {
  const accessPath = '/var/log/nginx/access.log'
  const errorPath = '/var/log/nginx/error.log'
  let unreadable = ''
  let accessLines = []
  let errorLines = []
  try {
    accessLines = readTail(accessPath, 256 * 1024).split(/\r?\n/).filter(Boolean).slice(-2000)
  } catch (e) {
    unreadable = e?.message || '无法读取 Nginx 访问日志'
  }
  try {
    errorLines = readTail(errorPath, 64 * 1024).split(/\r?\n/).filter(Boolean).slice(-20).reverse()
  } catch {}
  let status2xx = 0
  let status3xx = 0
  let status4xx = 0
  let status5xx = 0
  const ipCounts = new Map()
  const errPaths = new Map()
  const re = /^(\S+) \S+ \S+ \[[^\]]+\] "([A-Z]+) ([^"\s]+)[^"]*" (\d{3}) (\d+|-)/
  for (const line of accessLines) {
    const m = re.exec(line)
    if (!m) continue
    const [, ip, method, reqPath, codeStr] = m
    const code = Number(codeStr)
    ipCounts.set(ip, (ipCounts.get(ip) || 0) + 1)
    if (code >= 200 && code < 300) status2xx++
    else if (code >= 300 && code < 400) status3xx++
    else if (code >= 400 && code < 500) status4xx++
    else if (code >= 500) status5xx++
    if (code >= 400) {
      const k = `${code}\0${method}\0${reqPath}`
      errPaths.set(k, (errPaths.get(k) || 0) + 1)
    }
  }
  const topIps = [...ipCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([ip, count]) => ({ ip, count }))
  const topErrors = [...errPaths.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([k, count]) => {
      const [status, method, reqPath] = k.split('\0')
      return { status: Number(status), method, path: reqPath, count }
    })
  return {
    available: !unreadable,
    error: unreadable,
    total: accessLines.length,
    status2xx,
    status3xx,
    status4xx,
    status5xx,
    topIps,
    topErrors,
    errorLines,
  }
}
