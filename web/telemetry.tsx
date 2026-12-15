import { uiText, fieldLabel } from './i18n'
import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Bot,
  Calendar,
  Cpu,
  Gauge,
  Globe2,
  HardDrive,
  MessageSquare,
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

export function isAiBotPayload(payload: Report | null | undefined): boolean {
  if (!payload) return false
  const m = payload.metrics || {}
  const d = payload.data || {}
  return 'bot_today_tokens' in m || 'bot_today_requests' in m || isRecord(d.bot) || Array.isArray(d.models)
}

function fmtCompact(n: number): string {
  if (!Number.isFinite(n)) return '—'
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K'
  return String(Math.round(n))
}

function parseHosts(raw: unknown): HostRow[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isRecord).map((r) => {
    const up = asNum(r.up)
    const down = asNum(r.down)
    const total = asNum(r.total) || up + down
    return { host: asStr(r.host, uiText('未知域名')), up, down, total }
  })
}

function parseProcs(raw: unknown): ProcRow[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isRecord).map((r) => {
    const up = asNum(r.up)
    const down = asNum(r.down)
    return { proc: asStr(r.proc, uiText('未知进程')), up, down, hits: asNum(r.hits), total: up + down }
  })
}

function parseProxies(raw: unknown): ProxyRow[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isRecord).map((r) => {
    const up = asNum(r.up)
    const down = asNum(r.down)
    return { name: asStr(r.name, uiText('未知节点')), up, down, total: up + down }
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
  if (
    k.endsWith('_pct') ||
    k.includes('percent') ||
    k === 'cpu' ||
    k === 'memory' ||
    k === 'disk' ||
    k === 'swap'
  )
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
          {pct >= 100 ? uiText('已超限 ') : pct >= 80 ? uiText('预警 ') : uiText('正常 ')}
          {pct.toFixed(1)}%
        </RuiBadge>
      </div>
      <RuiProgress percent={Math.min(100, pct)} status={status} />
      <div className="telemetry-banner__meta">
        <span>
          {uiText('已用')} <strong>{bytes(used)}</strong> {uiText('/ 上限')} {bytes(limit)}
        </span>
        <span className="push">
          {uiText('剩余')} {bytes(remain)}
        </span>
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
  const { mobile } = useApp()
  const [chartTab, setChartTab] = useState<'rate' | 'today' | 'conns'>('rate')
  const [detailTab, setDetailTab] = useState<'hosts' | 'procs' | 'proxies'>('hosts')
  const [showAllRows, setShowAllRows] = useState(false)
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
  const reportedMs = typeof d.reportedAt === 'string' ? Date.parse(d.reportedAt) : NaN
  const reportedAt = Number.isFinite(reportedMs) ? new Date(reportedMs).toLocaleString() : ''
  const reportedMins = Number.isFinite(reportedMs) ? Math.max(0, Math.floor((Date.now() - reportedMs) / 60000)) : null
  const reportedAgo = reportedMins === null ? '' : reportedMins < 1 ? uiText('刚刚') : `${reportedMins}${uiText('分钟前')}`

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
            name: uiText('下行速率 (KB/s)'),
            values: list.map((h) => Number((asNum(h.metrics.proxy_down_rate_bps) / 1024).toFixed(2))),
            color: '#e94e71',
          },
          {
            name: uiText('上行速率 (KB/s)'),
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
            name: uiText('今日累计代理 (MB)'),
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
          name: uiText('活跃代理连接数'),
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
      title: uiText('出口节点'),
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
      title: uiText('总流量'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <strong className="mono-cell">{bytes(r.total)}</strong>,
    },
    {
      key: 'down',
      title: uiText('下行'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.down,
      render: (r) => <span className="mono-cell">{bytes(r.down)}</span>,
    },
    {
      key: 'up',
      title: uiText('上行'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.up,
      render: (r) => <span className="mono-cell">{bytes(r.up)}</span>,
    },
    {
      key: 'share',
      title: uiText('占比'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <ShareCell value={r.total} total={proxySum} />,
    },
  ]

  const hostCols: SortableColumn<HostRow>[] = [
    {
      key: 'host',
      title: uiText('目标域名'),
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
      title: uiText('总流量'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <strong className="mono-cell">{bytes(r.total)}</strong>,
    },
    {
      key: 'down',
      title: uiText('下行'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.down,
      render: (r) => <span className="mono-cell">{bytes(r.down)}</span>,
    },
    {
      key: 'up',
      title: uiText('上行'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.up,
      render: (r) => <span className="mono-cell">{bytes(r.up)}</span>,
    },
    {
      key: 'share',
      title: uiText('占比'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <ShareCell value={r.total} total={hostSum} />,
    },
  ]

  const procCols: SortableColumn<ProcRow>[] = [
    {
      key: 'proc',
      title: uiText('进程名'),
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
      title: uiText('总流量'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <strong className="mono-cell">{bytes(r.total)}</strong>,
    },
    {
      key: 'hits',
      title: uiText('命中数'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.hits,
      render: (r) => <span className="mono-cell">{r.hits.toLocaleString()}</span>,
    },
    {
      key: 'share',
      title: uiText('占比'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.total,
      render: (r) => <ShareCell value={r.total} total={procSum} />,
    },
  ]

  const mobileDetailItems = useMemo(() => {
    if (detailTab === 'procs') {
      return procs.map((r) => ({
        key: r.proc,
        name: r.proc,
        value: bytes(r.total),
        pct: procSum > 0 ? (r.total / procSum) * 100 : 0,
        meta: `${r.hits.toLocaleString()} ${uiText('次连接')}`,
      }))
    }
    if (detailTab === 'proxies') {
      return proxies.map((r) => ({
        key: r.name,
        name: r.name,
        value: bytes(r.total),
        pct: proxySum > 0 ? (r.total / proxySum) * 100 : 0,
        meta: `↓ ${bytes(r.down)} · ↑ ${bytes(r.up)}`,
      }))
    }
    return hosts.map((r) => ({
      key: r.host,
      name: r.host,
      value: bytes(r.total),
      pct: hostSum > 0 ? (r.total / hostSum) * 100 : 0,
      meta: `↓ ${bytes(r.down)} · ↑ ${bytes(r.up)}`,
    }))
  }, [detailTab, hosts, procs, proxies, hostSum, procSum, proxySum])

  const visibleMobileDetail = showAllRows ? mobileDetailItems : mobileDetailItems.slice(0, 5)

  return (
    <div className="telemetry">
      <div className="telemetry-banner">
        <div className="telemetry-banner__meta">
          <RuiBadge variant={online ? 'success' : 'warning'}>
            {online ? (mobile ? uiText('Clash 在线') : uiText('Clash 内核在线')) : uiText('内核离线')}
          </RuiBadge>
          <RuiBadge variant="brand">
            {uiText('节点 ·')} {curNode}
          </RuiBadge>
          {!mobile && todayLabel && (
            <span>
              {uiText('统计日')} {todayLabel}
            </span>
          )}
          {mobile && reportedAgo && <span>{reportedAgo}</span>}
        </div>
        {!mobile && reportedAt && (
          <small>
            {uiText('上报时间')} {reportedAt}
            {reportedAgo ? ` (${reportedAgo})` : ''}
          </small>
        )}
      </div>

      {mobile ? (
        <div className="telemetry-kpis">
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <ArrowDown size={13} />
              {uiText('实时速率')}
            </span>
            <strong className="telemetry-kpi__value">↓ {bytes(downRate)}/s</strong>
            <span className="telemetry-kpi__sub">↑ {bytes(upRate)}/s</span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Activity size={13} />
              {uiText('今日代理')}
            </span>
            <strong className="telemetry-kpi__value">{bytes(todayBytes)}</strong>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Calendar size={13} />
              {uiText('本月累计')}
            </span>
            <strong className="telemetry-kpi__value">{bytes(monthBytes)}</strong>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Network size={13} />
              {uiText('活跃连接')}
            </span>
            <strong className="telemetry-kpi__value">{activeConns}</strong>
            <span className="telemetry-kpi__sub">
              {proxies.length} {uiText('个出口')}
            </span>
          </div>
        </div>
      ) : (
        <div className="telemetry-kpis">
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <ArrowDown size={14} />
              {uiText('实时下行速率')}
            </span>
            <strong className="telemetry-kpi__value">{bytes(downRate)}/s</strong>
            <span className="telemetry-kpi__sub">{uiText('代理实时接收带宽')}</span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <ArrowUp size={14} />
              {uiText('实时上行速率')}
            </span>
            <strong className="telemetry-kpi__value">{bytes(upRate)}/s</strong>
            <span className="telemetry-kpi__sub">{uiText('代理实时发送带宽')}</span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Activity size={14} />
              {uiText('今日代理总量')}
            </span>
            <strong className="telemetry-kpi__value">{bytes(todayBytes)}</strong>
            <span className="telemetry-kpi__sub">{uiText('仅统计代理出口流量')}</span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Calendar size={14} />
              {uiText('本月累计代理')}
            </span>
            <strong className="telemetry-kpi__value">{bytes(monthBytes)}</strong>
            <span className="telemetry-kpi__sub">{uiText('当月订阅累计消耗')}</span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Network size={14} />
              {uiText('活跃代理连接')}
            </span>
            <strong className="telemetry-kpi__value">{activeConns}</strong>
            <span className="telemetry-kpi__sub">{uiText('当前转发中的会话数')}</span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Globe2 size={14} />
              {uiText('当前出口节点')}
            </span>
            <strong className="telemetry-kpi__value" title={curNode}>
              {curNode}
            </strong>
            <span className="telemetry-kpi__sub">
              {proxies.length} {uiText('个今日活跃出口')}
            </span>
          </div>
        </div>
      )}

      {budget && (
        <div className="telemetry-budgets">
          {budget.dayLimit > 0 && (
            <BudgetCard title={uiText('今日代理流量预算')} used={budget.dayUsed} limit={budget.dayLimit} />
          )}
          {budget.monthLimit > 0 && (
            <BudgetCard
              title={uiText('本月代理流量预算')}
              used={budget.monthUsed}
              limit={budget.monthLimit}
            />
          )}
        </div>
      )}

      {chartData && (
        <div className="telemetry-card">
          <div className="telemetry-card__head">
            <h3>
              <Gauge size={15} />
              {mobile ? uiText('流量趋势') : uiText('代理流量趋势分析')}
            </h3>
            <div className="telemetry-tabs mobile-trio">
              {(
                [
                  ['rate', mobile ? uiText('速率') : uiText('上下行速率')],
                  ['today', mobile ? uiText('今日') : uiText('今日累计')],
                  ['conns', mobile ? uiText('连接') : uiText('活跃连接')],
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
              {!mobile && onSampleLimitChange && sampleLimit && (
                <>
                  {[60, 120, 240].map((n) => (
                    <button
                      type="button"
                      key={n}
                      className={'telemetry-tab' + (sampleLimit === n ? ' is-active' : '')}
                      onClick={() => onSampleLimitChange(n)}
                    >
                      {uiText('近')} {n} {uiText('点')}
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
          {chartData.kind === 'line' ? (
            <SakuraLineChart labels={chartData.labels} series={chartData.series} height={mobile ? 145 : 175} />
          ) : (
            <SakuraBarChart labels={chartData.labels} series={chartData.series} height={mobile ? 140 : 165} />
          )}
        </div>
      )}

      {mobile ? (
        (hosts.length > 0 || procs.length > 0 || proxies.length > 0) && (
          <div className="telemetry-card">
            <div className="telemetry-card__head">
              <h3>
                <Radio size={15} />
                {uiText('流量排行 Top')}
              </h3>
              <div className="telemetry-tabs mobile-trio">
                {(
                  [
                    ['hosts', uiText('域名')],
                    ['procs', uiText('进程')],
                    ['proxies', uiText('节点')],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    type="button"
                    key={k}
                    className={'telemetry-tab' + (detailTab === k ? ' is-active' : '')}
                    onClick={() => {
                      setDetailTab(k)
                      setShowAllRows(false)
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {visibleMobileDetail.length ? (
              <div className="telemetry-mobile-list">
                {visibleMobileDetail.map((item) => (
                  <div className="telemetry-mobile-row" key={item.key}>
                    <div className="telemetry-mobile-row__top">
                      <span className="telemetry-mobile-row__name" title={item.name}>
                        {item.name}
                      </span>
                      <span className="telemetry-mobile-row__val">{item.value}</span>
                    </div>
                    <div className="telemetry-mobile-row__bar">
                      <i style={{ width: `${Math.min(100, Math.max(2, item.pct))}%` }} />
                    </div>
                    <div className="telemetry-mobile-row__sub">
                      <span>{item.meta}</span>
                      <span>{item.pct.toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
                {mobileDetailItems.length > 5 && (
                  <button
                    type="button"
                    className="btn compact telemetry-mobile-more"
                    onClick={() => setShowAllRows((v) => !v)}
                  >
                    {showAllRows
                      ? uiText('收起')
                      : `${uiText('展开全部')} (${mobileDetailItems.length})`}
                  </button>
                )}
              </div>
            ) : (
              <Empty>{uiText('暂无流量记录')}</Empty>
            )}
          </div>
        )
      ) : (
        <>
          {proxies.length > 0 && (
            <div className="telemetry-card">
              <div className="telemetry-card__head">
                <h3>
                  <Radio size={15} />
                  {uiText('出口节点流量分布')}
                </h3>
                <small>
                  {uiText('合计')} {bytes(proxySum)}
                </small>
              </div>
              <div className="telemetry-split">
                <SakuraPieChart
                  data={proxyPie}
                  height={148}
                  centerLabel={uiText('节点合计')}
                  centerValue={bytes(proxySum)}
                  ariaLabel={uiText('出口节点流量占比')}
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
                  <h3>{uiText('Top 代理域名')}</h3>
                  <small>{uiText('点击表头可排序')}</small>
                </div>
                <RichSortableTable
                  columns={hostCols}
                  rows={hosts}
                  rowKey={(r) => r.host}
                  defaultSort={{ key: 'total', dir: 'desc' }}
                  emptyText={uiText('暂无域名排行')}
                  striped
                />
              </div>
              <div className="telemetry-card">
                <div className="telemetry-card__head">
                  <h3>{uiText('Top 代理进程')}</h3>
                  <small>{uiText('点击表头可排序')}</small>
                </div>
                <RichSortableTable
                  columns={procCols}
                  rows={procs}
                  rowKey={(r) => r.proc}
                  defaultSort={{ key: 'total', dir: 'desc' }}
                  emptyText={uiText('暂无进程排行')}
                  striped
                />
              </div>
            </div>
          )}
        </>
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
      scalars.push([
        k,
        v == null ? '—' : typeof v === 'boolean' ? (v ? uiText('是') : uiText('否')) : String(v),
      ])
    } else if (Array.isArray(v)) {
      if (v.length && v.every(isRecord)) {
        tables.push([k, v.slice(0, 50)])
      } else {
        scalars.push([
          k,
          v.map((item) => (typeof item === 'object' ? JSON.stringify(item) : String(item))).join(', ') ||
            '[]',
        ])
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
  const activeKey =
    selectedMetric && metricKeys.includes(selectedMetric) ? selectedMetric : metricKeys[0] || ''

  const chartSeries = useMemo(() => {
    const list = history || []
    if (list.length < 2) return null
    const labels = list.map((h) => time(h.time, 'short'))
    if (activeKey) {
      return {
        labels,
        series: [
          {
            name: fieldLabel(activeKey),
            values: list.map((h) => Number(asNum(h.metrics[activeKey]).toFixed(2))),
          },
        ],
      }
    }
    return {
      labels,
      series: [{ name: uiText('采集耗时 (ms)'), values: list.map((h) => h.elapsed) }],
    }
  }, [history, activeKey])

  return (
    <div className="telemetry">
      {metricEntries.length > 0 && (
        <div className="telemetry-card">
          <div className="telemetry-card__head">
            <h3>
              <Sparkles size={15} />
              {uiText('关键指标 (')}
              {metricEntries.length})
            </h3>
          </div>
          <div className="kv-grid">
            {metricEntries.map(([k, v]) => (
              <dl className="kv-item" key={k}>
                <dt>{fieldLabel(k)}</dt>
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
              {uiText('指标趋势曲线')}
            </h3>
            <div className="telemetry-tabs">
              {metricKeys.slice(0, 6).map((k) => (
                <button
                  type="button"
                  key={k}
                  className={'telemetry-tab' + (activeKey === k ? ' is-active' : '')}
                  onClick={() => setSelectedMetric(k)}
                >
                  {fieldLabel(k)}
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
                      {uiText('近')} {n} {uiText('点')}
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
              {uiText('结构化业务字段')}
            </h3>
          </div>
          <div className="kv-grid">
            {scalars.map(([k, v]) => (
              <dl className="kv-item" key={k}>
                <dt>{fieldLabel(k)}</dt>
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
          title: fieldLabel(colKey),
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
                {fieldLabel(name)} ({rows.length})
              </h3>
            </div>
            <RichSortableTable columns={tableCols} rows={rows} rowKey={(_, i) => i} striped />
          </div>
        )
      })}

      {objects.map(([name, obj]) => (
        <details key={name}>
          <summary>
            {fieldLabel(name)} ({Object.keys(obj).length} {uiText('项)')}
          </summary>
          <div className="kv-grid" style={{ marginTop: 8 }}>
            {Object.entries(obj).map(([k, v]) => (
              <dl className="kv-item" key={k}>
                <dt>{fieldLabel(k)}</dt>
                <dd>{typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v ?? '—')}</dd>
              </dl>
            ))}
          </div>
        </details>
      ))}
    </div>
  )
}

type AiModelRow = {
  model: string
  requests: number
  totalTokens: number
  cachedTokens: number
  cacheHitPct: number
  avgLatencyMs: number
  cost: number
}

function parseAiModels(raw: unknown): AiModelRow[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isRecord).map((r) => ({
    model: asStr(r.model, uiText('未知模型')),
    requests: Math.round(asNum(r.requests)),
    totalTokens: Math.round(asNum(r.totalTokens)),
    cachedTokens: Math.round(asNum(r.cachedTokens)),
    cacheHitPct: asNum(r.cacheHitPct),
    avgLatencyMs: Math.round(asNum(r.avgLatencyMs)),
    cost: asNum(r.cost),
  }))
}

function AiBotTelemetryView({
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
  const { mobile } = useApp()
  const [chartTab, setChartTab] = useState<'tokens' | 'reqs' | 'msgs'>('tokens')
  const [showAllModels, setShowAllModels] = useState(false)
  const m = payload.metrics || {}
  const d = payload.data || {}
  const botInfo = isRecord(d.bot) ? d.bot : {}
  const nickname = asStr(botInfo.nickname, 'AI Bot')
  const uin = botInfo.uin != null ? String(botInfo.uin) : ''
  const connected = botInfo.connected !== false
  const bridge = asStr(d.bridge, 'onebot')
  const pgStatus = asStr(d.postgres, 'unknown')
  const todayLabel = asStr(d.today, '')

  const models = useMemo(() => parseAiModels(d.models), [d.models])
  const modelPie = useMemo(() => {
    const ranked = models.filter((r) => r.totalTokens > 0).sort((a, b) => b.totalTokens - a.totalTokens)
    const items = ranked.slice(0, 6).map((r) => ({ name: r.model, value: r.totalTokens }))
    const other = ranked.slice(6).reduce((sum, r) => sum + r.totalTokens, 0)
    if (other) items.push({ name: uiText('其他模型'), value: other })
    return items
  }, [models])

  const chartData = useMemo(() => {
    const list = history || []
    if (list.length < 2) return null
    const labels = list.map((h) => time(h.time, 'short'))
    if (chartTab === 'tokens') {
      return {
        kind: 'line' as const,
        labels,
        series: [
          {
            name: uiText('今日累计 Token (K)'),
            values: list.map((h) => Number((asNum(h.metrics.bot_today_tokens) / 1000).toFixed(1))),
          },
        ],
      }
    }
    if (chartTab === 'reqs') {
      return {
        kind: 'line' as const,
        labels,
        series: [
          {
            name: uiText('今日 LLM 请求数'),
            values: list.map((h) => Math.round(asNum(h.metrics.bot_today_requests))),
          },
          {
            name: uiText('平均延迟 (ms)'),
            values: list.map((h) => Math.round(asNum(h.metrics.bot_avg_latency_ms))),
          },
        ],
      }
    }
    return {
      kind: 'bar' as const,
      labels,
      series: [
        {
          name: uiText('今日消息量'),
          values: list.map((h) => Math.round(asNum(h.metrics.bot_today_messages))),
        },
        {
          name: uiText('AI 回复数'),
          values: list.map((h) => Math.round(asNum(h.metrics.bot_today_replies))),
        },
      ],
    }
  }, [history, chartTab])

  const modelCols: SortableColumn<AiModelRow>[] = [
    {
      key: 'model',
      title: uiText('模型名称'),
      sortable: true,
      sortValue: (r) => r.model,
      render: (r) => (
        <span className="truncate-cell" title={r.model}>
          {r.model}
        </span>
      ),
    },
    {
      key: 'requests',
      title: uiText('请求数'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.requests,
      render: (r) => <span className="mono-cell">{r.requests.toLocaleString()}</span>,
    },
    {
      key: 'totalTokens',
      title: uiText('总 Token'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.totalTokens,
      render: (r) => <strong className="mono-cell">{fmtCompact(r.totalTokens)}</strong>,
    },
    {
      key: 'cacheHitPct',
      title: uiText('缓存命中'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.cacheHitPct,
      render: (r) => <span className="mono-cell">{r.cacheHitPct.toFixed(1)}%</span>,
    },
    {
      key: 'avgLatencyMs',
      title: uiText('平均延迟'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.avgLatencyMs,
      render: (r) => <span className="mono-cell">{ms(r.avgLatencyMs)}</span>,
    },
    {
      key: 'cost',
      title: uiText('估算成本'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.cost,
      render: (r) => <span className="mono-cell">${r.cost.toFixed(4)}</span>,
    },
  ]

  const rankedModels = useMemo(
    () => [...models].sort((a, b) => b.totalTokens - a.totalTokens),
    [models],
  )
  const totalModelTokens = useMemo(
    () => rankedModels.reduce((sum, r) => sum + r.totalTokens, 0),
    [rankedModels],
  )
  const visibleMobileModels = showAllModels ? rankedModels : rankedModels.slice(0, 5)
  const botErrors = Math.round(asNum(m.bot_today_errors))

  return (
    <div className="telemetry">
      <div className="telemetry-banner">
        <div className="telemetry-banner__meta">
          <RuiBadge variant={connected ? 'success' : 'warning'}>
            {connected ? (mobile ? uiText('QQ 在线') : uiText('QQ 机器人在线')) : uiText('机器人离线')}
          </RuiBadge>
          <RuiBadge variant="brand">
            {nickname}
            {!mobile && uin ? ` (${uin})` : ''}
          </RuiBadge>
          {!mobile && (
            <span>
              {uiText('桥接 ·')} {bridge}
            </span>
          )}
          <span>{mobile ? `PG · ${fieldLabel(pgStatus)}` : `PostgreSQL · ${fieldLabel(pgStatus)}`}</span>
          {!mobile && todayLabel && (
            <span>
              {uiText('统计日')} {todayLabel}
            </span>
          )}
        </div>
      </div>

      {mobile ? (
        <div className="telemetry-kpis">
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Sparkles size={13} />
              {uiText('今日请求')}
            </span>
            <strong className="telemetry-kpi__value">
              {Math.round(asNum(m.bot_today_requests)).toLocaleString()}
            </strong>
            <span className="telemetry-kpi__sub">
              {uiText('延迟')} {ms(Math.round(asNum(m.bot_avg_latency_ms)))}
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Cpu size={13} />
              {uiText('今日 Token')}
            </span>
            <strong className="telemetry-kpi__value">{fmtCompact(asNum(m.bot_today_tokens))}</strong>
            <span className="telemetry-kpi__sub">
              {uiText('缓存')} {asNum(m.bot_cache_hit_pct).toFixed(1)}%
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <MessageSquare size={13} />
              {uiText('群聊 / 回复')}
            </span>
            <strong className="telemetry-kpi__value">
              {Math.round(asNum(m.bot_today_messages))} / {Math.round(asNum(m.bot_today_replies))}
            </strong>
            <span className="telemetry-kpi__sub">
              {uiText('活跃群')} {Math.round(asNum(m.bot_groups_enabled))}
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Bot size={13} />
              {uiText('长期记忆')}
            </span>
            <strong className="telemetry-kpi__value">
              {Math.round(asNum(m.bot_memories)).toLocaleString()}
            </strong>
            <span className="telemetry-kpi__sub">
              {botErrors > 0
                ? `${uiText('错误')} ${botErrors}`
                : `${uiText('费用')} $${asNum(m.bot_today_cost).toFixed(4)}`}
            </span>
          </div>
        </div>
      ) : (
        <div className="telemetry-kpis">
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Sparkles size={14} />
              {uiText('今日 LLM 请求')}
            </span>
            <strong className="telemetry-kpi__value">
              {Math.round(asNum(m.bot_today_requests)).toLocaleString()}
            </strong>
            <span className="telemetry-kpi__sub">
              {uiText('平均延迟')} {ms(Math.round(asNum(m.bot_avg_latency_ms)))}
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Cpu size={14} />
              {uiText('今日 Token 消耗')}
            </span>
            <strong className="telemetry-kpi__value">{fmtCompact(asNum(m.bot_today_tokens))}</strong>
            <span className="telemetry-kpi__sub">
              {uiText('累计全量')} {fmtCompact(asNum(m.bot_total_tokens))}
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Gauge size={14} />
              {uiText('缓存命中率')}
            </span>
            <strong className="telemetry-kpi__value">{asNum(m.bot_cache_hit_pct).toFixed(1)}%</strong>
            <span className="telemetry-kpi__sub">{uiText('有效降低推理成本与耗时')}</span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Activity size={14} />
              {uiText('今日估算成本')}
            </span>
            <strong className="telemetry-kpi__value">${asNum(m.bot_today_cost).toFixed(4)}</strong>
            <span className="telemetry-kpi__sub">
              {uiText('错误数')} {botErrors}
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <MessageSquare size={14} />
              {uiText('今日群聊 / 回复')}
            </span>
            <strong className="telemetry-kpi__value">
              {Math.round(asNum(m.bot_today_messages))} / {Math.round(asNum(m.bot_today_replies))}
            </strong>
            <span className="telemetry-kpi__sub">
              {uiText('活跃群')} {Math.round(asNum(m.bot_groups_enabled))} {uiText('个')}
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Bot size={14} />
              {uiText('长期记忆库')}
            </span>
            <strong className="telemetry-kpi__value">
              {Math.round(asNum(m.bot_memories)).toLocaleString()}
            </strong>
            <span className="telemetry-kpi__sub">
              {uiText('已加载插件')} {Math.round(asNum(m.bot_plugins))} {uiText('个')}
            </span>
          </div>
        </div>
      )}

      {chartData && (
        <div className="telemetry-card">
          <div className="telemetry-card__head">
            <h3>
              <Gauge size={15} />
              {mobile ? uiText('运行趋势') : uiText('AI Bot 运行趋势')}
            </h3>
            <div className="telemetry-tabs mobile-trio">
              {(
                [
                  ['tokens', mobile ? uiText('Token') : uiText('Token 消耗')],
                  ['reqs', mobile ? uiText('请求') : uiText('请求与延迟')],
                  ['msgs', mobile ? uiText('消息') : uiText('消息与回复')],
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
              {!mobile && onSampleLimitChange && sampleLimit && (
                <>
                  {[60, 120, 240].map((n) => (
                    <button
                      type="button"
                      key={n}
                      className={'telemetry-tab' + (sampleLimit === n ? ' is-active' : '')}
                      onClick={() => onSampleLimitChange(n)}
                    >
                      {uiText('近')} {n} {uiText('点')}
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
          {chartData.kind === 'line' ? (
            <SakuraLineChart labels={chartData.labels} series={chartData.series} height={mobile ? 145 : 175} />
          ) : (
            <SakuraBarChart labels={chartData.labels} series={chartData.series} height={mobile ? 140 : 165} />
          )}
        </div>
      )}

      {models.length > 0 && (
        <div className="telemetry-card">
          <div className="telemetry-card__head">
            <h3>
              <Sparkles size={15} />
              {mobile ? uiText('模型调用 Top') : uiText('模型调用分布与明细')}
            </h3>
            {!mobile && (
              <small>
                {uiText('共')} {models.length} {uiText('个模型 · 点击表头排序')}
              </small>
            )}
          </div>
          {mobile ? (
            <div className="telemetry-mobile-list">
              {visibleMobileModels.map((r) => {
                const pct = totalModelTokens > 0 ? (r.totalTokens / totalModelTokens) * 100 : 0
                return (
                  <div className="telemetry-mobile-row" key={r.model}>
                    <div className="telemetry-mobile-row__top">
                      <span className="telemetry-mobile-row__name" title={r.model}>
                        {r.model}
                      </span>
                      <span className="telemetry-mobile-row__val">{fmtCompact(r.totalTokens)}</span>
                    </div>
                    <div className="telemetry-mobile-row__bar">
                      <i style={{ width: `${Math.min(100, Math.max(2, pct))}%` }} />
                    </div>
                    <div className="telemetry-mobile-row__sub">
                      <span>
                        {r.requests.toLocaleString()} {uiText('次')} · {uiText('缓存')} {r.cacheHitPct.toFixed(0)}%
                      </span>
                      <span>${r.cost.toFixed(4)}</span>
                    </div>
                  </div>
                )
              })}
              {rankedModels.length > 5 && (
                <button
                  type="button"
                  className="btn compact telemetry-mobile-more"
                  onClick={() => setShowAllModels((v) => !v)}
                >
                  {showAllModels
                    ? uiText('收起')
                    : `${uiText('展开全部')} (${rankedModels.length})`}
                </button>
              )}
            </div>
          ) : (
            <div className="telemetry-split">
              <SakuraPieChart
                data={modelPie}
                height={148}
                centerLabel={uiText('模型 Token')}
                centerValue={fmtCompact(modelPie.reduce((sum, item) => sum + item.value, 0))}
                ariaLabel={uiText('模型 Token 占比')}
              />
              <RichSortableTable
                columns={modelCols}
                rows={models}
                rowKey={(r) => r.model}
                defaultSort={{ key: 'totalTokens', dir: 'desc' }}
                striped
              />
            </div>
          )}
        </div>
      )}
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
  if (isAiBotPayload(payload)) {
    return (
      <AiBotTelemetryView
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
  const { state } = useApp()
  const { value } = useData<Detail>(s.last ? 'records/' + s.last : '', s.last || 0, true)
  const payload = value?.payload
  const clash = isClashPayload(payload)
  const aiBot = isAiBotPayload(payload)
  const m = payload?.metrics || {}
  const d = payload?.data || {}
  const budget = parseBudget(d.budget)
  const status = statusOf(s, state.now)
  const botInfo = isRecord(d.bot) ? d.bot : {}

  return (
    <section className="panel push-highlight">
      <div className="section-title">
        <h2>
          <SourceIcon name={s.name} id={s.id} kind={s.kind} icon={s.icon} />
          {s.name}
        </h2>
        <Badge status={status} />
        {clash && d.node ? (
          <RuiBadge variant="brand">
            {uiText('节点 ·')} {asStr(d.node)}
          </RuiBadge>
        ) : null}
        {aiBot && botInfo.nickname ? <RuiBadge variant="brand">{asStr(botInfo.nickname)}</RuiBadge> : null}
      </div>

      {clash && payload ? (
        <>
          <div className="push-highlight__grid">
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <ArrowDown size={14} />
                {uiText('实时下行 / 上行')}
              </span>
              <strong className="telemetry-kpi__value">↓{bytes(asNum(m.proxy_down_rate_bps))}/s</strong>
              <span className="telemetry-kpi__sub">↑{bytes(asNum(m.proxy_up_rate_bps))}/s</span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <Activity size={14} />
                {uiText('今日代理总量')}
              </span>
              <strong className="telemetry-kpi__value">{bytes(asNum(m.proxy_today_mb) * 1048576)}</strong>
              <span className="telemetry-kpi__sub">
                {uiText('活跃代理连接')} {Math.round(asNum(m.proxy_active_conns))} {uiText('条')}
              </span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <Calendar size={14} />
                {uiText('本月累计代理')}
              </span>
              <strong className="telemetry-kpi__value">{bytes(asNum(m.proxy_month_mb) * 1048576)}</strong>
              <span className="telemetry-kpi__sub">
                {uiText('最近上报')} {time(s.time, 'clock')}
              </span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <Gauge size={14} />
                {uiText('月预算消耗')}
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
                  <span className="telemetry-kpi__sub">{uiText('未设置月上限')}</span>
                </>
              )}
            </div>
          </div>
        </>
      ) : aiBot && payload ? (
        <div className="push-highlight__grid">
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Sparkles size={14} />
              {uiText('今日 LLM 请求')}
            </span>
            <strong className="telemetry-kpi__value">
              {Math.round(asNum(m.bot_today_requests)).toLocaleString()}
            </strong>
            <span className="telemetry-kpi__sub">
              {uiText('平均延迟')} {ms(Math.round(asNum(m.bot_avg_latency_ms)))}
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Cpu size={14} />
              {uiText('今日 Token 消耗')}
            </span>
            <strong className="telemetry-kpi__value">{fmtCompact(asNum(m.bot_today_tokens))}</strong>
            <span className="telemetry-kpi__sub">
              {uiText('缓存命中')} {asNum(m.bot_cache_hit_pct).toFixed(1)}%
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <MessageSquare size={14} />
              {uiText('今日群聊 / 回复')}
            </span>
            <strong className="telemetry-kpi__value">
              {Math.round(asNum(m.bot_today_messages))} / {Math.round(asNum(m.bot_today_replies))}
            </strong>
            <span className="telemetry-kpi__sub">
              {uiText('最近上报')} {time(s.time, 'clock')}
            </span>
          </div>
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Bot size={14} />
              {uiText('长期记忆 / 成本')}
            </span>
            <strong className="telemetry-kpi__value">
              {Math.round(asNum(m.bot_memories)).toLocaleString()}
            </strong>
            <span className="telemetry-kpi__sub">
              {uiText('今日估算 $')}
              {asNum(m.bot_today_cost).toFixed(4)}
            </span>
          </div>
        </div>
      ) : (
        <div className="telemetry-banner__meta">
          <span>{s.message || uiText('等待下一次客户端上报')}</span>
          <span className="push">
            {uiText('最近上报')} {time(s.time)}
          </span>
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
    {
      key: 'key',
      title: uiText('指标键'),
      sortable: true,
      sortValue: (r) => r.key,
      render: (r) => <strong>{fieldLabel(r.key)}</strong>,
    },
    {
      key: 'a',
      title: `${uiText('快照 #')}${ids[0]}`,
      align: 'right',
      sortable: true,
      sortValue: (r) => r.a ?? -Infinity,
      render: (r) => <span className="mono-cell">{r.a == null ? '—' : formatMetricValue(r.key, r.a)}</span>,
    },
    {
      key: 'b',
      title: `${uiText('快照 #')}${ids[1]}`,
      align: 'right',
      sortable: true,
      sortValue: (r) => r.b ?? -Infinity,
      render: (r) => <span className="mono-cell">{r.b == null ? '—' : formatMetricValue(r.key, r.b)}</span>,
    },
    {
      key: 'diff',
      title: uiText('差值 (后者 - 前者)'),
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
    <Dialog title={`${uiText('快照对比 · #')}${ids[0]} vs #${ids[1]}`} className="dialog-compare">
      <div className="stack">
        {!left || !right ? (
          <Empty>{errA || errB || uiText('正在读取两条快照…')}</Empty>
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
                    <span>
                      {uiText('耗时')} {ms(r.elapsed)}
                    </span>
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
              emptyText={uiText('两条快照未包含数值型 metrics 字段')}
              striped
            />
          </>
        )}
      </div>
    </Dialog>
  )
}
