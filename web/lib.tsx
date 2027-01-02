import { uiText, fieldLabel, displayName } from './i18n'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Server,
  Globe2,
  ChevronRight,
  X,
  Check,
  AlertCircle,
  CircleDashed,
  ArrowRight,
  LoaderCircle,
  ArrowUpRight,
  Network,
} from 'lucide-react'
import { RichSortableTable, type SortableColumn } from './rui'

export type Status = 'ok' | 'error' | 'degraded' | 'down'
export type Kind = 'host' | 'docker' | 'node' | 'remote' | 'push' | 'http' | 'tcp'
export const builtIn = (kind: Kind) => ['host', 'node', 'docker'].includes(kind)
export type Container = {
  id: string
  name: string
  image: string
  state: string
  status: string
  ports: string[]
  created: number
  project?: string
  service?: string
  protected: boolean
}
export type Source = {
  id: string
  name: string
  kind: Kind
  url: string
  entryUrl: string
  pinned: boolean
  group: string
  icon: string
  container: string
  tags: string[]
  staleAfter?: number
  enabled: boolean
  interval: number
  secured: boolean
  last: number | null
  time: number | null
  status: Status | null
  elapsed: number
  message: string
  busy: boolean
  checks: { status: Status; time: number }[]
}
export type Entry = {
  metrics?: Record<string, number>
  source: string
  name: string
  id: number
  time: number
  elapsed: number
  status: Status
  message: string
  trigger: string
  kind: Kind
}
export type Report = {
  version: 1
  status: Status
  message: string
  metrics: Record<string, number>
  data: Record<string, unknown>
}
export type Detail = Entry & { payload: Report | null }
export type Point = { time: number; cpu: number; mem: number; disk: number; swap: number | null }
type Storage = { total: number; used: number; percent: number; limited?: boolean }
export type Config = {
  name: string
  retention: 'forever'
  auth: boolean
  allowControl: boolean
  entryHost?: string
  alerts: { webhook: boolean; cooldown: number; memory: number; swap: number }
}
export type State = {
  now: number
  config: Config
  sources: Source[]
  points: Point[]
  point: {
    cpu: number
    memory: Storage
    swap: Storage | null
    diskIO: { read: number | null; write: number | null }
    disk: Storage
    cores: number
    limited: boolean
    network: { receive: number | null; send: number | null }
  }
  today: { n: number; failed: number }
  activity: { ago: number; n: number }[]
  recent: Entry[]
  events: { id: number; time: number; level: string; content: string; sampleId?: number | null }[]
}
export type StorageSourceRow = {
  id: string
  name: string
  kind: Kind
  group: string
  enabled: boolean
  count: number
  bytes: number
  oldest: number | null
  newest: number | null
}
export type StorageInfo = {
  dbBytes: number
  walBytes: number
  totalBytes: number
  payloadBytes: number
  samples: number
  points: number
  events: number
  retention: 'forever'
  oldest: number | null
  newest: number | null
  sources: StorageSourceRow[]
}
export type FileItem = {
  id: string
  name: string
  size: number
  type: string
  time: number
}
export type FilesInfo = {
  files: FileItem[]
  used: number
  limit: number
  fileLimit: number
}
export type ClipboardItem = {
  id: string
  content: string
  device: string
  time: number
  pinned?: number | boolean
  kind?: 'text' | 'image'
  mime?: string
}
export type ClipboardInfo = {
  items: ClipboardItem[]
}
export type Modal =
  | { kind: 'alerts' | 'search' | 'settings' }
  | { kind: 'container'; container: Container }
  | { kind: 'source' | 'edit'; id: string }
  | { kind: 'record'; id: number }
  | { kind: 'compare'; ids: [number, number] }
  | { kind: 'confirm'; title: string; description: string; action: () => Promise<unknown>; danger?: boolean }
