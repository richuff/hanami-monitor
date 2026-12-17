import { uiText, fieldLabel, displayName } from './i18n'
import { useState } from 'react'
import { renderAnsiLine } from './log-highlight'
import {
  Server,
  Cpu,
  HardDrive,
  MemoryStick,
  Globe,
  RotateCw,
  ShieldCheck,
  Plus,
  Trash2,
  Play,
  Terminal as TerminalIcon,
  Activity,
  ChevronDown,
  Copy,
  X,
} from 'lucide-react'
import {
  useApp,
  Header,
  Empty,
  Badge,
  SaveError,
  SourceIcon,
  bytes,
  copyText,
  errorText,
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
import { RichSortableTable, RuiCheckbox, RuiProgress, type SortableColumn } from './rui'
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
    <section className="panel host-endpoints-panel">
      <Header title={uiText('SSL 证书与端口巡检')}>
        <div className="section-actions">
          <button
            type="button"
            className="icon"
            title={uiText('立即巡检')}
            aria-label={uiText('立即巡检')}
            disabled={busy}
            onClick={() => {
              setForce(true)
              setTick((n) => n + 1)
            }}
          >
            <RotateCw size={15} className={busy ? 'spin' : ''} />
          </button>
          <button
            type="button"
            className={'icon' + (adding ? ' is-active' : '')}
            title={adding ? uiText('收起表单') : uiText('添加巡检目标')}
            aria-label={adding ? uiText('收起表单') : uiText('添加巡检目标')}
            onClick={() => setAdding((v) => !v)}
          >
            {adding ? <X size={15} /> : <Plus size={16} />}
          </button>
        </div>
      </Header>
      {adding && (
        <form
          className="endpoint-form"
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
            className="endpoint-form__name"
            placeholder={uiText('名称（可选）')}
            aria-label={uiText('巡检名称')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="text"
            className="endpoint-form__host"
            required
            placeholder={uiText('域名或 IP，如 richuff.top')}
            aria-label={uiText('域名或 IP')}
            value={host}
            onChange={(e) => setHost(e.target.value)}
          />
          <input
            type="number"
            className="endpoint-form__port"
            min={1}
            max={65535}
            aria-label={uiText('端口')}
            placeholder="443"
            value={port}
            onChange={(e) => setPort(e.target.value)}
          />
          <div className="endpoint-form__tls">
            <RuiCheckbox checked={tls} onChange={setTls} label="TLS/SSL" />
          </div>
          <button className="btn primary compact endpoint-form__submit" type="submit" disabled={busy}>
            {busy ? uiText('保存中…') : uiText('保存')}
          </button>
        </form>
      )}
      {!results.length ? (
        <Empty>{uiText('正在巡检或暂无目标…')}</Empty>
      ) : (
        <div className="host-services">
          {results.map((r) => {
            const warnSsl = r.tls && typeof r.daysLeft === 'number' && r.daysLeft <= 14
            const badgeClass = !r.ok ? 'error' : warnSsl ? 'degraded' : 'ok'
            return (
              <div className="host-service-row is-endpoint" key={r.id}>
                <div className="host-service-row__info">
                  <strong className="host-row-title">
                    {r.tls ? <ShieldCheck size={14} /> : <Globe size={14} />}
                    <span>{r.name}</span>
                  </strong>
                  <small title={`${r.host}:${r.port} · ${r.tls ? 'TLS' : 'TCP'} · ${r.latencyMs}ms${r.issuer ? ` · ${r.issuer}` : ''}`}>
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
      notify(errorText(e), true)
    } finally {
      setBusyId('')
    }
  }
  return (
    <section className="panel host-runbooks-panel">
      <Header title={uiText('快捷运维指令')}>
        <small className="muted">{uiText('白名单安全执行')}</small>
      </Header>
      <div className="runbook-grid">
        {list.map((rb) => {
          const running = busyId === rb.id
          const disabled = !!busyId || (rb.write && !value?.canControl)
          return (
            <button
              key={rb.id}
              type="button"
              className={'runbook-btn' + (rb.write ? ' is-write' : '') + (running ? ' is-running' : '')}
              disabled={disabled}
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
              <span className="runbook-btn__head">
                <span className="runbook-btn__icon">
                  {running ? (
                    <RotateCw size={14} className="spin" />
                  ) : rb.write ? (
                    <TerminalIcon size={14} />
                  ) : (
                    <Play size={14} />
                  )}
                </span>
                <strong className="runbook-btn__name">{running ? uiText('执行中…') : rb.name}</strong>
                {rb.write && <span className="runbook-btn__tag">{uiText('运维')}</span>}
              </span>
              <small className="runbook-btn__desc">{rb.desc}</small>
            </button>
          )
        })}
      </div>
      {result && (
        <div className="runbook-result docker-terminal">
          <div className="runbook-result__head">
            <div className="runbook-result__title">
              <strong>{result.name}</strong>
              <small className="muted">{result.elapsedMs} ms</small>
            </div>
            <div className="runbook-result__actions">
              <span className={'badge ' + (result.exitCode === 0 ? 'ok' : 'error')}>
                <i />
                exit {result.exitCode}
              </span>
              {result.output && (
                <button
                  type="button"
                  className="icon"
                  title={uiText('复制输出')}
                  aria-label={uiText('复制输出')}
                  onClick={() =>
                    void copyText(result.output)
                      .then(() => notify(uiText('已复制指令输出')))
                      .catch((e) => notify(errorText(e), true))
                  }
                >
                  <Copy size={14} />
                </button>
              )}
              <button
                type="button"
                className="icon"
                title={uiText('关闭输出')}
                aria-label={uiText('关闭输出')}
                onClick={() => setResult(null)}
              >
                <X size={14} />
              </button>
            </div>
          </div>
          <div className="terminal-out">
            <pre>
              {result.output
                ? result.output.split('\n').map((line, i) => (
                    <span key={i}>
                      {renderAnsiLine(line, '', i)}
                      {'\n'}
                    </span>
                  ))
                : uiText('(无输出)')}
            </pre>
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
    <section className="panel host-nginx-panel">
      <Header title={uiText('Nginx 访问与异常快照')}>
        <div className="section-actions">
          {value.available && (
            <small className="muted mobile-hide">{uiText(`最近 ${value.total} 条访问记录`)}</small>
          )}
          <button
            type="button"
            className="icon"
            title={uiText('刷新日志快照')}
            aria-label={uiText('刷新日志快照')}
            onClick={() => setTick((n) => n + 1)}
          >
            <RotateCw size={15} />
          </button>
        </div>
      </Header>
      {!value.available ? (
        <Empty>{value.error || uiText('无法读取 Nginx 日志')}</Empty>
      ) : (
        <div className="stack nginx-snap">
          <div className="nginx-kpi-grid">
            <div className="nginx-kpi is-ok">
              <span>2xx</span>
              <strong>{value.status2xx}</strong>
            </div>
            <div className="nginx-kpi is-info">
              <span>3xx</span>
              <strong>{value.status3xx}</strong>
            </div>
            <div className={'nginx-kpi' + (value.status4xx > 50 ? ' is-warn' : '')}>
              <span>4xx</span>
              <strong>{value.status4xx}</strong>
            </div>
            <div className={'nginx-kpi' + (value.status5xx > 0 ? ' is-error' : ' is-ok')}>
              <span>5xx</span>
              <strong>{value.status5xx}</strong>
            </div>
          </div>
          {value.topErrors.length > 0 && (
            <details className="nginx-details" open>
              <summary className="nginx-details__summary">
                <span className="nginx-details__label">
                  <Activity size={14} />
                  <strong>{uiText('高频 4xx / 5xx 路径')}</strong>
                  <span className="badge">{value.topErrors.length}</span>
                </span>
                <ChevronDown size={15} className="nginx-details__chev" />
              </summary>
              <div className="nginx-err-list">
                {value.topErrors.map((e, i) => (
                  <div key={i} className="nginx-err-row">
                    <span className={'nginx-code ' + (e.status >= 500 ? 'is-error' : 'is-warn')}>
                      {e.status}
                    </span>
                    <span className="nginx-method">{e.method}</span>
                    <span className="nginx-path">{e.path}</span>
                    <span className="nginx-count">{e.count}</span>
                  </div>
                ))}
              </div>
            </details>
          )}
          {value.topIps.length > 0 && (
            <details className="nginx-details">
              <summary className="nginx-details__summary">
                <span className="nginx-details__label">
                  <Globe size={14} />
                  <strong>{uiText('来源 IP Top')}</strong>
                  <span className="badge">{value.topIps.length}</span>
                </span>
                <ChevronDown size={15} className="nginx-details__chev" />
              </summary>
              <div className="nginx-ip-grid">
                {value.topIps.map((item) => (
                  <span key={item.ip} className="nginx-ip-chip">
                    <code>{item.ip}</code>
                    <b>{item.count}</b>
                  </span>
                ))}
              </div>
            </details>
          )}
          {value.errorLines.length > 0 && (
            <details className="nginx-details">
              <summary className="nginx-details__summary">
                <span className="nginx-details__label">
                  <TerminalIcon size={14} />
                  <strong>{uiText('最近 Error 日志')}</strong>
                  <span className="badge error">{value.errorLines.length}</span>
                </span>
                <ChevronDown size={15} className="nginx-details__chev" />
              </summary>
              <pre className="nginx-error-pre">
                {value.errorLines.map((line, i) => (
                  <span key={i}>
                    {renderAnsiLine(line, '', i)}
                    {'\n'}
                  </span>
                ))}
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
