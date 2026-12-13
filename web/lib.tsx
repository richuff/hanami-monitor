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
  retention: number
  auth: boolean
  allowControl: boolean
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
  events: { id: number; time: number; level: string; content: string }[]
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
  payloadLimit: number
  samples: number
  sampleLimit: number
  points: number
  events: number
  retention: number
  oldest: number | null
  newest: number | null
  sources: StorageSourceRow[]
}
export type Modal =
  | { kind: 'new' | 'alerts' | 'protocol' | 'search' }
  | { kind: 'container'; container: Container }
  | { kind: 'source' | 'edit'; id: string }
  | { kind: 'record'; id: number }
  | { kind: 'compare'; ids: [number, number] }
  | { kind: 'confirm'; title: string; description: string; action: () => Promise<unknown>; danger?: boolean }
export type Page = 'overview' | 'apps' | 'host' | 'systems' | 'records' | 'events' | 'settings'
export const pages: Record<Page, string> = {
  overview: '运行概览',
  apps: '服务导航',
  host: '本机监控',
  systems: '系统管理',
  records: '数据采集',
  events: '事件日志',
  settings: '平台设置',
}
export const statuses = {
  ok: '正常',
  degraded: '告警',
  down: '故障',
  error: '采集失败',
  pending: '待采集',
  paused: '已暂停',
  stale: '已过期',
}
export const triggers: Record<string, string> = {
  setup: '接入检查',
  auto: '定时采集',
  manual: '手动采集',
  control: '操作检查',
  push: '主动推送',
}
export const kinds = {
  host: '本机',
  node: '运行时',
  docker: '容器',
  remote: 'Hanami v1',
  push: '推送',
  http: 'HTTP 连通',
  tcp: 'TCP 端口',
}
export const intervals: Record<number, string> = {
  15: '15 秒',
  30: '30 秒',
  60: '1 分钟',
  300: '5 分钟',
  900: '15 分钟',
  3600: '1 小时',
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
    ? days + ' 天 ' + hrs + ' 小时'
    : hrs
      ? hrs + ' 小时 ' + mins + ' 分钟'
      : mins
        ? mins + ' 分钟'
        : Math.floor(n) + ' 秒'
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

export function entryHref(raw: string) {
  if (!raw) return ''
  try {
    const url = new URL(raw.replace('{host}', window.location.hostname))
    if (!url.username && !url.password && ['http:', 'https:'].includes(url.protocol)) return url.href
  } catch {}
  return ''
}
export function EntryLink({ s }: { s: Source }) {
  const href = entryHref(s.entryUrl)
  return href ? (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer">
      打开系统
      <ArrowUpRight size={15} />
    </a>
  ) : null
}
export async function downloadJSON(path: string, name: string) {
  const payload = await request(path)
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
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
  const result = await res.json()
  if (!res.ok) throw new Error(result.error || '请求失败')
  return result
}
export const errorText = (e: unknown) =>
  e instanceof TypeError ? '无法连接采集服务' : e instanceof Error ? e.message : '请求失败'
export function useData<T>(path: string, refresh?: number, keepPrevious = false) {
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
  }, [path, refresh])
  return state.path === path || keepPrevious ? state : { value: undefined, error: undefined }
}
export function usePref(key: string, initial: boolean) {
  const [value, set] = useState(() =>
    localStorage.getItem(key) == null ? initial : localStorage.getItem(key) === 'true',
  )
  return [
    value,
    (v: boolean) => {
      localStorage.setItem(key, String(v))
      set(v)
    },
  ] as const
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
  dark: boolean
  setDark: (v: boolean) => void
  filter: string
  offline: boolean
  login: () => void
}
export const AppContext = createContext<Context>(null!)
export const useApp = () => useContext(AppContext)
export function useContainers() {
  const { state } = useApp()
  const last = state.sources.find((s) => s.kind === 'docker')?.last
  const { value } = useData<Detail>(last ? 'records/' + last : '')
  return (value?.payload?.data.containers as Container[] | undefined) || []
}
export function SourceIcon({ kind, icon }: { kind: Kind; icon?: string }) {
  return (
    <span className={'source-icon ' + kind}>
      {icon ? (
        <span className="custom-icon">{icon}</span>
      ) : kind === 'tcp' ? (
        <Network />
      ) : kind === 'docker' ? (
        <svg viewBox="0 0 32 28" fill="currentColor" width="26" aria-label="Docker">
          <path d="M2 11h4v4H2zm5 0h4v4H7zm5 0h4v4h-4zm5 0h4v4h-4zM7 6h4v4H7zm5 0h4v4h-4zm0-5h4v4h-4zM1 16h19q3 0 5-2-2-2-1-6 4 1 4 5 2-1 4 1-1 3-6 3Q23 27 12 27 1 26 1 16Z" />
        </svg>
      ) : kind === 'node' ? (
        <svg viewBox="0 0 32 34" width="24" fill="currentColor" aria-label="Node.js">
          <path d="M16 0 31 8.5V25L16 34 1 25V8.5Z" />
          <path fill="#fff" opacity=".23" d="M16 0 31 8.5V25L16 34 1 8.5Z" />
          <path
            d="M12 11v10q0 5-5 1M25 14c0-4-9-4-9 0s9 1 9 6-10 4-10-1"
            stroke="white"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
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
          {link || '查看全部'}
          <ArrowRight size={15} />
        </button>
      ) : (
        children
      )}
    </div>
  )
}
export function StatusList({ sources }: { sources: Source[] }) {
  const { open, state } = useApp()
  return (
    <div className="status-list">
      {sources.map((s) => (
        <button key={s.id} onClick={() => open({ kind: 'source', id: s.id })}>
          <SourceIcon kind={s.kind} icon={s.icon} />
          <span className="name">
            <strong>{s.name}</strong>
            <small>{sourceTitle(s)}</small>
          </span>
          <Badge status={statusOf(s, state.now)} />
          <ChevronRight size={16} className="subtle" />
        </button>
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
      {collecting === (id || '*') ? '采集中…' : '立即采集'}
    </button>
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
  const { open } = useApp()
  if (!rows.length) return <Empty>暂无匹配的采集记录</Empty>
  const columns: SortableColumn<Entry>[] = [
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
      key: 'trigger',
      title: '采集方式',
      sortable: true,
      sortValue: (r) => triggers[r.trigger] || r.trigger,
      render: (r) => triggers[r.trigger] || r.trigger,
    },
    {
      key: 'status',
      title: '状态',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: 'elapsed',
      title: '耗时',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.elapsed,
      render: (r) => <span className="mono-cell">{ms(r.elapsed)}</span>,
    },
    {
      key: 'time',
      title: '采集时间',
      sortable: true,
      sortValue: (r) => r.time,
      render: (r) => <span className="mono-cell">{time(r.time)}</span>,
    },
    {
      key: 'action',
      title: '操作',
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
          查看详情
        </button>
      ),
    },
  ]
  return (
    <RichSortableTable
      columns={columns}
      rows={rows}
      rowKey={(r) => r.id}
      tableClassName="records"
      onRowClick={(r) => open({ kind: 'record', id: r.id })}
      selectedKeys={selectedIds}
      onToggleRow={onToggleId ? (k) => onToggleId(Number(k)) : undefined}
      onToggleAll={onToggleAll}
      checkLabel={(r) => '选择记录 #' + r.id}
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
          <button className="icon" aria-label="关闭" onClick={() => open(null)}>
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