export type Page = 'overview' | 'apps' | 'host' | 'systems' | 'records' | 'files' | 'clipboard' | 'collection' | 'events' | 'settings'
export const pages: Record<Page, string> = {
  overview: uiText('运行概览'),
  apps: uiText('综合看板'),
  host: uiText('本机监控'),
  systems: uiText('系统管理'),
  records: uiText('历史记录'),
  files: uiText('文件中转'),
  clipboard: uiText('剪贴板'),
  collection: uiText('采集管理'),
  events: uiText('事件日志'),
  settings: uiText('平台设置'),
}
export const statuses = {
  ok: uiText('正常'),
  degraded: uiText('告警'),
  down: uiText('故障'),
  error: uiText('采集失败'),
  pending: uiText('待采集'),
  paused: uiText('已暂停'),
  stale: uiText('已过期'),
}
export const triggers: Record<string, string> = {
  setup: uiText('接入检查'),
  auto: uiText('定时采集'),
  manual: uiText('手动采集'),
  control: uiText('操作检查'),
  push: uiText('主动推送'),
}
export const kinds = {
  host: uiText('本机'),
  node: uiText('运行时'),
  docker: uiText('容器'),
  remote: 'Hanami v1',
  push: uiText('推送'),
  http: uiText('HTTP 连通'),
  tcp: uiText('TCP 端口'),
}
export const intervals: Record<number, string> = {
  15: uiText('15 秒'),
  30: uiText('30 秒'),
  60: uiText('1 分钟'),
  300: uiText('5 分钟'),
  900: uiText('15 分钟'),
  3600: uiText('1 小时'),
}
export const format = (n: number) => (Number.isFinite(n) ? Number(n.toFixed(n < 10 ? 2 : 1)).toString() : '—')
export const bytes = (n: number | null | undefined) => {
  if (n == null || !Number.isFinite(n)) return '—'
  const sign = n < 0 ? '-' : ''
  let val = Math.abs(n)
  const b = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  let i = 0
  while (val >= 1024 && i < b.length - 1) {
    val /= 1024
    i++
  }
  return sign + format(val) + ' ' + b[i]
}
export function duration(n: number | null | undefined) {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return '—'
  const days = Math.floor(n / 86400),
    hrs = Math.floor(n / 3600) % 24,
    mins = Math.floor(n / 60) % 60
  return days
    ? days + uiText(' 天 ') + hrs + uiText(' 小时')
    : hrs
      ? hrs + uiText(' 小时 ') + mins + uiText(' 分钟')
      : mins
        ? mins + uiText(' 分钟')
        : Math.floor(n) + uiText(' 秒')
}
const z = (n: number) => String(n).padStart(2, '0')
export function time(t: number | null, mode: 'full' | 'short' | 'clock' = 'full') {
  if (!t) return '—'
  const d = new Date(t)
  return (
    (mode === 'full' ? z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' : '') +
    z(d.getHours()) +
    ':' +
    z(d.getMinutes()) +
    (mode === 'short' ? '' : ':' + z(d.getSeconds()))
  )
}
export const ms = (n: number) => (n === 0 ? '<1 ms' : n + ' ms')
export const statusOf = (s: Source, now: number) => {
  if (!s.enabled) return 'paused'
  if (!s.status) return 'pending'
  const limitMs = s.staleAfter && s.staleAfter > 0 ? s.staleAfter * 1000 : s.interval * 1000 + 15000
  return now - (s.time || 0) > limitMs ? 'stale' : s.status
}
export const sourceTitle = (s: Source) => (s.url ? new URL(s.url).host : s.message || kinds[s.kind])

let configuredEntryHost = ''
export function setEntryHost(host?: string) {
  configuredEntryHost = (host || '').trim()
}
export function entryHref(raw: string) {
  if (!raw) return ''
  try {
    const host = configuredEntryHost || window.location.hostname
    const url = new URL(raw.replace('{host}', host))
    if (!url.username && !url.password && ['http:', 'https:'].includes(url.protocol)) return url.href
  } catch {}
  return ''
}
export function EntryLink({ s }: { s: Source }) {
  const href = entryHref(s.entryUrl)
  return href ? (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer">
      {uiText('打开系统')}
      <ArrowUpRight size={15} />
    </a>
  ) : null
}
export async function copyText(text: string) {
  const bridge = (
    window as Window & { HanamiAndroid?: { copyText?: (value: string) => boolean | void } }
  ).HanamiAndroid
  if (bridge?.copyText) {
    try {
      if (bridge.copyText(text) !== false) return
    } catch {
      // Fall back to standard Clipboard API below
    }
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Fallback for non-HTTPS or restricted WebView contexts
    }
  }
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.position = 'fixed'
  ta.style.top = '-9999px'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.focus()
  ta.select()
  ta.setSelectionRange(0, text.length)
  const ok = document.execCommand('copy')
  ta.remove()
  if (!ok) throw new Error(uiText('复制失败，请长按文本手动复制'))
}
export async function downloadJSON(path: string, name: string) {
  // Keep large archives out of the JS heap and allow slow downloads to finish.
  const response = await fetch('/api/' + path, { headers: { 'X-Hanami': '1' } })
  if (response.status === 401) window.dispatchEvent(new Event('unauthorized'))
  if (!response.ok) throw new Error((await response.json()).error || uiText('请求失败'))
  const a = document.createElement('a')
  a.href = URL.createObjectURL(await response.blob())
  a.download = 'hanami-' + name + '-' + Date.now() + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch('/api/' + path, {
    method,
    headers: { 'X-Hanami': '1', 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  })
  if (res.status === 401) window.dispatchEvent(new Event('unauthorized'))
  const text = await res.text()
  let result: { error?: string } | null = null
  try {
    result = text ? JSON.parse(text) : null
  } catch {
    throw new Error(uiText(`服务暂不可用（HTTP ${res.status}），请稍后重试`))
  }
  if (!res.ok) throw new Error(result?.error || uiText('请求失败'))
  return result as T
}
export const errorText = (e: unknown) =>
  e instanceof TypeError ? uiText('无法连接采集服务') : e instanceof Error ? e.message : uiText('请求失败')
export function useData<T>(path: string, refresh?: number, keepPrevious = false) {
  const app = useContext(AppContext)
  const appRefresh = app?.refreshKey ?? 0
  const [state, setState] = useState<{ path: string; value?: T; error?: string }>({ path })
  useEffect(() => {
    let active = true
    if (!path) return
    request<T>(path)
      .then((value) => {
        if (active) setState({ path, value })
      })
      .catch((e) => {
        if (active) setState({ path, error: errorText(e) })
      })
    return () => {
      active = false
    }
  }, [path, refresh, appRefresh])
  return state.path === path || keepPrevious ? state : { value: undefined, error: undefined }
}
export function usePref(key: string, initial: boolean) {
  const [value, set] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw == null ? initial : raw === 'true'
    } catch {
      return initial
    }
  })
  return [
    value,
    (v: boolean) => {
      try {
        localStorage.setItem(key, String(v))
      } catch {
        // ignore storage errors in restricted environments
      }
      set(v)
    },
  ] as const
}
export type SubNavItem = {
  id: string
  label: string
  shortLabel?: string
  group?: string
  iconName?: string
  pinned?: boolean
}
export type SubNavConfig = {
  title: string
  activeId: string
  items: SubNavItem[]
  onSelect: (id: string) => void
  onBack: () => void
  headerActions?: ReactNode
  desktopHeaderActions?: ReactNode
}
export type Context = {
  state: State
  modal: Modal | null
  open: (m: Modal | null) => void
  notify: (text: string, error?: boolean) => void
  refresh: () => Promise<void>
  go: (page: Page, filter?: string) => void
  collect: (id?: string) => Promise<void>
  collecting: string
  minutes: number
  setMinutes: (v: number) => void
  petals: boolean
  setPetals: (v: boolean) => void
  desktopNotify: boolean
  setDesktopNotify: (v: boolean) => void
  dark: boolean
  setDark: (v: boolean) => void
  filter: string
  offline: boolean
  logout: () => Promise<void>
  mobile: boolean
  refreshKey?: number
  setSubNav: (cfg: SubNavConfig | null) => void
}
export const AppContext = createContext<Context>(null!)
export const useApp = () => useContext(AppContext)
export function useContainers() {
  const { state } = useApp()
  const last = state.sources.find((s) => s.kind === 'docker')?.last
  const { value } = useData<Detail>(last ? 'records/' + last : '')
  return (value?.payload?.data.containers as Container[] | undefined) || []
}
const siteIcons = new Map([
  ['ai-bot', 'ai-bot.png'],
  ['traffic-ledger', 'traffic.svg'],
  ['napcat-webui', 'napcat.ico'],
  ['napcat', 'napcat.ico'],
  ['napcat webui', 'napcat.ico'],
  ['postgresql', 'postgres.ico'],
  ['qq bot', 'qq.ico'],
])
export function SourceIcon({
  kind,
  icon,
  name = '',
  id = '',
}: {
  kind: Kind
  icon?: string
  name?: string
  id?: string
}) {
  const file =
    kind === 'node'
      ? 'node.png'
      : kind === 'docker'
        ? 'docker.ico'
        : siteIcons.get(id) || siteIcons.get(name.trim().toLowerCase())
  const [failed, setFailed] = useState('')
  return (
    <span className={'source-icon ' + kind} aria-hidden="true">
      {file && failed !== file ? (
        <img src={'/icons/' + file} alt="" onError={() => setFailed(file)} />
      ) : icon ? (
        <span className="custom-icon">{icon}</span>
      ) : kind === 'tcp' ? (
        <Network />
      ) : kind === 'host' ? (
        <Server />
      ) : (
        <Globe2 />
      )}
    </span>
  )
}
export function Badge({ status }: { status: keyof typeof statuses }) {
  return (
    <span className={'badge ' + status}>
      <i />
      {statuses[status]}
    </span>
  )
}
export function Busy() {
  return <LoaderCircle className="spin" size={17} />
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <CircleDashed size={24} />
      {children}
    </div>
  )
}
export function Header({
  title,
  link,
  page,
  children,
}: {
  title: string
  link?: string
  page?: Page
  children?: ReactNode
}) {
  const { go } = useApp()
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {page ? (
        <button className="link muted" onClick={() => go(page)}>
          {link || uiText('查看全部')}
          <ArrowRight size={15} />
        </button>
      ) : (
        children
      )}
    </div>
  )
}
export function StatusList({ sources, readOnly = false }: { sources: Source[]; readOnly?: boolean }) {
  const Row = readOnly ? 'div' : 'button'
  const { open, state } = useApp()
  return (
    <div className="status-list">
      {sources.map((s) => (
        <Row
          className="status-row"
          key={s.id}
          onClick={readOnly ? undefined : () => open({ kind: 'source', id: s.id })}
        >
          <SourceIcon name={s.name} id={s.id} kind={s.kind} icon={s.icon} />
          <span className="name">
            <strong>{displayName(s)}</strong>
            <small>{sourceTitle(s)}</small>
          </span>
          <Badge status={statusOf(s, state.now)} />
          {!readOnly && <ChevronRight size={16} className="subtle" />}
        </Row>
      ))}
    </div>
  )
}
export function CollectButton({ id, small = false }: { id?: string; small?: boolean }) {
  const { collect, collecting } = useApp()
  return (
    <button className={'btn ' + (small ? 'compact' : '')} disabled={!!collecting} onClick={() => collect(id)}>
      {collecting === (id || '*') ? (
        <Busy />
      ) : (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" />
        </svg>
      )}
      {collecting === (id || '*') ? uiText('采集中…') : id ? uiText('立即采集') : uiText('采集全部')}
    </button>
  )
}
function reading(r: Entry) {
  const m = r.metrics || {}
  if (r.status !== 'ok' && r.message) return r.message
  if (r.source === 'traffic-ledger' && m.proxy_today_mb != null)
    return (
      uiText('今日 ') +
      bytes(m.proxy_today_mb * 1048576) +
      ' · ↓ ' +
      bytes(m.proxy_down_rate_bps) +
      '/s · ↑ ' +
      bytes(m.proxy_up_rate_bps) +
      '/s'
    )
  if (r.source === 'ai-bot' && m.bot_today_requests != null)
    return (
      uiText('今日 ') +
      m.bot_today_requests +
      uiText(' 请求 · ') +
      (m.bot_today_tokens ?? 0).toLocaleString() +
      ' Token · ' +
      (m.bot_today_errors ?? 0) +
      uiText(' 错误')
    )
  if (r.kind === 'host' && m.cpu != null)
    return (
      fieldLabel('CPU') +
      ' ' +
      format(m.cpu) +
      uiText('% · 内存 ') +
      format(m.memory) +
      uiText('% · 磁盘 ') +
      format(m.disk) +
      '%'
    )
  if (r.kind === 'docker' && m.total != null)
    return uiText('运行 ') + m.running + '/' + m.total + uiText(' · 异常 ') + m.unhealthy
  if (r.kind === 'node' && m.rss != null)
    return uiText('常驻 ') + bytes(m.rss) + uiText(' · 堆 ') + bytes(m.heapUsed)
  if (m.status_code != null) return 'HTTP ' + m.status_code
  return (
    r.message ||
    Object.entries(m)
      .slice(0, 3)
      .map(([k, v]) => fieldLabel(k) + ' ' + format(v))
      .join(' · ') ||
    '—'
  )
}
export function Table({
  rows,
  selectedIds,
  onToggleId,
  onToggleAll,
}: {
  rows: Entry[]
  selectedIds?: ReadonlySet<string | number>
  onToggleId?: (id: number) => void
  onToggleAll?: (checked: boolean) => void
}) {
  const { open, mobile } = useApp()
  if (!rows.length) return <Empty>{uiText('暂无匹配的采集记录')}</Empty>
  const columns: SortableColumn<Entry>[] = [
    {
      key: 'name',
      title: uiText('系统名称'),
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => (
        <span className="with-icon">
          <SourceIcon name={r.name} id={r.source} kind={r.kind} />
          <span>
            {displayName(r)}
            {selectedIds && !mobile && <small className="record-reading">{reading(r)}</small>}
          </span>
        </span>
      ),
    },
    ...(!mobile
      ? [
          {
            key: 'trigger',
            title: uiText('采集方式'),
            sortable: true,
            sortValue: (r: Entry) => triggers[r.trigger] || r.trigger,
            render: (r: Entry) => triggers[r.trigger] || r.trigger,
          },
        ]
      : []),
    {
      key: 'status',
      title: uiText('状态'),
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => <Badge status={r.status} />,
    },
    ...(!mobile
      ? [
          {
            key: 'elapsed',
            title: uiText('耗时'),
            align: 'right' as const,
            sortable: true,
            sortValue: (r: Entry) => r.elapsed,
            render: (r: Entry) => <span className="mono-cell">{r.trigger === 'push' ? '—' : ms(r.elapsed)}</span>,
          },
        ]
      : []),
    {
      key: 'time',
      title: uiText('采集时间'),
      sortable: true,
      sortValue: (r) => r.time,
      render: (r) =>
        mobile && selectedIds ? (
          <div className="record-subline">
            <small className="record-reading">{reading(r)}</small>
            <span className="mono-cell">{time(r.time)}</span>
          </div>
        ) : (
          <span className="mono-cell">{time(r.time)}</span>
        ),
    },
    {
      key: 'action',
      title: uiText('操作'),
      align: 'right',
      render: (r) => (
        <button
          type="button"
          className="link"
          onClick={(e) => {
            e.stopPropagation()
            open({ kind: 'record', id: r.id })
          }}
        >
          {uiText('查看详情')}
        </button>
      ),
    },
  ]
  return (
    <RichSortableTable
      columns={columns}
      rows={rows}
      rowKey={(r) => r.id}
      tableClassName={selectedIds ? 'records history-rows' : 'records'}
      onRowClick={(r) => open({ kind: 'record', id: r.id })}
      selectedKeys={selectedIds}
      onToggleRow={onToggleId ? (k) => onToggleId(Number(k)) : undefined}
      onToggleAll={onToggleAll}
      checkLabel={(r) => uiText('选择记录 #') + r.id}
    />
  )
}
export function SaveError({ msg }: { msg: string }) {
  return msg ? (
    <p className="error">
      <AlertCircle size={16} />
      {msg}
    </p>
  ) : null
}
export function Dialog({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { open } = useApp()
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    el.querySelector<HTMLInputElement>('input[data-focus]')?.focus()
    return () => el.close()
  }, [])
  return (
    <dialog
      className={className}
      ref={ref}
      onCancel={() => open(null)}
      aria-label={title}
      onClick={(e) => {
        if (e.target === ref.current) open(null)
      }}
    >
      <section>
        <div className="dialog-title">
          <h2>{title}</h2>
          <button className="icon" aria-label={uiText('关闭')} onClick={() => open(null)}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  )
}
export function Toast({ message }: { message: { text: string; error: boolean } }) {
  return (
    <div className="toast" role="status">
      {message.error ? <AlertCircle /> : <Check />}
      {message.text}
    </div>
  )
}
