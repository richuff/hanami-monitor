import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Calendar,
  Gauge,
  Globe2,
  HardDrive,
  Network,
  Radio,
  Server,
  Sparkles,
} from 'lucide-react'
import {
  Badge,
  Dialog,
  Empty,
  SourceIcon,
  bytes,
  format,
  ms,
  statusOf,
  time,
  triggers,
  useApp,
  useData,
  type Detail,
  type Report,
  type Source,
  type Status,
} from './lib'
import {
  RichSortableTable,
  RuiBadge,
  RuiProgress,
  SakuraBarChart,
  SakuraLineChart,
  SakuraPieChart,
  type SortableColumn,
} from './rui'

export type HistoryReading = {
  time: number
  elapsed: number
  status: Status
  metrics: Record<string, number>
}

type HostRow = { host: string; up: number; down: number; total: number }
type ProcRow = { proc: string; up: number; down: number; hits: number; total: number }
type ProxyRow = { name: string; up: number; down: number; total: number }
type BudgetInfo = { dayUsed: number; dayLimit: number; monthUsed: number; monthLimit: number }

function isRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v)
}

function asNum(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

function asStr(v: unknown, fallback = '—'): string {
  return typeof v === 'string' && v.trim() ? v.trim() : fallback
}

export function isClashPayload(payload: Report | null | undefined): boolean {
  if (!payload) return false
  const m = payload.metrics || {}
  const d = payload.data || {}
  return (
    'proxy_down_rate_bps' in m ||
    'proxy_today_mb' in m ||
    'proxy_month_mb' in m ||
    Array.isArray(d.topHosts) ||
    Array.isArray(d.proxies)
  )
}

function parseHosts(raw: unknown): HostRow[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isRecord).map((r) => {
    const up = asNum(r.up)
    const down = asNum(r.down)
    const total = asNum(r.total) || up + down
    return { host: asStr(r.host, '未知域名'), up, down, total }
  })
}

function parseProcs(raw: unknown): ProcRow[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isRecord).map((r) => {
    const up = asNum(r.up)
    const down = asNum(r.down)
    return { proc: asStr(r.proc, '未知进程'), up, down, hits: asNum(r.hits), total: up + down }
  })
}

function parseProxies(raw: unknown): ProxyRow[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isRecord).map((r) => {
    const up = asNum(r.up)
    const down = asNum(r.down)
    return { name: asStr(r.name, '未知节点'), up, down, total: up + down }
  })
}

function parseBudget(raw: unknown): BudgetInfo | null {
  if (!isRecord(raw)) return null
  const dayUsed = asNum(raw.dayUsed)
  const dayLimit = asNum(raw.dayLimit)
  const monthUsed = asNum(raw.monthUsed)
  const monthLimit = asNum(raw.monthLimit)
  if (!dayLimit && !monthLimit) return null
  return { dayUsed, dayLimit, monthUsed, monthLimit }
}

function formatMetricValue(key: string, val: number): string {
  if (!Number.isFinite(val)) return '—'
  const k = key.toLowerCase()
  if (k.endsWith('_bps')) return bytes(val) + '/s'
  if (k.endsWith('_bytes') || k === 'rss' || k === 'heapused' || k === 'heaptotal' || k === 'external')
    return bytes(val)
  if (k.endsWith('_mb')) return bytes(val * 1048576)
  if (k.endsWith('_pct') || k.includes('percent') || k === 'cpu' || k === 'memory' || k === 'disk' || k === 'swap')
    return format(val) + '%'
  if (k.endsWith('_ms') || k === 'latency_ms') return ms(Math.round(val))
  return format(val)
}

function ShareCell({ value, total }: { value: number; total: number }) {
  const pct = total > 0 ? Math.min(100, (value / total) * 100) : 0
  return (
    <span className="share-bar">
      <span className="share-bar__track">
        <span className="share-bar__fill" style={{ width: pct.toFixed(1) + '%' }} />
      </span>
      <span className="mono-cell">{pct.toFixed(1)}%</span>
    </span>
  )
}

