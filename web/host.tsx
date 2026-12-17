import { uiText, fieldLabel, displayName } from './i18n'
import { useState } from 'react'
import { Server, Cpu, HardDrive, MemoryStick, Globe, RotateCw, ShieldCheck, Plus, Trash2, Play, Terminal as TerminalIcon, Activity } from 'lucide-react'
import {
  useApp,
  Header,
  Empty,
  Badge,
  SaveError,
  SourceIcon,
  bytes,
  format,
  duration,
  time,
  builtIn,
  statusOf,
  useData,
  request,
  type Detail,
  type Source,
} from './lib'

import { Docker } from './docker'
import type { Container } from './lib'
import { RichSortableTable, RuiProgress, type SortableColumn } from './rui'
export function Facts({ rows }: { rows: Record<string, string | number | undefined> }) {
  return (
    <dl className="facts">
      {Object.entries(rows).map(([k, v]) => (
        <div key={k}>
          <dt>{uiText(fieldLabel(k))}</dt>
          <dd>{v ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
type ProcRow = { pid: number; rss: number; threads: number }
function Processes({ list, pid }: { list: ProcRow[]; pid: number }) {
  const columns: SortableColumn<ProcRow>[] = [
    {
      key: 'pid',
      title: uiText('进程 ID'),
      sortable: true,
      sortValue: (r) => r.pid,
      render: (r) => <span className="mono-cell">{r.pid}</span>,
    },
    {
      key: 'role',
      title: uiText('运行时'),
      sortable: true,
      sortValue: (r) => (pid === r.pid ? uiText('花见服务') : 'Node.js'),
      render: (r) => (pid === r.pid ? uiText('花见服务') : 'Node.js'),
    },
    {
      key: 'threads',
      title: uiText('线程'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.threads,
      render: (r) => <span className="mono-cell">{r.threads}</span>,
    },
    {
      key: 'rss',
      title: uiText('常驻内存'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.rss,
      render: (r) => <span className="mono-cell">{bytes(r.rss)}</span>,
    },
  ]
  return (
    <section className="panel">
      <Header title={uiText('Node.js 进程')}>
        <small>{uiText('同一用户下按内存排序，最多 100 项')}</small>
      </Header>
      {list.length ? (
        <RichSortableTable columns={columns} rows={list} rowKey={(r) => r.pid} striped />
      ) : (
        <Empty>{uiText('暂无可读取的进程')}</Empty>
      )}
    </section>
  )
}
function Runtime({ source: s }: { source: Source }) {
  const { state, open, mobile } = useApp()
  const { value, error } = useData<Detail>('records/' + s.last, undefined, true)
  const p = value?.payload,
    data = p?.data || {},
    m = p?.metrics || {}
  const val = (key: string) => String(data[key] ?? '—')
  const isHost = s.id === 'host',
    docker = s.id === 'docker'
  const { point: r } = state
  const gauges = [
    {
      title: fieldLabel('CPU'),
      icon: Cpu,
      n: r.cpu,
      note: r.cores + uiText(' 核') + (r.limited ? uiText(' · 配额') : ''),
    },
    {
      title: uiText('内存'),
      icon: MemoryStick,
      n: r.memory.percent,
      note: bytes(r.memory.used) + ' / ' + bytes(r.memory.total),
    },
    {
      title: uiText('磁盘'),
      icon: HardDrive,
      n: r.disk.percent,
      note: bytes(r.disk.used) + ' / ' + bytes(r.disk.total),
    },
  ]
  return (
    <>
      {isHost && (
        <div className="stats host-stats">
          {gauges.map(({ title, icon: Icon, n, note }) => (
            <div key={title} className="panel gauge">
              <span>
                <Icon size={17} />
                {title}
              </span>
              <strong>{format(n)}%</strong>
              <RuiProgress
                percent={n}
                showText={false}
                status={n >= 85 ? 'danger' : n >= 70 ? 'warning' : 'default'}
              />
              <small>{note}</small>
            </div>
          ))}
          <div className="panel gauge">
            <span>
              <Globe size={17} />
              {uiText('网络速率')}
            </span>
            <p>↓ {bytes(r.network.receive)}/s</p>
            <p>↑ {bytes(r.network.send)}/s</p>
          </div>
        </div>
      )}
      <section className="panel">
        <div className="section-title">
          <h2>
            <Server size={18} />
            {displayName(s)}
          </h2>
          <Badge status={statusOf(s, state.now)} />
        </div>
        <SaveError msg={error || (!p && value ? value.message : '')} />
        {!value && !error && <Empty>{uiText('正在读取最近一次快照…')}</Empty>}
        {p && (
          <Facts
            rows={
              isHost
                ? mobile
                  ? {
                      主机名: val('hostname'),
                      运行时间: duration(m.uptime),
                      系统负载: (data.load as number[]).join(' / '),
                      内存:
                        bytes(r.memory.used) +
                        ' / ' +
                        bytes(r.memory.total) +
                        ' (' +
                        format(r.memory.percent) +
                        '%)',
                      磁盘:
                        bytes(r.disk.used) +
                        ' / ' +
                        bytes(r.disk.total) +
                        ' (' +
                        format(r.disk.percent) +
                        '%)',
                      Swap: r.swap
                        ? bytes(r.swap.used) + ' / ' + bytes(r.swap.total) + ' (' + format(r.swap.percent) + '%)'
                        : uiText('未启用'),
                    }
                  : {
                      主机名: val('hostname'),
                      系统版本: val('distribution'),
                      内核版本: val('release'),
                      架构: val('arch'),
                      处理器: val('cpuModel'),
                      运行时间: duration(m.uptime),
                      '系统负载 (1 / 5 / 15 分钟)': (data.load as number[]).join(' / '),
                      内存口径:
                        (r.memory.limited ? uiText('cgroup 工作集') : uiText('系统已用内存')) +
                        ' · ' +
                        bytes(r.memory.used) +
                        ' / ' +
                        bytes(r.memory.total) +
                        ' · ' +
                        format(r.memory.percent) +
                        '%',
                      磁盘口径:
                        uiText('项目所在文件系统') +
                        ' · ' +
                        bytes(r.disk.used) +
                        ' / ' +
                        bytes(r.disk.total) +
                        ' · ' +
                        format(r.disk.percent) +
                        '%',
                      'Swap 使用量': r.swap
                        ? bytes(r.swap.used) +
                          ' / ' +
                          bytes(r.swap.total) +
                          ' · ' +
                          format(r.swap.percent) +
                          '%'
                        : uiText('未启用或不可用'),
                      磁盘读取: r.diskIO.read == null ? '—' : bytes(r.diskIO.read) + '/s',
                      磁盘写入: r.diskIO.write == null ? '—' : bytes(r.diskIO.write) + '/s',
                    }
                : docker
                  ? mobile
                    ? {
                        'Docker Engine': val('version'),
                        容器数量: m.total,
                        运行中: m.running,
                        异常容器: m.unhealthy,
                      }
                    : {
                        'Docker Engine': val('version'),
                        'API 版本': val('api'),
                        平台: val('os') + ' / ' + val('arch'),
                        容器数量: m.total,
                        运行中: m.running,
                        异常容器: m.unhealthy,
                      }
                  : mobile
                    ? {
                        'Node.js': val('version'),
                        进程运行时间: duration(m.uptime),
                        '常驻内存 RSS': bytes(m.rss),
                        'V8 堆': bytes(m.heapUsed) + ' / ' + bytes(m.heapTotal),
                      }
                    : {
                        'Node.js': val('version'),
                        '进程 ID': val('pid'),
                        进程运行时间: duration(m.uptime),
                        '常驻内存 RSS': bytes(m.rss),
                        'V8 堆已用 / 总量': bytes(m.heapUsed) + ' / ' + bytes(m.heapTotal),
                        外部内存: bytes(m.external),
                        V8: val('v8'),
                        OpenSSL: val('openssl'),
                        libuv: val('uv'),
                        SQLite: val('sqlite'),
                        架构: val('arch'),
                        运行环境: val('env'),
                      }
            }
          />
        )}
        <div className="panel-foot">
          {uiText('最近快照 ·')} {time(s.time)}
          {s.id === 'node' ? uiText(' · 当前花见服务进程') : ''}
          <button className="link" onClick={() => open({ kind: 'source', id: s.id })}>
            {uiText('查看详情')}
          </button>
        </div>
      </section>
      {p && docker && <Docker list={data.containers as Container[]} />}
      {p && s.id === 'host' && (
        <>
          <HostServices />
          <HostEndpoints />
          <HostRunbooks />
          <HostNginxSnapshot />
        </>
      )}
      {p && s.id === 'node' && Array.isArray(data.processes) && (
        <Processes list={data.processes} pid={Number(data.pid)} />
      )}
    </>
  )
}
type HostServiceItem = {
  name: string
  active: string
  sub: string
  description: string
  startedAt: string
}
function HostServices() {
  const { open, notify } = useApp()
  const [tick, setTick] = useState(0)
  const { value } = useData<{ services: HostServiceItem[]; canControl: boolean }>(
    'host/services',
    tick,
    true,
  )
  const list = value?.services || []
  if (!list.length) return null
  return (
    <section className="panel">
      <Header title={uiText('宿主机服务')} />
      <div className="host-services">
        {list.map((svc) => {
          const ok = svc.active === 'active'
          return (
            <div className="host-service-row" key={svc.name}>
              <div className="host-service-row__info">
                <strong>{svc.name}</strong>
                {svc.description && <small>{svc.description}</small>}
              </div>
              <div className="host-service-row__actions">
                <span className={'badge ' + (ok ? 'ok' : 'error')}>
                  <i />
                  {svc.active} · {svc.sub}
                </span>
                {value?.canControl && (
                  <button
                    type="button"
                    className="icon"
                    title={uiText('重启服务 ') + svc.name}
                    aria-label={uiText('重启服务 ') + svc.name}
                    onClick={() =>
                      open({
                        kind: 'confirm',
                        title: uiText('确认重启服务？'),
                        description: uiText(`确定重启宿主机 systemd 服务「${svc.name}」吗？`),
                        action: async () => {
                          await request(`host/services/${encodeURIComponent(svc.name)}/restart`, 'POST')
                          notify(uiText('已重启服务：') + svc.name)
                          setTick((n) => n + 1)
                        },
                      })
                    }
                  >
                    <RotateCw size={15} />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
type EndpointTarget = { id: string; name: string; host: string; port: number; tls: boolean }
type EndpointResult = EndpointTarget & {
  ok: boolean
  latencyMs: number
  error?: string
  daysLeft?: number | null
  issuer?: string
  validTo?: number | null
  authorized?: boolean
}
function HostEndpoints() {
  const { notify } = useApp()
  const [tick, setTick] = useState(0)
  const [force, setForce] = useState(false)
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [host, setHost] = useState('')
  const [port, setPort] = useState('443')
  const [tls, setTls] = useState(true)
  const [busy, setBusy] = useState(false)
  const { value } = useData<{ targets: EndpointTarget[]; results: EndpointResult[] }>(
    force ? 'host/endpoints?force=1' : 'host/endpoints',
    tick,
    true,
  )
  const results = value?.results || []
  const targets = value?.targets || []
  async function saveTargets(next: EndpointTarget[]) {
    setBusy(true)
    try {
      await request('host/endpoints', 'PUT', { targets: next })
      setForce(false)
      setTick((n) => n + 1)
      notify(uiText('巡检目标已更新'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="panel">
      <Header title={uiText('SSL 证书与端口巡检')}>
        <button
          type="button"
          className="icon"
          title={uiText('立即巡检')}
          aria-label={uiText('立即巡检')}
          onClick={() => {
            setForce(true)
            setTick((n) => n + 1)
          }}
        >
          <RotateCw size={15} />
        </button>
        <button
          type="button"
          className="icon"
          title={uiText('添加巡检目标')}
          aria-label={uiText('添加巡检目标')}
          onClick={() => setAdding((v) => !v)}
        >
          <Plus size={16} />
        </button>
      </Header>
      {adding && (
        <form
          className="row wrap"
          style={{ marginBottom: 12, gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault()
            if (!host.trim()) return
            const next: EndpointTarget[] = [
              ...targets,
              {
                id: 'ep-' + Date.now(),
                name: name.trim() || host.trim(),
                host: host.trim(),
                port: Number(port) || 443,
                tls,
              },
            ]
            saveTargets(next).then(() => {
              setName('')
              setHost('')
              setPort('443')
              setAdding(false)
            })
          }}
        >
          <input
            type="text"
            placeholder={uiText('名称（可选）')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ width: 120 }}
          />
          <input
            type="text"
            required
            placeholder={uiText('域名或 IP，如 richuff.top')}
            value={host}
            onChange={(e) => setHost(e.target.value)}
            style={{ flex: 1, minWidth: 150 }}
          />
          <input
            type="number"
            min={1}
            max={65535}
            value={port}
            onChange={(e) => setPort(e.target.value)}
            style={{ width: 84 }}
          />
          <label className="row" style={{ gap: 4, fontSize: 13 }}>
            <input type="checkbox" checked={tls} onChange={(e) => setTls(e.target.checked)} />
            TLS/SSL
          </label>
          <button className="btn primary compact" type="submit" disabled={busy}>
            {uiText('保存')}
          </button>
        </form>
      )}
      {!results.length ? (
        <Empty>{uiText('正在巡检或暂无目标…')}</Empty>
      ) : (
        <div className="host-services">
          {results.map((r) => {
            const warnSsl = r.tls && typeof r.daysLeft === 'number' && r.daysLeft <= 14
            const badgeClass = !r.ok ? 'error' : warnSsl ? 'warn' : 'ok'
            return (
              <div className="host-service-row" key={r.id}>
                <div className="host-service-row__info">
                  <strong className="row" style={{ gap: 6 }}>
                    <ShieldCheck size={14} />
                    {r.name}
                  </strong>
                  <small>
                    {r.host}:{r.port} · {r.tls ? 'TLS' : 'TCP'} · {r.latencyMs}ms
                    {r.issuer ? ` · ${r.issuer}` : ''}
                  </small>
                </div>
                <div className="host-service-row__actions">
                  <span className={'badge ' + badgeClass}>
                    <i />
                    {!r.ok
                      ? r.error || uiText('异常')
                      : r.tls && typeof r.daysLeft === 'number'
                        ? uiText(`证书剩余 ${r.daysLeft} 天`)
                        : uiText('端口正常')}
                  </span>
                  <button
                    type="button"
                    className="icon danger"
                    title={uiText('移除')}
                    aria-label={uiText('移除')}
                    disabled={busy}
                    onClick={() => saveTargets(targets.filter((t) => t.id !== r.id))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
type RunbookItem = { id: string; name: string; desc: string; write: boolean }
function HostRunbooks() {
  const { open, notify } = useApp()
  const { value } = useData<{ runbooks: RunbookItem[]; canControl: boolean }>('host/runbooks', 0, true)
  const [busyId, setBusyId] = useState('')
  const [result, setResult] = useState<{ id: string; name: string; exitCode: number; elapsedMs: number; output: string } | null>(null)
  const list = value?.runbooks || []
  if (!list.length) return null
  async function exec(rb: RunbookItem) {
    setBusyId(rb.id)
    try {
      const res = await request<NonNullable<typeof result>>(`host/runbooks/${rb.id}`, 'POST')
      setResult(res)
      notify(uiText('指令执行完成：') + rb.name)
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e), true)
    } finally {
      setBusyId('')
    }
  }
  return (
    <section className="panel">
      <Header title={uiText('快捷运维指令')}>
        <small>{uiText('白名单安全执行')}</small>
      </Header>
      <div className="row wrap" style={{ gap: 8 }}>
        {list.map((rb) => (
          <button
            key={rb.id}
            type="button"
            className="btn compact"
            disabled={!!busyId || (rb.write && !value?.canControl)}
            title={rb.desc + (rb.write && !value?.canControl ? uiText('（只读模式不可用）') : '')}
            onClick={() => {
              if (rb.write) {
                open({
                  kind: 'confirm',
                  title: rb.name,
                  description: rb.desc + uiText('，确认执行吗？'),
                  action: () => exec(rb),
                })
              } else {
                void exec(rb)
              }
            }}
          >
            {rb.write ? <TerminalIcon size={13} /> : <Play size={13} />}
            {busyId === rb.id ? uiText('执行中…') : rb.name}
          </button>
        ))}
      </div>
      {result && (
        <div className="docker-terminal" style={{ marginTop: 12 }}>
          <div className="terminal-cmd">
            <span>{result.name} · {result.elapsedMs}ms</span>
            <small className={result.exitCode === 0 ? 'ok' : 'err'}>exit {result.exitCode}</small>
          </div>
          <div className="terminal-out">
            <pre>{result.output || uiText('(无输出)')}</pre>
          </div>
        </div>
      )}
    </section>
  )
}
type NginxSnap = {
  available: boolean
  error?: string
  total: number
  status2xx: number
  status3xx: number
  status4xx: number
  status5xx: number
  topIps: { ip: string; count: number }[]
  topErrors: { status: number; method: string; path: string; count: number }[]
  errorLines: string[]
}
function HostNginxSnapshot() {
  const [tick, setTick] = useState(0)
  const { value } = useData<NginxSnap>('host/nginx-logs', tick, true)
  if (!value) return null
  return (
    <section className="panel">
      <Header title={uiText('Nginx 访问与异常快照')}>
        <button
          type="button"
          className="icon"
          title={uiText('刷新日志快照')}
          aria-label={uiText('刷新日志快照')}
          onClick={() => setTick((n) => n + 1)}
        >
          <RotateCw size={15} />
        </button>
      </Header>
      {!value.available ? (
        <Empty>{value.error || uiText('无法读取 Nginx 日志')}</Empty>
      ) : (
        <div className="stack" style={{ gap: 12 }}>
          <div className="row wrap" style={{ gap: 8 }}>
            <span className="badge ok"><i />2xx: {value.status2xx}</span>
            <span className="badge"><i />3xx: {value.status3xx}</span>
            <span className={'badge ' + (value.status4xx > 50 ? 'warn' : '')}><i />4xx: {value.status4xx}</span>
            <span className={'badge ' + (value.status5xx > 0 ? 'error' : 'ok')}><i />5xx: {value.status5xx}</span>
            <small className="muted">{uiText(`最近 ${value.total} 条访问记录`)}</small>
          </div>
          {value.topErrors.length > 0 && (
            <details open>
              <summary className="row" style={{ gap: 6, cursor: 'pointer' }}>
                <Activity size={14} />
                <strong>{uiText('高频 4xx / 5xx 路径')} ({value.topErrors.length})</strong>
              </summary>
              <div className="stack" style={{ marginTop: 8, gap: 4 }}>
                {value.topErrors.map((e, i) => (
                  <small key={i} className="mono-cell">
                    [{e.status}] {e.method} {e.path} · {e.count} 次
                  </small>
                ))}
              </div>
            </details>
          )}
          {value.topIps.length > 0 && (
            <details>
              <summary style={{ cursor: 'pointer' }}>
                <strong>{uiText('来源 IP Top')} ({value.topIps.length})</strong>
              </summary>
              <div className="row wrap" style={{ marginTop: 8, gap: 8 }}>
                {value.topIps.map((item) => (
                  <small key={item.ip} className="badge">
                    {item.ip} · {item.count}
                  </small>
                ))}
              </div>
            </details>
          )}
          {value.errorLines.length > 0 && (
            <details>
              <summary style={{ cursor: 'pointer' }}>
                <strong>{uiText('最近 Error 日志')} ({value.errorLines.length})</strong>
              </summary>
              <pre style={{ marginTop: 8, maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                {value.errorLines.join('\n')}
              </pre>
            </details>
          )}
        </div>
      )}
    </section>
  )
}
export function Host() {
  const { state, filter } = useApp()
  const list = state.sources.filter((s) => builtIn(s.kind))
  const [tab, setTab] = useState(filter || 'host')
  const source = list.find((s) => s.id === tab) || list[0]
  return (
    <>
      <div className="page-title">
        <h1>{uiText('本机监控')}</h1>
      </div>
      <div className="tabs mobile-trio">
        {list.map((s) => (
          <button className={s.id === source.id ? 'selected' : ''} key={s.id} onClick={() => setTab(s.id)}>
            <SourceIcon name={displayName(s)} id={s.id} kind={s.kind} />
            {s.kind === 'host' ? uiText('服务器') : s.kind === 'docker' ? 'Docker' : 'Node.js'}
          </button>
        ))}
      </div>
      {source.last ? (
        <Runtime source={source} key={source.id} />
      ) : (
        <section className="panel">
          <Empty>{source.enabled ? uiText('等待首次自动采集') : uiText('采集已暂停，暂无快照')}</Empty>
        </section>
      )}
    </>
  )
}
