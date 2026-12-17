import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  Check,
  Clock,
  Copy,
  Database,
  Download,
  ExternalLink,
  KeyRound,
  Lock,
  Pause,
  Play,
  RefreshCw,
  RotateCw,
  ScrollText,
  Search,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react'
import { uiText } from '../i18n'
import { Badge, Busy, Empty, bytes, copyText, duration, ms, time, useApp } from '../lib'
import { RuiSelect } from '../rui'
import { boardFetch, downloadBoard } from './client.js'
import { renderAnsiLine, stripAnsi } from '../log-highlight'

const LOG_LEVELS = [
  ['all', '全部'],
  ['error', 'ERROR'],
  ['warn', 'WARN'],
  ['info', 'INFO'],
]

function detectLogLevel(line) {
  if (/\[(ERROR|FATAL|CRITICAL)\]/i.test(line) || /\b(error|failed|panic)\b/i.test(line)) return 'error'
  if (/\[(WARN|WARNING|NOTICE)\]/i.test(line)) return 'warn'
  return 'info'
}

async function readJsonSafe(res) {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`HTTP ${res.status}：服务端返回了非 JSON 响应，请刷新重试`)
  }
}

function formatCreatedAt(raw) {
  if (!raw) return '—'
  const normalized = String(raw).includes('T') ? raw : String(raw).replace(' ', 'T') + 'Z'
  const ts = Date.parse(normalized)
  if (!Number.isFinite(ts)) return String(raw)
  return time(ts, 'full')
}

function ConfirmDialog({ action, busy, onClose, onConfirm }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (action && !el.open) el.showModal()
    if (!action && el.open) el.close()
  }, [action])

  if (!action) return null
  return (
    <dialog
      ref={ref}
      className="vault-confirm-dialog"
      aria-label={action.title}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) onClose()
      }}
    >
      <section>
        <div className="dialog-title">
          <h2>{action.title}</h2>
          <button
            type="button"
            className="icon"
            aria-label={uiText('关闭')}
            disabled={busy}
            onClick={onClose}
          >
            <X />
          </button>
        </div>
        <div className="vault-confirm-body">
          <p>{action.description}</p>
          {action.hint && (
            <div className={'notice' + (action.tone === 'warn' ? ' warn' : '')}>
              <AlertTriangle size={15} />
              <span>{action.hint}</span>
            </div>
          )}
        </div>
        <div className="row actions vault-confirm-actions">
          <button type="button" className="btn compact" disabled={busy} onClick={onClose}>
            {uiText('取消')}
          </button>
          <button
            type="button"
            className={'btn compact ' + (action.tone === 'warn' ? 'vault-btn-danger' : 'primary')}
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? <Busy /> : null}
            <span>{busy ? action.pendingLabel : action.confirmLabel}</span>
          </button>
        </div>
      </section>
    </dialog>
  )
}