function BudgetCard({ title, used, limit }: { title: string; used: number; limit: number }) {
  const pct = limit > 0 ? (used / limit) * 100 : 0
  const status = pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : 'success'
  const badgeVariant = pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : 'success'
  const remain = Math.max(0, limit - used)
  return (
    <div className="telemetry-card">
      <div className="telemetry-card__head">
        <h3>{title}</h3>
        <RuiBadge variant={badgeVariant}>
          {pct >= 100 ? '已超限 ' : pct >= 80 ? '预警 ' : '正常 '}
          {pct.toFixed(1)}%
        </RuiBadge>
      </div>
      <RuiProgress percent={Math.min(100, pct)} status={status} />
      <div className="telemetry-banner__meta">
        <span>
          已用 <strong>{bytes(used)}</strong> / 上限 {bytes(limit)}
        </span>
        <span className="push">剩余 {bytes(remain)}</span>
      </div>
    </div>
  )
}

function ClashTelemetryView({
  payload,
  history,
  sampleLimit,
  onSampleLimitChange,
}: {
  payload: Report
  history?: HistoryReading[]
  sampleLimit?: number
  onSampleLimitChange?: (n: number) => void
}) {
  const [chartTab, setChartTab] = useState<'rate' | 'today' | 'conns'>('rate')
  const m = payload.metrics || {}
  const d = payload.data || {}
  const downRate = asNum(m.proxy_down_rate_bps)
  const upRate = asNum(m.proxy_up_rate_bps)
  const todayBytes = asNum(m.proxy_today_mb) * 1048576
  const monthBytes = asNum(m.proxy_month_mb) * 1048576
  const activeConns = Math.round(asNum(m.proxy_active_conns))
  const curNode = asStr(d.node, '—')
  const online = d.online !== false
  const todayLabel = asStr(d.today, '')
  const reportedAt = typeof d.reportedAt === 'string' ? new Date(d.reportedAt).toLocaleString() : ''

  const hosts = useMemo(() => parseHosts(d.topHosts), [d.topHosts])
  const procs = useMemo(() => parseProcs(d.topProcs), [d.topProcs])
  const proxies = useMemo(() => parseProxies(d.proxies), [d.proxies])
  const budget = useMemo(() => parseBudget(d.budget), [d.budget])

  const hostSum = useMemo(() => hosts.reduce((s, r) => s + r.total, 0), [hosts])
  const procSum = useMemo(() => procs.reduce((s, r) => s + r.total, 0), [procs])
  const proxySum = useMemo(() => proxies.reduce((s, r) => s + r.total, 0), [proxies])

  const chartData = useMemo(() => {
    const list = history || []
    if (list.length < 2) return null
    const labels = list.map((h) => time(h.time, 'short'))
    if (chartTab === 'rate') {
      return {
        kind: 'line' as const,
        labels,
        series: [
          {
            name: '下行速率 (KB/s)',
            values: list.map((h) => Number((asNum(h.metrics.proxy_down_rate_bps) / 1024).toFixed(2))),
            color: '#e94e71',
          },
          {
            name: '上行速率 (KB/s)',
            values: list.map((h) => Number((asNum(h.metrics.proxy_up_rate_bps) / 1024).toFixed(2))),
            color: '#8a79f7',
          },
        ],
      }
    }
    if (chartTab === 'today') {
      return {
        kind: 'line' as const,
        labels,
        series: [
          {
            name: '今日累计代理 (MB)',
            values: list.map((h) => Number(asNum(h.metrics.proxy_today_mb).toFixed(2))),
            color: '#e94e71',
          },
        ],
      }
    }
    return {
      kind: 'bar' as const,
      labels,
      series: [
        {
          name: '活跃代理连接数',
          values: list.map((h) => Math.round(asNum(h.metrics.proxy_active_conns))),
          color: '#168a68',
        },
      ],
    }
  }, [history, chartTab])

  const proxyPie = useMemo(
    () =>
      proxies
        .filter((p) => p.total > 0)
        .map((p) => ({
          name: p.name,
          value: Number((p.total / 1048576).toFixed(2)),
        })),
    [proxies],
  )

  const proxyCols: SortableColumn<ProxyRow>[] = [
    {
      key: 'name',
      title: '出口节点',
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => (
        <span className="truncate-cell" title={r.name}>
          {r.name}
        </span>
      ),
    },
    {
      key: 'total',
      title: '总流量',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <strong className="mono-cell">{bytes(r.total)}</strong>,
    },
    {
      key: 'down',
      title: '下行',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.down,
      render: (r) => <span className="mono-cell">{bytes(r.down)}</span>,
    },
    {
      key: 'up',
      title: '上行',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.up,
      render: (r) => <span className="mono-cell">{bytes(r.up)}</span>,
    },
    {
      key: 'share',
      title: '占比',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <ShareCell value={r.total} total={proxySum} />,
    },
  ]

  const hostCols: SortableColumn<HostRow>[] = [
    {
      key: 'host',
      title: '目标域名',
      sortable: true,
      sortValue: (r) => r.host,
      render: (r) => (
        <span className="truncate-cell" title={r.host}>
          {r.host}
        </span>
      ),
    },
    {
      key: 'total',
      title: '总流量',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <strong className="mono-cell">{bytes(r.total)}</strong>,
    },
    {
      key: 'down',
      title: '下行',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.down,
      render: (r) => <span className="mono-cell">{bytes(r.down)}</span>,
    },
    {
      key: 'up',
      title: '上行',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.up,
      render: (r) => <span className="mono-cell">{bytes(r.up)}</span>,
    },
    {
      key: 'share',
      title: '占比',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <ShareCell value={r.total} total={hostSum} />,
    },
  ]

  const procCols: SortableColumn<ProcRow>[] = [
    {
      key: 'proc',
      title: '进程名',
      sortable: true,
      sortValue: (r) => r.proc,
      render: (r) => (
        <span className="truncate-cell" title={r.proc}>
          {r.proc}
        </span>
      ),
    },
    {
      key: 'total',
      title: '总流量',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <strong className="mono-cell">{bytes(r.total)}</strong>,
    },
    {
      key: 'hits',
      title: '命中数',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.hits,
      render: (r) => <span className="mono-cell">{r.hits.toLocaleString()}</span>,
    },
    {
      key: 'share',
      title: '占比',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <ShareCell value={r.total} total={procSum} />,
    },
  ]

  return (
    <div className="telemetry">
      <div className="telemetry-banner">
        <div className="telemetry-banner__meta">
          <RuiBadge variant={online ? 'success' : 'warning'}>{online ? 'Clash 内核在线' : '内核离线'}</RuiBadge>
          <RuiBadge variant="brand">节点 · {curNode}</RuiBadge>
          {todayLabel && <span>统计日 {todayLabel}</span>}
        </div>
        {reportedAt && <small>上报时间 {reportedAt}</small>}
      </div>

      <div className="telemetry-kpis">
        <div className="telemetry-kpi">
          <span className="telemetry-kpi__label">
            <ArrowDown size={14} />
            实时下行速率
          </span>
          <strong className="telemetry-kpi__value">{bytes(downRate)}/s</strong>
          <span className="telemetry-kpi__sub">代理实时接收带宽</span>
        </div>
        <div className="telemetry-kpi">
          <span className="telemetry-kpi__label">
            <ArrowUp size={14} />
            实时上行速率
          </span>
          <strong className="telemetry-kpi__value">{bytes(upRate)}/s</strong>
          <span className="telemetry-kpi__sub">代理实时发送带宽</span>
        </div>
        <div className="telemetry-kpi">
          <span className="telemetry-kpi__label">
            <Activity size={14} />
            今日代理总量
          </span>
          <strong className="telemetry-kpi__value">{bytes(todayBytes)}</strong>
          <span className="telemetry-kpi__sub">仅统计代理出口流量</span>
        </div>
        <div className="telemetry-kpi">
          <span className="telemetry-kpi__label">
            <Calendar size={14} />
            本月累计代理
          </span>
          <strong className="telemetry-kpi__value">{bytes(monthBytes)}</strong>
          <span className="telemetry-kpi__sub">当月订阅累计消耗</span>
        </div>
        <div className="telemetry-kpi">
          <span className="telemetry-kpi__label">
            <Network size={14} />
            活跃代理连接
          </span>
          <strong className="telemetry-kpi__value">{activeConns}</strong>
          <span className="telemetry-kpi__sub">当前转发中的会话数</span>
        </div>
        <div className="telemetry-kpi">
          <span className="telemetry-kpi__label">
            <Globe2 size={14} />
            当前出口节点
          </span>
          <strong className="telemetry-kpi__value" title={curNode}>
            {curNode}
          </strong>
          <span className="telemetry-kpi__sub">{proxies.length} 个今日活跃出口</span>
        </div>
      </div>

      {budget && (
        <div className="telemetry-budgets">
          {budget.dayLimit > 0 && <BudgetCard title="今日代理流量预算" used={budget.dayUsed} limit={budget.dayLimit} />}
          {budget.monthLimit > 0 && (
            <BudgetCard title="本月代理流量预算" used={budget.monthUsed} limit={budget.monthLimit} />
          )}
        </div>
      )}

      {chartData && (
        <div className="telemetry-card">
          <div className="telemetry-card__head">
            <h3>
              <Gauge size={15} />
              代理流量趋势分析
            </h3>
            <div className="telemetry-tabs">
              {(
                [
                  ['rate', '上下行速率'],
                  ['today', '今日累计'],
                  ['conns', '活跃连接'],
                ] as const
              ).map(([k, label]) => (
                <button
                  type="button"
                  key={k}
                  className={'telemetry-tab' + (chartTab === k ? ' is-active' : '')}
                  onClick={() => setChartTab(k)}
                >
                  {label}
                </button>
              ))}
              {onSampleLimitChange && sampleLimit && (
                <>
                  {[60, 120, 240].map((n) => (
                    <button
                      type="button"
                      key={n}
                      className={'telemetry-tab' + (sampleLimit === n ? ' is-active' : '')}
                      onClick={() => onSampleLimitChange(n)}
                    >
                      近 {n} 点
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
          {chartData.kind === 'line' ? (
            <SakuraLineChart labels={chartData.labels} series={chartData.series} height={175} />
          ) : (
            <SakuraBarChart labels={chartData.labels} series={chartData.series} height={165} />
          )}
        </div>
      )}

      {proxies.length > 0 && (
        <div className="telemetry-card">
          <div className="telemetry-card__head">
            <h3>
              <Radio size={15} />
              出口节点流量分布
            </h3>
            <small>合计 {bytes(proxySum)}</small>
          </div>
          <div className="telemetry-split">
            <SakuraPieChart
              data={proxyPie}
              height={164}
              centerLabel="节点合计"
              centerValue={bytes(proxySum)}
              ariaLabel="出口节点流量占比"
            />
            <RichSortableTable
              columns={proxyCols}
              rows={proxies}
              rowKey={(r) => r.name}
              defaultSort={{ key: 'total', dir: 'desc' }}
              striped
            />
          </div>
        </div>
      )}

      {(hosts.length > 0 || procs.length > 0) && (
        <div className="telemetry-tables">
          <div className="telemetry-card">
            <div className="telemetry-card__head">
              <h3>Top 代理域名</h3>
              <small>点击表头可排序</small>
            </div>
            <RichSortableTable
              columns={hostCols}
              rows={hosts}
              rowKey={(r) => r.host}
              defaultSort={{ key: 'total', dir: 'desc' }}
              emptyText="暂无域名排行"
              striped
            />
          </div>
          <div className="telemetry-card">
            <div className="telemetry-card__head">
              <h3>Top 代理进程</h3>
              <small>点击表头可排序</small>
            </div>
            <RichSortableTable
              columns={procCols}
              rows={procs}
              rowKey={(r) => r.proc}
              defaultSort={{ key: 'total', dir: 'desc' }}
              emptyText="暂无进程排行"
              striped
            />
          </div>
        </div>
      )}
    </div>
  )
}

function GenericTelemetryView({
  payload,
  history,
  sampleLimit,
  onSampleLimitChange,
}: {
  payload: Report
  history?: HistoryReading[]
  sampleLimit?: number
  onSampleLimitChange?: (n: number) => void
}) {
  const metricEntries = Object.entries(payload.metrics || {})
  const dataEntries = Object.entries(payload.data || {})
  const scalars: [string, string][] = []
  const tables: [string, Record<string, unknown>[]][] = []
  const objects: [string, Record<string, unknown>][] = []

  for (const [k, v] of dataEntries) {
    if (v == null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      scalars.push([k, v == null ? '—' : typeof v === 'boolean' ? (v ? '是' : '否') : String(v)])
    } else if (Array.isArray(v)) {
      if (v.length && v.every(isRecord)) {
        tables.push([k, v.slice(0, 50)])
      } else {
        scalars.push([k, v.map((item) => (typeof item === 'object' ? JSON.stringify(item) : String(item))).join(', ') || '[]'])
      }
    } else if (isRecord(v)) {
      objects.push([k, v])
    }
  }

  const metricKeys = useMemo(() => {
    const keys = new Set<string>(metricEntries.map(([k]) => k))
    for (const h of history || []) for (const k of Object.keys(h.metrics || {})) keys.add(k)
    return [...keys]
  }, [metricEntries, history])

  const [selectedMetric, setSelectedMetric] = useState('')
  const activeKey = selectedMetric && metricKeys.includes(selectedMetric) ? selectedMetric : metricKeys[0] || ''

  const chartSeries = useMemo(() => {
    const list = history || []
    if (list.length < 2) return null
    const labels = list.map((h) => time(h.time, 'short'))
    if (activeKey) {
      return {
        labels,
        series: [
          {
            name: activeKey,
            values: list.map((h) => Number(asNum(h.metrics[activeKey]).toFixed(2))),
          },
        ],
      }
    }
    return {
      labels,
      series: [{ name: '采集耗时 (ms)', values: list.map((h) => h.elapsed) }],
    }
  }, [history, activeKey])

  return (
    <div className="telemetry">
      {metricEntries.length > 0 && (
        <div className="telemetry-card">
          <div className="telemetry-card__head">
            <h3>
              <Sparkles size={15} />
              关键指标 ({metricEntries.length})
            </h3>
          </div>
          <div className="kv-grid">
            {metricEntries.map(([k, v]) => (
              <dl className="kv-item" key={k}>
                <dt>{k}</dt>
                <dd>{formatMetricValue(k, v)}</dd>
              </dl>
            ))}
          </div>
        </div>
      )}

      {chartSeries && (
        <div className="telemetry-card">
          <div className="telemetry-card__head">
            <h3>
              <Activity size={15} />
              指标趋势曲线
            </h3>
            <div className="telemetry-tabs">
              {metricKeys.slice(0, 6).map((k) => (
                <button
                  type="button"
                  key={k}
                  className={'telemetry-tab' + (activeKey === k ? ' is-active' : '')}
                  onClick={() => setSelectedMetric(k)}
                >
                  {k}
                </button>
              ))}
              {onSampleLimitChange && sampleLimit && (
                <>
                  {[60, 120, 240].map((n) => (
                    <button
                      type="button"
                      key={n}
                      className={'telemetry-tab' + (sampleLimit === n ? ' is-active' : '')}
                      onClick={() => onSampleLimitChange(n)}
                    >
                      近 {n} 点
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
          <SakuraLineChart labels={chartSeries.labels} series={chartSeries.series} height={168} />
        </div>
      )}

      {scalars.length > 0 && (
        <div className="telemetry-card">
          <div className="telemetry-card__head">
            <h3>
              <Server size={15} />
              结构化业务字段
            </h3>
          </div>
          <div className="kv-grid">
            {scalars.map(([k, v]) => (
              <dl className="kv-item" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </dl>
            ))}
          </div>
        </div>
      )}

      {tables.map(([name, rows]) => {
        const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))].slice(0, 8)
        const tableCols: SortableColumn<Record<string, unknown>>[] = cols.map((colKey) => ({
          key: colKey,
          title: colKey,
          sortable: true,
          sortValue: (row) => {
            const v = row[colKey]
            return typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' ? v : ''
          },
          render: (row) => {
            const v = row[colKey]
            if (v == null) return '—'
            if (typeof v === 'object') return <span className="truncate-cell">{JSON.stringify(v)}</span>
            return <span className="truncate-cell">{String(v)}</span>
          },
        }))
        return (
          <div className="telemetry-card" key={name}>
            <div className="telemetry-card__head">
              <h3>
                <HardDrive size={15} />
                {name} ({rows.length})
              </h3>
            </div>
            <RichSortableTable columns={tableCols} rows={rows} rowKey={(_, i) => i} striped />
          </div>
        )
      })}

      {objects.map(([name, obj]) => (
        <details key={name}>
          <summary>
            {name} ({Object.keys(obj).length} 项)
          </summary>
          <div className="kv-grid" style={{ marginTop: 8 }}>
            {Object.entries(obj).map(([k, v]) => (
              <dl className="kv-item" key={k}>
                <dt>{k}</dt>
                <dd>{typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v ?? '—')}</dd>
              </dl>
            ))}
          </div>
        </details>
      ))}
    </div>
  )
}

export function TelemetryDashboard({
  payload,
  history,
  sampleLimit,
  onSampleLimitChange,
}: {
  payload: Report | null | undefined
  history?: HistoryReading[]
  sampleLimit?: number
  onSampleLimitChange?: (n: number) => void
}) {
  if (!payload) return null
  if (isClashPayload(payload)) {
    return (
      <ClashTelemetryView
        payload={payload}
        history={history}
        sampleLimit={sampleLimit}
        onSampleLimitChange={onSampleLimitChange}
      />
    )
  }
  return (
    <GenericTelemetryView
      payload={payload}
      history={history}
      sampleLimit={sampleLimit}
      onSampleLimitChange={onSampleLimitChange}
    />
  )
}

function PushOverviewCard({ s }: { s: Source }) {
  const { state, open } = useApp()
  const { value } = useData<Detail>(s.last ? 'records/' + s.last : '', s.last || 0, true)
  const payload = value?.payload
  const clash = isClashPayload(payload)
  const m = payload?.metrics || {}
  const d = payload?.data || {}
  const budget = parseBudget(d.budget)
  const status = statusOf(s, state.now)

  return (
    <section className="panel push-highlight">
      <div className="section-title">
        <h2>
          <SourceIcon kind={s.kind} icon={s.icon} />
          {s.name}
        </h2>
        <Badge status={status} />
        {clash && d.node ? <RuiBadge variant="brand">节点 · {asStr(d.node)}</RuiBadge> : null}
        <button className="link push" onClick={() => open({ kind: 'source', id: s.id })}>
          完整可视化看板
          <ArrowUpRight size={15} />
        </button>
      </div>

      {clash && payload ? (
        <>
          <div className="push-highlight__grid">
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <ArrowDown size={14} />
                实时下行 / 上行
              </span>
              <strong className="telemetry-kpi__value">
                ↓{bytes(asNum(m.proxy_down_rate_bps))}/s
              </strong>
              <span className="telemetry-kpi__sub">↑{bytes(asNum(m.proxy_up_rate_bps))}/s</span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <Activity size={14} />
                今日代理总量
              </span>
              <strong className="telemetry-kpi__value">{bytes(asNum(m.proxy_today_mb) * 1048576)}</strong>
              <span className="telemetry-kpi__sub">活跃代理连接 {Math.round(asNum(m.proxy_active_conns))} 条</span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <Calendar size={14} />
                本月累计代理
              </span>
              <strong className="telemetry-kpi__value">{bytes(asNum(m.proxy_month_mb) * 1048576)}</strong>
              <span className="telemetry-kpi__sub">最近上报 {time(s.time, 'clock')}</span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <Gauge size={14} />
                月预算消耗
              </span>
              {budget && budget.monthLimit > 0 ? (
                <>
                  <strong className="telemetry-kpi__value">
                    {((budget.monthUsed / budget.monthLimit) * 100).toFixed(1)}%
                  </strong>
                  <RuiProgress
                    percent={Math.min(100, (budget.monthUsed / budget.monthLimit) * 100)}
                    showText={false}
                    status={
                      budget.monthUsed >= budget.monthLimit
                        ? 'danger'
                        : budget.monthUsed >= budget.monthLimit * 0.8
                          ? 'warning'
                          : 'success'
                    }
                  />
                </>
              ) : (
                <>
                  <strong className="telemetry-kpi__value">{format(asNum(m.proxy_budget_month_pct))}%</strong>
                  <span className="telemetry-kpi__sub">未设置月上限</span>
                </>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="telemetry-banner__meta">
          <span>{s.message || '等待下一次客户端上报'}</span>
          <span className="push">最近上报 {time(s.time)}</span>
        </div>
      )}
    </section>
  )
}

export function PushOverviewStrip() {
  const { state } = useApp()
  const pushes = state.sources.filter((s) => s.kind === 'push' && s.enabled)
  if (!pushes.length) return null
  return (
    <>
      {pushes.slice(0, 2).map((s) => (
        <PushOverviewCard key={s.id} s={s} />
      ))}
    </>
  )
}

type DiffRow = { key: string; a: number | null; b: number | null; diff: number | null }

export function CompareRecordsDialog({ ids }: { ids: [number, number] }) {
  const { value: left, error: errA } = useData<Detail>('records/' + ids[0])
  const { value: right, error: errB } = useData<Detail>('records/' + ids[1])

  const diffRows = useMemo<DiffRow[]>(() => {
    if (!left || !right) return []
    const mA = left.payload?.metrics || {}
    const mB = right.payload?.metrics || {}
    const keys = [...new Set([...Object.keys(mA), ...Object.keys(mB)])]
    return keys.map((key) => {
      const a = typeof mA[key] === 'number' && Number.isFinite(mA[key]) ? mA[key] : null
      const b = typeof mB[key] === 'number' && Number.isFinite(mB[key]) ? mB[key] : null
      return { key, a, b, diff: a != null && b != null ? b - a : null }
    })
  }, [left, right])

  const cols: SortableColumn<DiffRow>[] = [
    { key: 'key', title: '指标键', sortable: true, sortValue: (r) => r.key, render: (r) => <strong>{r.key}</strong> },
    {
      key: 'a',
      title: `快照 #${ids[0]}`,
      align: 'right',
      sortable: true,
      sortValue: (r) => r.a ?? -Infinity,
      render: (r) => <span className="mono-cell">{r.a == null ? '—' : formatMetricValue(r.key, r.a)}</span>,
    },
    {
      key: 'b',
      title: `快照 #${ids[1]}`,
      align: 'right',
      sortable: true,
      sortValue: (r) => r.b ?? -Infinity,
      render: (r) => <span className="mono-cell">{r.b == null ? '—' : formatMetricValue(r.key, r.b)}</span>,
    },
    {
      key: 'diff',
      title: '差值 (后者 - 前者)',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.diff ?? 0,
      render: (r) => {
        if (r.diff == null) return <span className="diff-zero">—</span>
        const cls = r.diff > 0 ? 'diff-pos' : r.diff < 0 ? 'diff-neg' : 'diff-zero'
        const prefix = r.diff > 0 ? '+' : ''
        return <span className={'mono-cell ' + cls}>{prefix + formatMetricValue(r.key, r.diff)}</span>
      },
    },
  ]

  return (
    <Dialog title={`快照对比 · #${ids[0]} vs #${ids[1]}`} className="dialog-compare">
      <div className="stack">
        {!left || !right ? (
          <Empty>{errA || errB || '正在读取两条快照…'}</Empty>
        ) : (
          <>
            <div className="telemetry-budgets">
              {[left, right].map((r) => (
                <div className="telemetry-card" key={r.id}>
                  <div className="telemetry-card__head">
                    <h3>
                      #{r.id} · {r.name}
                    </h3>
                    <Badge status={r.status} />
                  </div>
                  <div className="telemetry-banner__meta">
                    <span>{triggers[r.trigger] || r.trigger}</span>
                    <span>耗时 {ms(r.elapsed)}</span>
                    <span>{time(r.time)}</span>
                  </div>
                  {r.message && <small>{r.message}</small>}
                </div>
              ))}
            </div>
            <RichSortableTable
              columns={cols}
              rows={diffRows}
              rowKey={(r) => r.key}
              emptyText="两条快照未包含数值型 metrics 字段"
              striped
            />
          </>
        )}
      </div>
    </Dialog>
  )
}
