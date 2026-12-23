import { uiText } from './i18n'
import { useState } from 'react'
import {
  AlertCircle,
  Archive,
  Bell,
  BellOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Database,
  Download,
  Eraser,
  Eye,
  FileSpreadsheet,
  GitCompareArrows,
  Globe,
  Laptop,
  LogOut,
  Monitor,
  Moon,
  Save,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  RefreshCw,
  RotateCcw,
  Search,
  Wind,
} from 'lucide-react'
import {
  request,
  useApp,
  Empty,
  Table,
  SourceIcon,
  statuses,
  triggers,
  kinds,
  bytes,
  duration,
  time,
  Header,
  useData,
  SaveError,
  errorText,
  type Entry,
  type StorageInfo,
  type StorageSourceRow,
  downloadJSON,
} from './lib'
import { RichSortableTable, RuiSelect, type SortableColumn } from './rui'

function ActionLabel({ full, short }: { full: string; short: string }) {
  return (
    <>
      <span className="action-full">{full}</span>
      <span className="action-short">{short}</span>
    </>
  )
}
export function Records() {
  const { state, filter, notify, open } = useApp()
  const [id, setId] = useState(filter),
    [status, setStatus] = useState(''),
    [trigger, setTrigger] = useState(''),
    [hours, setHours] = useState(''),
    [q, setQ] = useState(''),
    [page, setPage] = useState(1),
    [selectedIds, setSelectedIds] = useState<number[]>([])
  const params = new URLSearchParams({ id, status, trigger, hours, q, page: String(page) })
  const { value, error } = useData<{
    rows: Entry[]
    total: number
    summary?: {
      systems: number
      abnormal: number
      avgMs: number | null
      peakMs: number | null
      lastProblem: number | null
      gap?: { name: string; id: number; time: number; gap: number }
    }
  }>('records?insights=1&' + params, state.recent[0]?.id)
  const summary = value?.summary
  const gap = summary?.gap
  const count = Math.max(1, Math.ceil((value?.total || 0) / 12))
  const rows = value?.rows || []
  const selectedSet = new Set<string | number>(selectedIds)
  const visibleSelected = rows.filter((r) => selectedSet.has(r.id))

  function toggleRow(recordId: number) {
    setSelectedIds((prev) =>
      prev.includes(recordId) ? prev.filter((x) => x !== recordId) : [...prev, recordId],
    )
  }
  function toggleAll(checked: boolean) {
    setSelectedIds(checked ? rows.map((r) => r.id) : [])
  }
  async function download() {
    try {
      const payload = await request<Entry[]>('export?' + params)
      const anchor = document.createElement('a')
      anchor.href = URL.createObjectURL(
        new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      )
      anchor.download = 'hanami-' + Date.now() + '.json'
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(anchor.href), 5000)
      notify(uiText('已导出 ') + payload.length + uiText(' 条记录摘要'))
    } catch (e) {
      notify(errorText(e), true)
    }
  }
  async function downloadCsv() {
    try {
      const csvParams = new URLSearchParams(params)
      csvParams.set('format', 'csv')
      const res = await fetch('/api/export?' + csvParams, { headers: { 'X-Hanami': '1' } })
      if (!res.ok) throw new Error(uiText('CSV 导出失败'))
      const text = await res.text()
      const anchor = document.createElement('a')
      anchor.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
      anchor.download = 'hanami-records-' + Date.now() + '.csv'
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(anchor.href), 5000)
      notify(uiText('已导出筛选记录 CSV'))
    } catch (e) {
      notify(errorText(e), true)
    }
  }
  function exportSelected(format: 'json' | 'csv') {
    if (!visibleSelected.length) return
    if (format === 'json') {
      const anchor = document.createElement('a')
      anchor.href = URL.createObjectURL(
        new Blob([JSON.stringify(visibleSelected, null, 2)], { type: 'application/json' }),
      )
      anchor.download = 'hanami-selected-' + Date.now() + '.json'
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(anchor.href), 5000)
      notify(uiText('已导出选中的 ') + visibleSelected.length + uiText(' 条 JSON'))
      return
    }
    const esc = (raw: unknown) => {
      let s = raw == null ? '' : String(raw)
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
    }
    const lines = [
      [
        'ID',
        uiText('系统名称'),
        uiText('采集方式'),
        uiText('状态'),
        uiText('耗时(ms)'),
        uiText('采集时间'),
        uiText('消息'),
      ]
        .map(esc)
        .join(','),
      ...visibleSelected.map((r) =>
        [
          r.id,
          r.name,
          triggers[r.trigger] || r.trigger,
          statuses[r.status],
          r.elapsed,
          new Date(r.time).toISOString(),
          r.message,
        ]
          .map(esc)
          .join(','),
      ),
    ]
    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(
      new Blob(['\uFEFF' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }),
    )
    anchor.download = 'hanami-selected-' + Date.now() + '.csv'
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(anchor.href), 5000)
    notify(uiText('已导出选中的 ') + visibleSelected.length + uiText(' 条 CSV'))
  }
  return (
    <>
      <div className="page-title">
        <h1>{uiText('历史记录')}</h1>
        <div className="row wrap">
          <button className="btn" disabled={!value?.total} onClick={download}>
            <Download size={16} />
            {uiText('导出摘要')}
          </button>
          <button className="btn" disabled={!value?.total} onClick={downloadCsv}>
            <FileSpreadsheet size={16} />
            {uiText('导出 CSV')}
          </button>
        </div>
      </div>
      <section className="panel">
        <div className="toolbar history-filters">
          <div className="history-search-row">
            <div className="history-search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                aria-label={uiText('搜索采集记录')}
                placeholder={uiText('搜索系统名称或消息')}
                maxLength={80}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setPage(1)
                  setSelectedIds([])
                }}
              />
            </div>
            <button
              type="button"
              className={'icon history-reset' + (id || status || trigger || q || hours ? ' is-active' : '')}
              title={uiText('重置筛选')}
              aria-label={uiText('重置筛选')}
              disabled={!id && !status && !trigger && !q && !hours}
              onClick={() => {
                setId('')
                setStatus('')
                setTrigger('')
                setQ('')
                setHours('')
                setPage(1)
                setSelectedIds([])
              }}
            >
              <RotateCcw size={15} />
            </button>
          </div>
          <div className="history-selects">
            <RuiSelect
              ariaLabel={uiText('采集时间范围')}
              className={hours ? 'is-filtered' : ''}
              value={hours}
              searchable={false}
              options={[
                { value: '', label: uiText('全部时间') },
                { value: '1', label: uiText('近 1 小时') },
                { value: '6', label: uiText('近 6 小时') },
                { value: '24', label: uiText('近 24 小时') },
                { value: '168', label: uiText('近 7 天') },
              ]}
              onChange={(v) => {
                setHours(v)
                setPage(1)
                setSelectedIds([])
              }}
            />
            <RuiSelect
              ariaLabel={uiText('系统筛选')}
              className={id ? 'is-filtered' : ''}
              value={id}
              searchable={state.sources.length > 6}
              options={[
                { value: '', label: uiText('全部系统') },
                ...state.sources.map((s) => ({ value: s.id, label: s.name })),
              ]}
              onChange={(v) => {
                setId(v)
                setPage(1)
                setSelectedIds([])
              }}
            />
            <RuiSelect
              ariaLabel={uiText('采集方式')}
              className={trigger ? 'is-filtered' : ''}
              value={trigger}
              searchable={false}
              options={[
                { value: '', label: uiText('全部方式') },
                ...Object.entries(triggers).map(([k, v]) => ({ value: k, label: v })),
              ]}
              onChange={(v) => {
                setTrigger(v)
                setPage(1)
                setSelectedIds([])
              }}
            />
            <RuiSelect
              ariaLabel={uiText('采集状态')}
              className={status ? 'is-filtered' : ''}
              value={status}
              searchable={false}
              options={[
                { value: '', label: uiText('全部状态') },
                { value: 'abnormal', label: uiText('仅异常') },
                ...Object.entries(statuses)
                  .slice(0, 4)
                  .map(([k, v]) => ({ value: k, label: v })),
              ]}
              onChange={(v) => {
                setStatus(v)
                setPage(1)
                setSelectedIds([])
              }}
            />
          </div>
        </div>
        {summary && value?.total ? (
          <>
            <div className="record-stats">
              <div>
                {uiText('匹配样本 ·')} {summary.systems} {uiText('个系统')}
                <strong>
                  {value.total.toLocaleString()} {uiText('条')}
                </strong>
              </div>
              <div>
                {uiText('样本正常率')}
                <strong>{((100 * (value.total - summary.abnormal)) / value.total).toFixed(2)}%</strong>
              </div>
              <div>
                {uiText('异常样本')}
                <strong className={summary.abnormal ? 'danger' : ''}>
                  {summary.abnormal} {uiText('条')}
                </strong>
              </div>
              <div>
                {uiText('拉取耗时 · 平均 / 最慢')}
                <strong>
                  {summary.avgMs == null ? '—' : summary.avgMs + ' / ' + summary.peakMs + ' ms'}
                </strong>
              </div>
            </div>
            {(gap || summary.lastProblem) && (
              <div className="record-notes">
                {gap && (
                  <span className="record-notes-text">
                    <Clock3 size={14} aria-hidden="true" />
                    <span>
                      {uiText('最长上报间隔 ·')} <strong>{gap.name}</strong> · {duration(gap.gap / 1000)}（
                      {time(gap.time - gap.gap)} {uiText('至')} {time(gap.time)}）
                    </span>
                  </span>
                )}
                <div className="record-notes-actions">
                  {gap && (
                    <button
                      type="button"
                      className="btn compact"
                      onClick={() => open({ kind: 'record', id: gap.id })}
                    >
                      <Eye size={13} />
                      <span>{uiText('查看上报')}</span>
                    </button>
                  )}
                  {summary.lastProblem && (
                    <button
                      type="button"
                      className="btn compact is-warn"
                      onClick={() => open({ kind: 'record', id: summary.lastProblem! })}
                    >
                      <AlertCircle size={13} />
                      <span>{uiText('最近异常快照')}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        ) : null}
        {visibleSelected.length > 0 && (
          <div className="records-selection">
            <strong>
              {uiText('已勾选')} {visibleSelected.length} {uiText('条')}
            </strong>
            <div className="selection-tools mobile-trio">
              <button
                className="btn compact"
                disabled={visibleSelected.length !== 2}
                title={
                  visibleSelected.length === 2
                    ? uiText('对比两条快照的指标变化')
                    : uiText('请勾选恰好 2 条记录进行对比')
                }
                onClick={() => {
                  const pair = [...visibleSelected].sort((a, b) => a.time - b.time)
                  open({ kind: 'compare', ids: [pair[0].id, pair[1].id] })
                }}
              >
                <GitCompareArrows size={15} />
                <ActionLabel full={uiText('对比快照 (2 条)')} short={uiText('对比快照')} />
              </button>
              <button className="btn compact" onClick={() => exportSelected('json')}>
                <ActionLabel full={uiText('导出选中 JSON')} short={uiText('导出 JSON')} />
              </button>
              <button className="btn compact" onClick={() => exportSelected('csv')}>
                <ActionLabel full={uiText('导出选中 CSV')} short={uiText('导出 CSV')} />
              </button>
            </div>
            <button className="link muted push" onClick={() => setSelectedIds([])}>
              {uiText('取消勾选')}
            </button>
          </div>
        )}
        {value ? (
          <Table rows={rows} selectedIds={selectedSet} onToggleId={toggleRow} onToggleAll={toggleAll} />
        ) : (
          <Empty>{error || uiText('正在加载…')}</Empty>
        )}
        <div className="panel-foot">
          <span>
            {uiText('共')} {value?.total ?? '—'} {uiText('条记录')}
          </span>
          <div className="row">
            <button
              className="icon"
              aria-label={uiText('上一页')}
              disabled={page <= 1}
              onClick={() => {
                setPage(page - 1)
                setSelectedIds([])
              }}
            >
              <ChevronLeft />
            </button>
            {page} / {count}
            <button
              className="icon"
              aria-label={uiText('下一页')}
              disabled={page >= count}
              onClick={() => {
                setPage(page + 1)
                setSelectedIds([])
              }}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
function ExportButton({ events = false }: { events?: boolean }) {
  const { notify } = useApp()
  return (
    <button
      className="btn compact"
      onClick={async () => {
        try {
          await downloadJSON(events ? 'events/export' : 'settings/export', events ? 'events' : 'config')
          notify(events ? uiText('已导出事件日志') : uiText('已导出配置，不包含令牌'))
        } catch (e) {
          notify(errorText(e), true)
        }
      }}
    >
      <Download size={15} />
      {events ? uiText('导出日志') : uiText('导出配置（不含密钥）')}
    </button>
  )
}
export function Events() {
  const { state, open } = useApp()
  const [filter, setFilter] = useState('all')
  const [query, search] = useState('')
  const [limit, show] = useState(50)
  const { value, error } = useData<typeof state.events>('events', state.events[0]?.id, true)
  const term = query.trim().toLowerCase()
  const list = (value || state.events).filter(
    (e) =>
      (filter === 'all' || e.level === filter) &&
      (!term || (e.content + ' ' + time(e.time)).toLowerCase().includes(term)),
  )
  return (
    <>
      <div className="page-title wrap">
        <h1>{uiText('事件日志')}</h1>
        <ExportButton events />
      </div>
      <div className="toolbar">
        <input
          type="search"
          aria-label={uiText('搜索事件')}
          placeholder={uiText('搜索系统、操作、原因或快照编号')}
          value={query}
          onChange={(e) => {
            search(e.target.value)
            show(50)
          }}
        />
        <RuiSelect
          ariaLabel={uiText('事件分类')}
          searchable={false}
          value={filter}
          options={[
            { value: 'all', label: uiText('全部事件') },
            { value: 'warn', label: uiText('仅提醒') },
            { value: 'info', label: uiText('仅信息') },
          ]}
          onChange={(v) => {
            setFilter(v)
            show(50)
          }}
        />
      </div>
      <SaveError msg={error || ''} />
      <section className="panel">
        <Header title={uiText('匹配 ') + list.length + uiText(' 条事件')}>
          <small>{uiText('最近 1000 条')}</small>
        </Header>
        {list.length ? (
          list.slice(0, limit).map((e) => (
            <div className="event" key={e.id}>
              {e.level === 'warn' ? <AlertCircle className="danger" /> : <CheckCircle2 />}
              <span>
                {e.content}
                {e.sampleId && (
                  <button
                    className="link event-snapshot"
                    onClick={() => open({ kind: 'record', id: e.sampleId! })}
                  >
                    {uiText('查看快照')}
                  </button>
                )}
              </span>
              <small>{time(e.time)}</small>
            </div>
          ))
        ) : (
          <Empty>{uiText('暂无匹配事件')}</Empty>
        )}
        {limit < list.length && (
          <button className="btn" onClick={() => show(limit + 50)}>
            {uiText('加载更多')}
          </button>
        )}
      </section>
    </>
  )
}
function Operations() {
  const {
    notify,
    state: {
      config: { alerts },
    },
  } = useApp()
  type Security = {
    password: boolean
    origin: string
    https: boolean
    proxy: boolean
    local: boolean
    apiToken: boolean
  }
  const [security, setSecurity] = useState<Security>()
  const [error, setError] = useState('')
  const [testing, setTesting] = useState(false)
  async function check() {
    try {
      setSecurity(await request<Security>('settings/security'))
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }
  return (
    <section className="panel access-settings">
      <Header title={uiText('告警与访问安全')}>
        <div className="access-actions">
          <button className="btn compact" onClick={check}>
            <ShieldCheck size={15} />
            {uiText('检测外部访问安全')}
          </button>
          {alerts.webhook && (
            <button
              className="btn compact"
              type="button"
              disabled={testing}
              onClick={() => {
                setTesting(true)
                void request('alerts/test', 'POST')
                  .then(() => notify(uiText('已发送测试告警推送')))
                  .catch((e) => notify(errorText(e), true))
                  .finally(() => setTesting(false))
              }}
            >
              {testing ? <RefreshCw size={14} className="spin" /> : <Send size={14} />}
              {testing ? uiText('发送中…') : uiText('测试告警推送')}
            </button>
          )}
          <ExportButton />
        </div>
      </Header>
      <div className="stack">
        <dl className="alert-limits">
          <div>
            <dt>{uiText('Webhook 推送')}</dt>
            <dd className={alerts.webhook ? 'is-enabled' : 'is-disabled'}>
              {alerts.webhook ? uiText('已启用') : uiText('未启用')}
            </dd>
          </div>
          <div>
            <dt>{uiText('同类告警冷却')}</dt>
            <dd>
              {alerts.cooldown % 60 === 0
                ? alerts.cooldown / 60 + uiText(' 分钟')
                : alerts.cooldown + uiText(' 秒')}
            </dd>
          </div>
          <div>
            <dt>{uiText('内存告警阈值')}</dt>
            <dd>{alerts.memory}%</dd>
          </div>
          <div>
            <dt>{uiText('Swap 告警阈值')}</dt>
            <dd>{alerts.swap}%</dd>
          </div>
        </dl>
        <SaveError msg={error} />
        {security && (
          <>
            <div className="notice">
              {[
                security.local ? uiText('仅监听本机') : uiText('监听外部地址'),
                security.password ? uiText('已启用管理密码') : uiText('未设置管理密码'),
                security.proxy ? uiText('已声明信任代理，需确认上游强制认证') : uiText('未声明信任代理'),
                security.apiToken ? uiText('已配置只读 API 令牌') : uiText('未配置只读 API 令牌'),
                security.origin ? uiText('Origin 为 ') + security.origin : uiText('未配置 HANAMI_ORIGIN'),
              ].join(' · ')}
            </div>
            {(!security.password || !security.https || security.origin !== location.origin) && (
              <div className="notice warn">
                {uiText(
                  '外部访问建议启用管理密码，通过 HTTPS 反向代理访问，并将 HANAMI_ORIGIN 设为浏览器使用的完整来源。',
                )}
              </div>
            )}
            <small>{uiText('检查当前配置与浏览器来源，无法验证防火墙或代理的实际认证策略。')}</small>
          </>
        )}
        <AlertTargetsManager />
        <SessionsManager />
      </div>
    </section>
  )
}
type AlertTargetItem = {
  key: string
  name: string
  detail: string
  enabled: boolean
  muted: boolean
}
type AlertTargetGroup = {
  kind: string
  title: string
  items: AlertTargetItem[]
}
type AlertTargetsResp = {
  webhook: boolean
  muted: string[]
  groups: AlertTargetGroup[]
}
function AlertTargetsManager() {
  const { notify } = useApp()
  const [data, setData] = useState<AlertTargetsResp | null>(null)
  const [busyKey, setBusyKey] = useState('')
  const { value } = useData<AlertTargetsResp>('alerts/rules', 0, true)
  const current = data || value
  if (!current || !current.groups.length) return null
  const totalCount = current.groups.reduce((sum, g) => sum + g.items.length, 0)
  const mutedCount = current.groups.reduce((sum, g) => sum + g.items.filter((i) => i.muted).length, 0)

  async function toggleMute(item: AlertTargetItem) {
    setBusyKey(item.key)
    try {
      const next = await request<AlertTargetsResp>('alerts/rules', 'PUT', {
        key: item.key,
        muted: !item.muted,
      })
      setData(next)
      notify(item.muted ? uiText('已开启 QQ 告警推送：') + item.name : uiText('已静音（不推送 QQ）：') + item.name)
    } catch (e) {
      notify(errorText(e), true)
    } finally {
      setBusyKey('')
    }
  }

  return (
    <div className="alert-targets-manager">
      <div className="sessions-head">
        <span className="sessions-head__title">
          <strong>{uiText('QQ 告警通知开关')}</strong>
          <span className="badge">
            {totalCount} {uiText('项')}
          </span>
          {mutedCount > 0 && (
            <span className="badge degraded">
              <i />
              {mutedCount} {uiText('已静音')}
            </span>
          )}
        </span>
        <small className="muted">{uiText('静音后仍正常采集，仅不再发送 QQ 提醒')}</small>
      </div>
      <div className="alert-target-groups">
        {current.groups.map((group) => {
          const groupMuted = group.items.filter((i) => i.muted).length
          return (
            <details
              key={group.kind}
              className="alert-target-group"
              open={group.kind === 'system' || groupMuted > 0}
            >
              <summary className="alert-target-group__summary">
                <span className="alert-target-group__title">
                  <strong>{uiText(group.title)}</strong>
                  <span className="badge">{group.items.length}</span>
                  {groupMuted > 0 && (
                    <span className="alert-target-group__muted">
                      {groupMuted} {uiText('静音')}
                    </span>
                  )}
                </span>
              </summary>
              <div className="alert-target-list">
                {group.items.map((item) => (
                  <div className={'alert-target-row' + (item.muted ? ' is-muted' : '')} key={item.key}>
                    <div className="alert-target-row__info">
                      <strong>{item.name}</strong>
                      <small>{item.detail}</small>
                    </div>
                    <button
                      type="button"
                      className={'alert-mute-toggle' + (item.muted ? ' is-muted' : ' is-on')}
                      disabled={busyKey === item.key}
                      aria-pressed={!item.muted}
                      onClick={() => void toggleMute(item)}
                    >
                      {item.muted ? <BellOff size={13} /> : <Bell size={13} />}
                      <span>{item.muted ? uiText('已静音') : uiText('推送中')}</span>
                    </button>
                  </div>
                ))}
              </div>
            </details>
          )
        })}
      </div>
    </div>
  )
}
type SessionRow = { id: string; current: boolean; created: number; expires: number; ua: string; ip: string }
function sessionDevice(ua: string) {
  if (!ua) return { label: uiText('未知设备'), icon: Globe }
  if (/HanamiAndroid|Android/i.test(ua)) return { label: /HanamiAndroid/i.test(ua) ? 'Hanami Android' : 'Android', icon: Smartphone }
  if (/iPhone|iPad/i.test(ua)) return { label: 'iOS', icon: Smartphone }
  if (/Windows/i.test(ua)) return { label: 'Windows', icon: Monitor }
  if (/Mac/i.test(ua)) return { label: 'Mac', icon: Laptop }
  return { label: ua.slice(0, 24), icon: Globe }
}
function SessionsManager() {
  const { notify, open } = useApp()
  const [tick, setTick] = useState(0)
  const [revokingId, setRevokingId] = useState('')
  const { value } = useData<{ sessions: SessionRow[] }>('sessions', tick, true)
  const list = value?.sessions || []
  if (!list.length) return null
  const others = list.filter((s) => !s.current).length
  return (
    <div className="sessions-manager">
      <div className="sessions-head">
        <span className="sessions-head__title">
          <strong>{uiText('在线登录会话')}</strong>
          <span className="badge">{list.length}</span>
        </span>
        {others > 0 && (
          <button
            type="button"
            className="btn compact danger"
            onClick={() =>
              open({
                kind: 'confirm',
                danger: true,
                title: uiText('下线其他设备'),
                description: uiText(`确定强制下线除当前设备外的 ${others} 个会话吗？`),
                action: async () => {
                  const res = await request<{ removed: number }>('sessions/revoke-others', 'POST')
                  notify(uiText(`已下线 ${res.removed} 个会话`))
                  setTick((n) => n + 1)
                },
              })
            }
          >
            <LogOut size={13} />
            {uiText('下线其他设备')}
          </button>
        )}
      </div>
      <div className="host-services sessions-list">
        {list.map((s) => {
          const { label, icon: DevIcon } = sessionDevice(s.ua)
          return (
            <div className="host-service-row is-session" key={s.id}>
              <div className="session-row__lead">
                <span className={'session-device-icon' + (s.current ? ' is-current' : '')}>
                  <DevIcon size={15} />
                </span>
                <div className="host-service-row__info">
                  <strong className="host-row-title">
                    <span>{label}</span>
                    {s.current && (
                      <span className="badge ok session-current-badge">
                        <i />
                        {uiText('当前设备')}
                      </span>
                    )}
                  </strong>
                  <div className="session-meta">
                    <span>{s.ip || '—'}</span>
                    {s.created ? <span>{time(s.created)} {uiText('登录')}</span> : null}
                    <span>
                      {uiText('过期')} {time(s.expires)}
                    </span>
                  </div>
                </div>
              </div>
              {!s.current && (
                <button
                  type="button"
                  className="btn compact danger session-revoke-btn"
                  disabled={revokingId === s.id}
                  onClick={async () => {
                    setRevokingId(s.id)
                    try {
                      await request(`sessions/${s.id}`, 'DELETE')
                      notify(uiText('已下线该会话'))
                      setTick((n) => n + 1)
                    } catch (e) {
                      notify(errorText(e), true)
                    } finally {
                      setRevokingId('')
                    }
                  }}
                >
                  {revokingId === s.id ? uiText('处理中…') : uiText('下线')}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
function StorageManager() {
  const { notify, open, refresh } = useApp()
  const [tick, setTick] = useState(0)
  const [busy, setBusy] = useState('')
  const { value: info, error } = useData<StorageInfo>('storage', tick, true)
  const { value: backupList } = useData<{ backups: { name: string; size: number; time: number }[] }>(
    'storage/backups',
    tick,
    true,
  )

  async function runAction(kind: 'vacuum' | 'backup' | 'autoBackup') {
    setBusy(kind)
    try {
      if (kind === 'vacuum') {
        const res = await request<{ before: number; after: number }>('storage/vacuum', 'POST')
        const saved = Math.max(0, res.before - res.after)
        notify(uiText('VACUUM 压缩完成，释放 ') + bytes(saved))
        setTick((t) => t + 1)
      } else if (kind === 'autoBackup') {
        const res = await request<{ name: string }>('storage/backups/run', 'POST')
        notify(uiText('已生成自动备份：') + res.name)
        setTick((t) => t + 1)
      } else {
        await downloadJSON('storage/backup', 'archive')
        notify(uiText('已导出全量归档包（不含任何密钥）'))
      }
    } catch (e) {
      notify(errorText(e), true)
    } finally {
      setBusy('')
    }
  }

  function clearSource(row: StorageSourceRow) {
    open({
      kind: 'confirm',
      danger: true,
      title: uiText('清空单系统历史'),
      description:
        uiText('确定清空「') +
        row.name +
        uiText('」的 ') +
        row.count +
        uiText(' 条历史样本（占用 ') +
        bytes(row.bytes) +
        uiText('）吗？系统本身配置不受影响。'),
      action: async () => {
        const res = await request<{ removed: number }>('systems/' + row.id + '/clear', 'POST')
        notify(uiText('已清空 ') + res.removed + uiText(' 条样本'))
        setTick((t) => t + 1)
        await refresh()
      },
    })
  }

  const columns: SortableColumn<StorageSourceRow>[] = [
    {
      key: 'name',
      title: uiText('系统名称'),
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => (
        <span className="with-icon">
          <SourceIcon name={r.name} id={r.id} kind={r.kind} />
          {r.name}
        </span>
      ),
    },
    {
      key: 'kind',
      title: uiText('类型'),
      sortable: true,
      sortValue: (r) => kinds[r.kind],
      render: (r) => kinds[r.kind],
    },
    {
      key: 'group',
      title: uiText('分组'),
      sortable: true,
      sortValue: (r) => r.group || '',
      render: (r) => r.group || '—',
    },
    {
      key: 'count',
      title: uiText('样本数'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.count,
      render: (r) => <span className="mono-cell">{r.count.toLocaleString()}</span>,
    },
    {
      key: 'bytes',
      title: uiText('快照体积'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.bytes,
      render: (r) => <strong className="mono-cell">{bytes(r.bytes)}</strong>,
    },
    {
      key: 'newest',
      title: uiText('最新样本'),
      sortable: true,
      sortValue: (r) => r.newest || 0,
      render: (r) => <span className="mono-cell">{time(r.newest)}</span>,
    },
    {
      key: 'action',
      title: uiText('操作'),
      align: 'right',
      render: (r) => (
        <button type="button" className="link danger" disabled={!r.count} onClick={() => clearSource(r)}>
          <Eraser size={13} />
          {uiText('清空历史')}
        </button>
      ),
    },
  ]

  return (
    <section className="panel storage-panel">
      <Header title={uiText('数据存储与归档管理')}>
        <div className="row wrap mobile-trio">
          <button className="btn compact" disabled={!!busy} onClick={() => setTick((n) => n + 1)}>
            <RefreshCw size={14} />
            {uiText('刷新统计')}
          </button>
          <button className="btn compact" disabled={!!busy} onClick={() => runAction('vacuum')}>
            <Sparkles size={14} />
            {busy === 'vacuum' ? (
              uiText('压缩中…')
            ) : (
              <ActionLabel full={uiText('VACUUM 压缩')} short={uiText('压缩数据')} />
            )}
          </button>
          <button className="btn compact" disabled={!!busy} onClick={() => runAction('autoBackup')}>
            <Save size={14} />
            {busy === 'autoBackup' ? uiText('备份中…') : uiText('立即备份')}
          </button>
          <button className="btn compact" disabled={!!busy} onClick={() => runAction('backup')}>
            <Archive size={14} />
            {busy === 'backup' ? (
              uiText('导出中…')
            ) : (
              <ActionLabel full={uiText('导出全量归档')} short={uiText('导出归档')} />
            )}
          </button>
        </div>
      </Header>
      {backupList?.backups?.length ? (
        <div className="retention-hint" style={{ marginBottom: 12, justifyContent: 'space-between' }}>
          <span>
            {uiText('每日自动备份（保留 7 份）：最新 ')}
            <strong>{backupList.backups[0].name}</strong>（{bytes(backupList.backups[0].size)}）
          </span>
          <a
            className="link"
            href={`/api/storage/backups/${encodeURIComponent(backupList.backups[0].name)}`}
          >
            {uiText('下载')}
          </a>
        </div>
      ) : null}
      <SaveError msg={error || ''} />
      {info ? (
        <>
          <div className="storage-summary">
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <Database size={14} />
                {uiText('SQLite 磁盘体积')}
              </span>
              <strong className="telemetry-kpi__value">{bytes(info.totalBytes)}</strong>
              <span className="telemetry-kpi__sub">
                {uiText('主库')} {bytes(info.dbBytes)} · WAL {bytes(info.walBytes)}
              </span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">{uiText('总采集样本')}</span>
              <strong className="telemetry-kpi__value">{info.samples.toLocaleString()}</strong>
              <span className="telemetry-kpi__sub">{uiText('永久保留')}</span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">{uiText('快照净载荷')}</span>
              <strong className="telemetry-kpi__value">{bytes(info.payloadBytes)}</strong>
              <span className="telemetry-kpi__sub">
                {uiText('平均每条')} {bytes(info.samples ? info.payloadBytes / info.samples : 0)}
              </span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">{uiText('曲线点 / 事件数')}</span>
              <strong className="telemetry-kpi__value">
                {info.points.toLocaleString()} / {info.events.toLocaleString()}
              </strong>
              <span className="telemetry-kpi__sub">{uiText('曲线 24 小时 · 最近 1,000 条事件')}</span>
            </div>
          </div>
          <RichSortableTable
            columns={columns}
            rows={info.sources}
            rowKey={(r) => r.id}
            defaultSort={{ key: 'bytes', dir: 'desc' }}
            emptyText={uiText('暂无系统存储记录')}
            striped
          />
        </>
      ) : (
        <Empty>{uiText('正在统计数据库占用…')}</Empty>
      )}
    </section>
  )
}
export function Settings({ inModal = false }: { inModal?: boolean }) {
  const { state, dark, setDark, petals, setPetals, desktopNotify, setDesktopNotify, refresh, notify, logout, mobile } =
    useApp()
  const [name, setName] = useState(state.config.name),
    [error, setError] = useState('')
  async function save() {
    try {
      await request('settings', 'PUT', { name })
      await refresh()
      notify(uiText('设置已保存'))
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }
  const options = [
    {
      title: uiText('落花动画'),
      desc: uiText('跟随系统的减少动态效果设置。'),
      icon: Wind,
      on: petals,
      act: setPetals,
    },
    { title: uiText('深色模式'), desc: uiText('仅在此浏览器中生效。'), icon: Moon, on: dark, act: setDark },
    {
      title: uiText('桌面通知提醒'),
      desc: uiText('系统异常或后台收到新剪贴板时弹出通知。'),
      icon: Bell,
      on: desktopNotify,
      act: setDesktopNotify,
    },
  ]
  return (
    <>
      {!inModal && (
        <div className="page-title">
          <h1>{uiText('平台设置')}</h1>
          {state.config.auth && !mobile && (
            <button className="link muted" onClick={logout}>
              <LogOut size={16} />
              {uiText('退出登录')}
            </button>
          )}
        </div>
      )}
      <div className="settings">
        <section className="panel workspace-settings">
          <Header title={uiText('工作空间')}>
            <button
              form="workspace-preferences"
              type="submit"
              className="btn compact primary"
              disabled={!name.trim()}
            >
              <Save size={15} />
              {uiText('保存设置')}
            </button>
          </Header>
          <form
            id="workspace-preferences"
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              void save()
            }}
          >
            <div className="workspace-fields">
              <label>
                {uiText('管理员显示名称')}
                <input required maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                {uiText('采集记录保留时间')}
                <input readOnly value={uiText('永久保留')} />
              </label>
            </div>
            <div className="retention-hint">
              <Clock3 size={15} />
              {uiText('采集记录和快照不会自动删除。请定期检查磁盘空间并备份。')}
            </div>
            <SaveError msg={error} />
          </form>
        </section>
        <section className="panel display-settings">
          <Header title={uiText('显示偏好')} />
          {options.map(({ title, desc, icon: Icon, on, act }) => (
            <button key={title} role="switch" aria-checked={on} className="setting" onClick={() => act(!on)}>
              <Icon size={18} />
              <span>
                {title}
                <small>{desc}</small>
              </span>
              <i />
            </button>
          ))}
        </section>
        <Operations />
        <StorageManager />
      </div>
      {inModal && state.config.auth && (
        <div className="dialog-settings-foot">
          <button type="button" className="link muted" onClick={logout}>
            <LogOut size={16} />
            {uiText('退出登录')}
          </button>
        </div>
      )}
    </>
  )
}