function LogsDrawer({ open, onClose }) {
  const { notify, mobile } = useApp()
  const ref = useRef(null)
  const preRef = useRef(null)
  const [lines, setLines] = useState([])
  const [tail, setTail] = useState(200)
  const [level, setLevel] = useState('all')
  const [query, setQuery] = useState('')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [autoScroll, setAutoScroll] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [fetchedAt, setFetchedAt] = useState(null)

  const loadLogs = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true)
      try {
        const res = await boardFetch(`vault/api/logs?tail=${tail}`)
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || uiText('读取日志失败'))
        setLines(json.lines || [])
        setFetchedAt(json.fetchedAt || Date.now())
        setError('')
      } catch (e) {
        setError(e.message || uiText('读取日志失败'))
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [tail],
  )

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  useEffect(() => {
    if (!open) return
    loadLogs(false)
    if (!autoRefresh) return
    const timer = setInterval(() => loadLogs(true), 3000)
    return () => clearInterval(timer)
  }, [open, autoRefresh, loadLogs])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return lines
      .map((raw, idx) => {
        const text = stripAnsi(raw)
        return { idx, raw, text, level: detectLogLevel(text) }
      })
      .filter((item) => (level === 'all' ? true : item.level === level))
      .filter((item) => (q ? item.text.toLowerCase().includes(q) : true))
  }, [lines, level, query])

  const counts = useMemo(() => {
    let errorCount = 0
    let warnCount = 0
    for (const line of lines) {
      const lv = detectLogLevel(stripAnsi(line))
      if (lv === 'error') errorCount++
      else if (lv === 'warn') warnCount++
    }
    return { errorCount, warnCount }
  }, [lines])

  useEffect(() => {
    if (open && autoScroll && preRef.current) {
      preRef.current.scrollTop = preRef.current.scrollHeight
    }
  }, [open, autoScroll, filtered])

  async function copyLogs() {
    const text = filtered.map((item) => item.text).join('\n')
    if (!text) return
    try {
      await copyText(text)
      setCopied(true)
      notify(uiText('已复制当前显示的日志'))
      setTimeout(() => setCopied(false), 1800)
    } catch {
      notify(uiText('复制失败，请手动选择复制'), true)
    }
  }

  if (!open) return null
  return (
    <dialog
      ref={ref}
      className="container-drawer vault-logs-drawer"
      aria-label={uiText('Vaultwarden 容器日志')}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <section>
        <div className="dialog-title">
          <div className="vault-logs-title">
            <ScrollText size={18} />
            <div>
              <h2>{uiText('Vaultwarden 容器日志')}</h2>
              <small>
                {autoRefresh ? uiText('每 3 秒自动刷新') : uiText('自动刷新已暂停')}
                {fetchedAt ? ` · ${time(fetchedAt, 'clock')}` : ''}
              </small>
            </div>
          </div>
          <button type="button" className="icon" aria-label={uiText('关闭')} onClick={onClose}>
            <X />
          </button>
        </div>

        <div className="vault-logs-toolbar">
          <div className="vault-logs-search">
            <Search size={14} />
            <input
              type="search"
              value={query}
              aria-label={uiText('搜索日志')}
              placeholder={mobile ? uiText('搜索日志…') : uiText('搜索关键字（如 login、sync、error）')}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <RuiSelect
            ariaLabel={uiText('日志行数')}
            className="hanami-select-compact"
            value={String(tail)}
            searchable={false}
            options={[100, 200, 500, 1000].map((n) => ({
              value: String(n),
              label: mobile ? `${n}${uiText(' 行')}` : uiText('最近 ') + n + uiText(' 行'),
            }))}
            onChange={(v) => setTail(Number(v))}
          />
        </div>

        <div className="vault-logs-controls">
          <div className="vault-level-pills" role="group" aria-label={uiText('日志级别筛选')}>
            {LOG_LEVELS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={'vault-level-pill' + (level === key ? ' is-active' : '') + (key !== 'all' ? ' is-' + key : '')}
                aria-pressed={level === key}
                onClick={() => setLevel(key)}
              >
                <span>{label}</span>
                {key === 'error' && counts.errorCount > 0 && <b>{counts.errorCount}</b>}
                {key === 'warn' && counts.warnCount > 0 && <b>{counts.warnCount}</b>}
              </button>
            ))}
          </div>
          <div className="vault-logs-actions">
            <button
              type="button"
              className={'btn compact' + (autoRefresh ? ' is-toggled' : '')}
              onClick={() => setAutoRefresh((v) => !v)}
            >
              {autoRefresh ? <Pause size={13} /> : <Play size={13} />}
              <span>{autoRefresh ? uiText('暂停刷新') : uiText('自动刷新')}</span>
            </button>
            <button
              type="button"
              className={'btn compact' + (autoScroll ? ' is-toggled' : '')}
              onClick={() => setAutoScroll((v) => !v)}
            >
              <ArrowDownToLine size={13} />
              <span>{uiText('跟随底部')}</span>
            </button>
            <button type="button" className="btn compact" disabled={!filtered.length} onClick={copyLogs}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? uiText('已复制') : uiText('复制')}</span>
            </button>
            <button
              type="button"
              className="icon"
              title={uiText('立即刷新日志')}
              disabled={loading}
              onClick={() => loadLogs(false)}
            >
              <RefreshCw size={15} className={loading ? 'spin' : ''} />
            </button>
          </div>
        </div>

        {error && <div className="notice warn">{error}</div>}

        <div
          ref={preRef}
          className="vault-log-console"
          tabIndex={0}
          role="log"
          aria-label={uiText('容器日志内容')}
          onScroll={(e) => {
            const el = e.currentTarget
            const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 28
            if (!nearBottom && autoScroll) setAutoScroll(false)
          }}
        >
          {loading && !lines.length ? (
            <div className="vault-log-empty">{uiText('正在读取容器日志…')}</div>
          ) : filtered.length ? (
            filtered.map((item) => (
              <div key={item.idx} className={'vault-log-line is-' + item.level}>
                {renderAnsiLine(item.raw, query.trim(), item.idx)}
              </div>
            ))
          ) : (
            <div className="vault-log-empty">
              {query || level !== 'all' ? uiText('没有符合筛选条件的日志') : uiText('暂无日志输出')}
            </div>
          )}
        </div>

        <div className="vault-logs-footer">
          <span>
            {uiText('显示')} {filtered.length} / {lines.length} {uiText('行')}
          </span>
          <span>{uiText('仅展示运行日志，不含密码库明文内容')}</span>
        </div>
      </section>
    </dialog>
  )
}

