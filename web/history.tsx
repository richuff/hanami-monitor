import { useState } from 'react'
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  BookOpen,
  Database,
  Download,
  Eraser,
  FileSpreadsheet,
  GitCompareArrows,
  LogOut,
  Moon,
  Sparkles,
  Trash2,
  Wind,
} from 'lucide-react'
import {
  request,
  useApp,
  Empty,
  Table,
  CollectButton,
  SourceIcon,
  statuses,
  triggers,
  kinds,
  bytes,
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
import { RichSortableTable, RuiProgress, RuiSelect, type SortableColumn } from './rui'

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
  const { value, error } = useData<{ rows: Entry[]; total: number }>('records?' + params, state.recent[0]?.id)
  const count = Math.max(1, Math.ceil((value?.total || 0) / 12))
  const rows = value?.rows || []
  const selectedSet = new Set<string | number>(selectedIds)
  const visibleSelected = rows.filter((r) => selectedSet.has(r.id))

  function toggleRow(recordId: number) {
    setSelectedIds((prev) => (prev.includes(recordId) ? prev.filter((x) => x !== recordId) : [...prev, recordId]))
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
      notify('已导出 ' + payload.length + ' 条记录摘要')
    } catch (e) {
      notify(errorText(e), true)
    }
  }
  async function downloadCsv() {
    try {
      const csvParams = new URLSearchParams(params)
      csvParams.set('format', 'csv')
      const res = await fetch('/api/export?' + csvParams, { headers: { 'X-Hanami': '1' } })
      if (!res.ok) throw new Error('CSV 导出失败')
      const text = await res.text()
      const anchor = document.createElement('a')
      anchor.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
      anchor.download = 'hanami-records-' + Date.now() + '.csv'
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(anchor.href), 5000)
      notify('已导出筛选记录 CSV')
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
      notify('已导出选中的 ' + visibleSelected.length + ' 条 JSON')
      return
    }
    const esc = (raw: unknown) => {
      let s = raw == null ? '' : String(raw)
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
    }
    const lines = [
      ['ID', '系统名称', '采集方式', '状态', '耗时(ms)', '采集时间', '消息'].map(esc).join(','),
      ...visibleSelected.map((r) =>
        [r.id, r.name, triggers[r.trigger] || r.trigger, statuses[r.status], r.elapsed, new Date(r.time).toISOString(), r.message]
          .map(esc)
          .join(','),
      ),
    ]
    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }))
    anchor.download = 'hanami-selected-' + Date.now() + '.csv'
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(anchor.href), 5000)
    notify('已导出选中的 ' + visibleSelected.length + ' 条 CSV')
  }
  return (
    <>
      <div className="page-title">
        <h1>数据采集</h1>
        <div className="row wrap">
          <button className="btn" disabled={!value?.total} onClick={download}>
            <Download size={16} />
            导出摘要
          </button>
          <button className="btn" disabled={!value?.total} onClick={downloadCsv}>
            <FileSpreadsheet size={16} />
            导出 CSV
          </button>
          {state.sources.find((s) => s.id === id)?.kind !== 'push' && <CollectButton id={id || undefined} />}
        </div>
      </div>
      <section className="panel">
        <div className="toolbar">
          <input
            type="search"
            aria-label="搜索采集记录"
            placeholder="搜索系统名称或消息"
            maxLength={80}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
              setSelectedIds([])
            }}
          />
          <RuiSelect
            ariaLabel="采集时间范围"
            value={hours}
            searchable={false}
            options={[
              { value: '', label: '全部时间' },
              { value: '1', label: '近 1 小时' },
              { value: '6', label: '近 6 小时' },
              { value: '24', label: '近 24 小时' },
              { value: '168', label: '近 7 天' },
            ]}
            onChange={(v) => {
              setHours(v)
              setPage(1)
              setSelectedIds([])
            }}
          />
          <RuiSelect
            ariaLabel="系统筛选"
            value={id}
            searchable={state.sources.length > 6}
            options={[
              { value: '', label: '全部系统' },
              ...state.sources.map((s) => ({ value: s.id, label: s.name })),
            ]}
            onChange={(v) => {
              setId(v)
              setPage(1)
              setSelectedIds([])
            }}
          />
          <RuiSelect
            ariaLabel="采集方式"
            value={trigger}
            searchable={false}
            options={[
              { value: '', label: '全部方式' },
              ...Object.entries(triggers).map(([k, v]) => ({ value: k, label: v })),
            ]}
            onChange={(v) => {
              setTrigger(v)
              setPage(1)
              setSelectedIds([])
            }}
          />
          <RuiSelect
            ariaLabel="采集状态"
            value={status}
            searchable={false}
            options={[
              { value: '', label: '全部状态' },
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
          <button
            className="link"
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
            重置
          </button>
        </div>
        {visibleSelected.length > 0 && (
          <div className="records-selection">
            <strong>已勾选 {visibleSelected.length} 条</strong>
            <button
              className="btn compact"
              disabled={visibleSelected.length !== 2}
              title={visibleSelected.length === 2 ? '对比两条快照的指标变化' : '请勾选恰好 2 条记录进行对比'}
              onClick={() => {
                const pair = [...visibleSelected].sort((a, b) => a.time - b.time)
                open({ kind: 'compare', ids: [pair[0].id, pair[1].id] })
              }}
            >
              <GitCompareArrows size={15} />
              对比快照 (2 条)
            </button>
            <button className="btn compact" onClick={() => exportSelected('json')}>
              导出选中 JSON
            </button>
            <button className="btn compact" onClick={() => exportSelected('csv')}>
              导出选中 CSV
            </button>
            <button className="link muted push" onClick={() => setSelectedIds([])}>
              取消勾选
            </button>
          </div>
        )}
        {value ? (
          <Table rows={rows} selectedIds={selectedSet} onToggleId={toggleRow} onToggleAll={toggleAll} />
        ) : (
          <Empty>{error || '正在加载…'}</Empty>
        )}
        <div className="panel-foot">
          <span>共 {value?.total ?? '—'} 条记录</span>
          <div className="row">
            <button
              className="icon"
              aria-label="上一页"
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
              aria-label="下一页"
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
          notify(events ? '已导出事件日志' : '已导出配置，不包含令牌')
        } catch (e) {
          notify(errorText(e), true)
        }
      }}
    >
      <Download size={15} />
      {events ? '导出日志' : '导出配置（不含密钥）'}
    </button>
  )
}
export function Events() {
  const { state } = useApp()
  const [warn, setWarn] = useState(false)
  const list = state.events.filter((e) => !warn || e.level === 'warn')
  return (
    <>
      <div className="page-title">
        <h1>事件日志</h1>
        <RuiSelect
          ariaLabel="事件分类"
          className="hanami-select-compact"
          searchable={false}
          value={warn ? 'warn' : 'all'}
          options={[
            { value: 'all', label: '全部事件' },
            { value: 'warn', label: '仅提醒' },
          ]}
          onChange={(v) => setWarn(v === 'warn')}
        />
      </div>
      <section className="panel">
        <Header title="最近 100 条事件">
          <ExportButton events />
        </Header>
        {list.length ? (
          list.map((e) => (
            <div className="event" key={e.id}>
              {e.level === 'warn' ? <AlertCircle className="danger" /> : <CheckCircle2 />}
              <span>{e.content}</span>
              <small>{time(e.time)}</small>
            </div>
          ))
        ) : (
          <Empty>暂无事件</Empty>
        )}
      </section>
    </>
  )
}
function Operations() {
  const {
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
  async function check() {
    try {
      setSecurity(await request<Security>('settings/security'))
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }
  return (
    <section className="panel">
      <Header title="告警与访问安全" />
      <div className="stack">
        <p>
          Webhook {alerts.webhook ? '已启用' : '未启用'}，同类告警冷却 {alerts.cooldown} 秒。内存达到{' '}
          {alerts.memory}% 或 Swap 达到 {alerts.swap}% 时记录提醒。
        </p>
        <div className="row wrap">
          <button className="btn compact" onClick={check}>
            检测外部访问安全
          </button>
          <ExportButton />
        </div>
        <SaveError msg={error} />
        {security && (
          <>
            <div className="notice">
              {[
                security.local ? '仅监听本机' : '监听外部地址',
                security.password ? '已启用管理密码' : '未设置管理密码',
                security.proxy ? '已声明信任代理，需确认上游强制认证' : '未声明信任代理',
                security.apiToken ? '已配置只读 API 令牌' : '未配置只读 API 令牌',
                security.origin ? 'Origin 为 ' + security.origin : '未配置 HANAMI_ORIGIN',
              ].join(' · ')}
            </div>
            {(!security.password || !security.https || security.origin !== location.origin) && (
              <div className="notice warn">
                外部访问建议启用管理密码，通过 HTTPS 反向代理访问，并将 HANAMI_ORIGIN
                设为浏览器使用的完整来源。
              </div>
            )}
            <small>检查当前配置与浏览器来源，无法验证防火墙或代理的实际认证策略。</small>
          </>
        )}
      </div>
    </section>
  )
}
function StorageManager() {
  const { notify, open, refresh } = useApp()
  const [tick, setTick] = useState(0)
  const [busy, setBusy] = useState('')
  const { value: info, error } = useData<StorageInfo>('storage', tick, true)

  async function runAction(kind: 'prune' | 'vacuum' | 'backup') {
    setBusy(kind)
    try {
      if (kind === 'prune') {
        const res = await request<{ removed: number; remaining: number }>('storage/prune', 'POST')
        notify('已清理 ' + res.removed + ' 条过期样本，剩余 ' + res.remaining + ' 条')
        setTick((t) => t + 1)
        await refresh()
      } else if (kind === 'vacuum') {
        const res = await request<{ before: number; after: number }>('storage/vacuum', 'POST')
        const saved = Math.max(0, res.before - res.after)
        notify('VACUUM 压缩完成，释放 ' + bytes(saved))
        setTick((t) => t + 1)
      } else {
        await downloadJSON('storage/backup', 'archive')
        notify('已导出全量归档包（不含任何密钥）')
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
      title: '清空单系统历史',
      description:
        '确定清空「' +
        row.name +
        '」的 ' +
        row.count +
        ' 条历史样本（占用 ' +
        bytes(row.bytes) +
        '）吗？系统本身配置不受影响。',
      action: async () => {
        const res = await request<{ removed: number }>('systems/' + row.id + '/clear', 'POST')
        notify('已清空 ' + res.removed + ' 条样本')
        setTick((t) => t + 1)
        await refresh()
      },
    })
  }

  const columns: SortableColumn<StorageSourceRow>[] = [
    {
      key: 'name',
      title: '系统名称',
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => (
        <span className="with-icon">
          <SourceIcon kind={r.kind} />
          {r.name}
        </span>
      ),
    },
    {
      key: 'kind',
      title: '类型',
      sortable: true,
      sortValue: (r) => kinds[r.kind],
      render: (r) => kinds[r.kind],
    },
    {
      key: 'group',
      title: '分组',
      sortable: true,
      sortValue: (r) => r.group || '',
      render: (r) => r.group || '—',
    },
    {
      key: 'count',
      title: '样本数',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.count,
      render: (r) => <span className="mono-cell">{r.count.toLocaleString()}</span>,
    },
    {
      key: 'bytes',
      title: '快照体积',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.bytes,
      render: (r) => <strong className="mono-cell">{bytes(r.bytes)}</strong>,
    },
    {
      key: 'newest',
      title: '最新样本',
      sortable: true,
      sortValue: (r) => r.newest || 0,
      render: (r) => <span className="mono-cell">{time(r.newest)}</span>,
    },
    {
      key: 'action',
      title: '操作',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          className="link danger"
          disabled={!r.count}
          onClick={() => clearSource(r)}
        >
          <Eraser size={13} />
          清空历史
        </button>
      ),
    },
  ]

  const samplePct = info ? Math.min(100, (info.samples / Math.max(1, info.sampleLimit)) * 100) : 0
  const payloadPct = info ? Math.min(100, (info.payloadBytes / Math.max(1, info.payloadLimit)) * 100) : 0

  return (
    <section className="panel storage-panel">
      <Header title="数据存储与归档管理">
        <div className="row wrap">
          <button className="btn compact" disabled={!!busy} onClick={() => runAction('prune')}>
            <Trash2 size={14} />
            {busy === 'prune' ? '清理中…' : '立即清理过期'}
          </button>
          <button className="btn compact" disabled={!!busy} onClick={() => runAction('vacuum')}>
            <Sparkles size={14} />
            {busy === 'vacuum' ? '压缩中…' : 'VACUUM 压缩'}
          </button>
          <button className="btn compact" disabled={!!busy} onClick={() => runAction('backup')}>
            <Archive size={14} />
            {busy === 'backup' ? '导出中…' : '导出全量归档'}
          </button>
        </div>
      </Header>
      <SaveError msg={error || ''} />
      {info ? (
        <>
          <div className="storage-summary">
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">
                <Database size={14} />
                SQLite 磁盘体积
              </span>
              <strong className="telemetry-kpi__value">{bytes(info.totalBytes)}</strong>
              <span className="telemetry-kpi__sub">
                主库 {bytes(info.dbBytes)} · WAL {bytes(info.walBytes)}
              </span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">总采集样本</span>
              <strong className="telemetry-kpi__value">{info.samples.toLocaleString()}</strong>
              <span className="telemetry-kpi__sub">上限 {info.sampleLimit.toLocaleString()} 条</span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">快照净载荷</span>
              <strong className="telemetry-kpi__value">{bytes(info.payloadBytes)}</strong>
              <span className="telemetry-kpi__sub">上限 {bytes(info.payloadLimit)}</span>
            </div>
            <div className="telemetry-kpi">
              <span className="telemetry-kpi__label">曲线点 / 事件数</span>
              <strong className="telemetry-kpi__value">
                {info.points.toLocaleString()} / {info.events.toLocaleString()}
              </strong>
              <span className="telemetry-kpi__sub">
                保留策略 {info.retention} 天
              </span>
            </div>
          </div>
          <div className="storage-bars">
            <div className="storage-bar-item">
              <div className="storage-bar-item__head">
                <span>样本条数水位</span>
                <span className="mono-cell">
                  {info.samples.toLocaleString()} / {info.sampleLimit.toLocaleString()}
                </span>
              </div>
              <RuiProgress
                percent={samplePct}
                status={samplePct >= 85 ? 'danger' : samplePct >= 65 ? 'warning' : 'default'}
              />
            </div>
            <div className="storage-bar-item">
              <div className="storage-bar-item__head">
                <span>快照载荷水位</span>
                <span className="mono-cell">
                  {bytes(info.payloadBytes)} / {bytes(info.payloadLimit)}
                </span>
              </div>
              <RuiProgress
                percent={payloadPct}
                status={payloadPct >= 85 ? 'danger' : payloadPct >= 65 ? 'warning' : 'default'}
              />
            </div>
          </div>
          <RichSortableTable
            columns={columns}
            rows={info.sources}
            rowKey={(r) => r.id}
            defaultSort={{ key: 'bytes', dir: 'desc' }}
            emptyText="暂无系统存储记录"
            striped
          />
        </>
      ) : (
        <Empty>正在统计数据库占用…</Empty>
      )}
    </section>
  )
}
export function Settings() {
  const { state, dark, setDark, petals, setPetals, refresh, notify, login, open } = useApp()
  const [name, setName] = useState(state.config.name),
    [days, setDays] = useState(state.config.retention),
    [error, setError] = useState('')
  async function save() {
    try {
      await request('settings', 'PUT', { name, retention: days })
      await refresh()
      notify('设置已保存')
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }
  const options = [
    {
      title: '落花动画',
      desc: '全站飘落的樱花花瓣动效，跟随系统的减少动态效果设置。',
      icon: Wind,
      on: petals,
      act: setPetals,
    },
    { title: '深色模式', desc: '仅在此浏览器中生效。', icon: Moon, on: dark, act: setDark },
  ]
  return (
    <>
      <div className="page-title">
        <h1>平台设置</h1>
      </div>
      <div className="split settings">
        <section className="panel">
          <Header title="工作空间" />
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (days < state.config.retention)
                open({
                  kind: 'confirm',
                  title: '缩短保留时间',
                  description: '该设置将立即清理超过 ' + days + ' 天的采集记录，无法撤销。',
                  action: save,
                  danger: true,
                })
              else save()
            }}
          >
            <label>
              管理员显示名称
              <input required maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              采集记录保留时间
              <RuiSelect
                ariaLabel="采集记录保留时间"
                fullWidth
                searchable={false}
                value={String(days)}
                options={[1, 3, 7, 14, 30].map((n) => ({ value: String(n), label: n + ' 天' }))}
                onChange={(v) => setDays(Number(v))}
              />
            </label>
            <div className="notice">
              <Clock3 size={17} />
              最多保存 50,000 条或 256 MiB 快照。资源曲线独立保留 24 小时。
            </div>
            <SaveError msg={error} />
            <button className="btn primary" disabled={!name.trim()}>
              保存设置
            </button>
          </form>
        </section>
        <section className="panel">
          <Header title="显示偏好" />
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
          <div className="panel-foot">
            <button className="link" onClick={() => open({ kind: 'protocol' })}>
              <BookOpen size={16} />
              接入协议
            </button>
            {state.config.auth && (
              <button
                className="link muted"
                onClick={async () => {
                  await request('logout', 'POST')
                  login()
                }}
              >
                <LogOut size={16} />
                退出登录
              </button>
            )}
          </div>
        </section>
        <Operations />
        <StorageManager />
      </div>
    </>
  )
}