export default function VaultBoard() {
  const { notify } = useApp()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [busyAction, setBusyAction] = useState('')
  const [confirmAction, setConfirmAction] = useState(null)
  const [logsOpen, setLogsOpen] = useState(false)

  const load = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true)
    try {
      const res = await boardFetch('vault/api/status')
      const json = await readJsonSafe(res)
      if (!res.ok) throw new Error(json.error || uiText('无法加载密码库状态'))
      setData(json)
      setLoadError('')
    } catch (e) {
      setLoadError(e.message || uiText('无法加载密码库状态'))
    } finally {
      setLoading(false)
      if (manual) setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    load(false)
    const timer = setInterval(() => load(false), 15000)
    return () => clearInterval(timer)
  }, [load])

  const alive = Boolean(data?.health?.alive)
  const containerRunning = Boolean(data?.container?.running)
  const signupsAllowed = Boolean(data?.settings?.signupsAllowed)
  const vaultUrl = data?.url || 'https://vault.richuff.top'

  const statusKey = !data
    ? 'pending'
    : alive && (containerRunning || !data.container?.present)
      ? 'ok'
      : alive || containerRunning
        ? 'degraded'
        : 'down'

  function requestToggleSignups() {
    if (!data?.settings) return
    const next = !signupsAllowed
    setConfirmAction({
      kind: 'signups',
      next,
      tone: next ? 'warn' : 'primary',
      title: next ? uiText('确认开启公开注册？') : uiText('确认关闭公开注册？'),
      description: next
        ? uiText('开启后任何能访问此域名的人都可以注册新账号，仅建议在创建新成员账号期间临时开启。')
        : uiText('关闭后将禁止新用户注册，已有账号登录、同步与插件使用不受影响。'),
      hint: uiText('提交后会更新 .env 并重新应用 Vaultwarden 容器，连接会短暂重连 1–2 秒。'),
      confirmLabel: next ? uiText('确认开启') : uiText('确认关闭'),
      pendingLabel: uiText('正在应用配置…'),
    })
  }

  function requestRestart() {
    setConfirmAction({
      kind: 'restart',
      tone: 'warn',
      title: uiText('确认重启 Vaultwarden 容器？'),
      description: uiText('将向 Docker 发送重启指令，正在进行的同步或 WebSocket 连接会短时中断并自动恢复。'),
      hint: uiText('重启过程不会影响已保存的加密密码库数据。'),
      confirmLabel: uiText('确认重启'),
      pendingLabel: uiText('正在重启容器…'),
    })
  }

  async function executeConfirm() {
    if (!confirmAction) return
    setBusyAction(confirmAction.kind)
    try {
      if (confirmAction.kind === 'signups') {
        const res = await boardFetch('vault/api/signups', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enabled: confirmAction.next }),
        })
        const json = await readJsonSafe(res)
        if (!res.ok) throw new Error(json.error || uiText('切换公开注册失败'))
        notify(confirmAction.next ? uiText('已开启公开注册并应用到容器') : uiText('已关闭公开注册，注册入口已锁定'))
        await load(false)
      } else if (confirmAction.kind === 'restart') {
        const res = await boardFetch('vault/api/restart', { method: 'POST' })
        const json = await readJsonSafe(res)
        if (!res.ok) throw new Error(json.error || uiText('重启容器失败'))
        notify(uiText('已触发 Vaultwarden 容器重启'))
        setTimeout(() => load(false), 2500)
      }
    } catch (e) {
      notify(e.message || uiText('操作失败'), true)
    } finally {
      setConfirmAction(null)
      setBusyAction('')
    }
  }

  async function exportBackup() {
    setBusyAction('backup')
    try {
      const stamp = new Date().toISOString().slice(0, 10)
      await downloadBoard('vault/api/backup', `vaultwarden-backup-${stamp}.tar.gz`)
      notify(uiText('已开始下载密码库数据备份（含 SQLite 与密钥）'))
    } catch (e) {
      notify(e.message || uiText('导出备份失败'), true)
    } finally {
      setBusyAction('')
    }
  }

  return (
    <div className="vault-board">
      {loadError && (
        <div className="notice warn">
          <AlertTriangle size={15} />
          <span>{loadError}</span>
        </div>
      )}

      {data?.settings && signupsAllowed && (
        <div className="notice warn vault-security-banner">
          <div className="vault-security-banner__text">
            <ShieldAlert size={16} />
            <span>
              {uiText('当前公开注册处于开启状态，若主账号已创建完成，建议立即关闭以防止他人注册。')}
            </span>
          </div>
          <button
            type="button"
            className="btn compact"
            disabled={Boolean(busyAction)}
            onClick={requestToggleSignups}
          >
            <Lock size={13} />
            <span>{uiText('立即关闭')}</span>
          </button>
        </div>
      )}

      <section className="panel vault-hero">
        <div className="vault-hero__head">
          <div className="vault-hero__identity">
            <span className="vault-hero__icon" aria-hidden="true">
              <KeyRound size={21} />
            </span>
            <div className="vault-hero__meta">
              <div className="vault-hero__title-row">
                <h2>{uiText('Vaultwarden 密码库')}</h2>
                <Badge status={statusKey} />
                {data?.version && <span className="vault-chip">v{data.version}</span>}
              </div>
              <p className="vault-hero__sub">
                <span>{vaultUrl}</span>
                {data?.container?.image && (
                  <>
                    <span className="vault-sub-extra">·</span>
                    <span className="vault-sub-extra">{data.container.image}</span>
                  </>
                )}
                {data?.checkedAt && (
                  <>
                    <span className="vault-sub-extra">·</span>
                    <span className="vault-sub-extra">
                      {uiText('更新于')} {time(data.checkedAt, 'clock')}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="vault-hero__actions">
            <a
              className="btn compact primary"
              href={vaultUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={14} />
              <span>{uiText('打开密码库')}</span>
            </a>
            <button
              type="button"
              className="btn compact"
              disabled={Boolean(busyAction) || !data?.settings}
              onClick={requestToggleSignups}
            >
              {busyAction === 'signups' ? <Busy /> : signupsAllowed ? <Lock size={14} /> : <Unlock size={14} />}
              <span>{signupsAllowed ? uiText('关闭公开注册') : uiText('开启公开注册')}</span>
            </button>
            <button
              type="button"
              className="btn compact"
              disabled={Boolean(busyAction) || !data?.db?.exists}
              onClick={exportBackup}
            >
              {busyAction === 'backup' ? <Busy /> : <Download size={14} />}
              <span>{uiText('导出备份')}</span>
            </button>
            <button type="button" className="btn compact" onClick={() => setLogsOpen(true)}>
              <ScrollText size={14} />
              <span>{uiText('容器日志')}</span>
            </button>
            <button
              type="button"
              className="btn compact"
              disabled={Boolean(busyAction) || !data?.container?.present}
              onClick={requestRestart}
            >
              {busyAction === 'restart' ? <Busy /> : <RotateCw size={14} />}
              <span>{uiText('重启容器')}</span>
            </button>
            <button
              type="button"
              className="icon vault-hero__refresh"
              title={uiText('刷新状态')}
              aria-label={uiText('刷新状态')}
              disabled={refreshing}
              onClick={() => load(true)}
            >
              <RefreshCw size={16} className={refreshing ? 'spin' : ''} />
            </button>
          </div>
        </div>

        <div className="telemetry-kpis vault-kpis">
          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Activity size={13} />
              {uiText('服务与探活')}
            </span>
            <strong className="telemetry-kpi__value">
              {loading && !data ? uiText('读取中…') : alive ? uiText('在线正常') : uiText('服务异常')}
            </strong>
            <span className="telemetry-kpi__sub">
              {data?.health
                ? `${uiText('探活')} ${ms(data.health.latencyMs)}${data.container?.health ? ' · ' + data.container.health : ''}`
                : '—'}
            </span>
          </div>

          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Clock size={13} />
              {uiText('容器运行时长')}
            </span>
            <strong className="telemetry-kpi__value">
              {data?.container?.uptimeSec != null
                ? duration(data.container.uptimeSec)
                : data?.container?.status || '—'}
            </strong>
            <span className="telemetry-kpi__sub">
              {data?.container?.present
                ? `${uiText('重启')} ${data.container.restartCount} ${uiText('次')}${data.container.id ? ' · ' + data.container.id : ''}`
                : uiText('未检测到容器')}
            </span>
          </div>

          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              {signupsAllowed ? <Unlock size={13} /> : <Lock size={13} />}
              {uiText('安全与注册策略')}
            </span>
            <strong className={'telemetry-kpi__value' + (data?.settings ? (signupsAllowed ? ' is-warn' : ' is-ok') : '')}>
              {data?.settings ? (signupsAllowed ? uiText('公开注册开启') : uiText('公开注册关闭')) : '—'}
            </strong>
            <span className="telemetry-kpi__sub">
              {data?.settings
                ? `WebSocket ${data.settings.websocketEnabled ? uiText('已启用') : uiText('未启用')} · Admin ${data.settings.hasAdminToken ? uiText('已配置') : uiText('未配置')}`
                : uiText('未读取到 .env')}
            </span>
          </div>

          <div className="telemetry-kpi">
            <span className="telemetry-kpi__label">
              <Database size={13} />
              {uiText('密码库存储')}
            </span>
            <strong className="telemetry-kpi__value">
              {data?.db?.exists ? `${data.db.userCount} ${uiText('账户')} · ${data.db.cipherCount} ${uiText('条')}` : '—'}
            </strong>
            <span className="telemetry-kpi__sub">
              {data?.db?.exists
                ? `${bytes(data.db.sizeBytes)} · ${uiText('文件夹')} ${data.db.folderCount} · ${uiText('回收站')} ${data.db.trashedCount}`
                : data?.db?.error || uiText('未发现数据库')}
            </span>
          </div>
        </div>
      </section>

      <section className="panel vault-accounts">
        <div className="section-title vault-section-head">
          <div className="vault-section-title">
            <ShieldCheck size={17} />
            <h2>{uiText('注册账户')}</h2>
          </div>
          <span className="vault-privacy-tag">
            {uiText('端到端加密 · 仅展示元信息，不触碰密文')}
          </span>
        </div>

        {loading && !data ? (
          <Empty>{uiText('正在加载密码库信息…')}</Empty>
        ) : data?.db?.users?.length ? (
          <div className="table-wrap">
            <table className="vault-table">
              <thead>
                <tr>
                  <th>{uiText('电子邮箱')}</th>
                  <th>{uiText('名称')}</th>
                  <th>{uiText('双因素认证')}</th>
                  <th>{uiText('状态')}</th>
                  <th>{uiText('创建时间')}</th>
                </tr>
              </thead>
              <tbody>
                {data.db.users.map((u) => (
                  <tr key={u.email}>
                    <td className="vault-cell-email">{u.email}</td>
                    <td>{u.name || '—'}</td>
                    <td>
                      <span className={'vault-pill ' + (u.twoFactorEnabled ? 'is-ok' : 'is-muted')}>
                        {u.twoFactorEnabled ? uiText('已启用 2FA') : uiText('未启用')}
                      </span>
                    </td>
                    <td>
                      <span className={'vault-pill ' + (u.enabled ? 'is-ok' : 'is-warn')}>
                        {u.enabled ? uiText('正常') : uiText('已禁用')}
                      </span>
                    </td>
                    <td className="vault-cell-time">{formatCreatedAt(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>{uiText('当前尚无注册账户，可点击上方「打开密码库」完成首次注册')}</Empty>
        )}
      </section>

      <ConfirmDialog
        action={confirmAction}
        busy={Boolean(busyAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeConfirm}
      />

      <LogsDrawer open={logsOpen} onClose={() => setLogsOpen(false)} />
    </div>
  )
}
