import { useState, type FormEvent } from 'react'
import {
  Plus,
  BookOpen,
  Pause,
  Play,
  Settings2,
  ChevronRight,
  Trash2,
  Clipboard,
  Search,
  Download,
  Eraser,
} from 'lucide-react'
import {
  useApp,
  CollectButton,
  SourceIcon,
  Badge,
  Dialog,
  SaveError,
  Empty,
  Busy,
  StatusList,
  request,
  errorText,
  intervals,
  statusOf,
  statuses,
  time,
  ms,
  kinds,
  triggers,
  useData,
  type Source,
  type Status,
  type Detail,
  type Kind,
  EntryLink,
  builtIn,
  useContainers,
} from './lib'
import { Facts } from './host'
import { ContainerDrawer } from './docker'
import { CommandMenu } from './search'
import { CompareRecordsDialog, TelemetryDashboard, type HistoryReading } from './telemetry'
import { RuiSelect } from './rui'

function Manage({ s }: { s: Source }) {
  const { open, refresh, notify } = useApp()
  function toggle() {
    const verb = s.enabled ? '暂停' : '恢复'
    open({
      kind: 'confirm',
      title: verb + '定时采集',
      description:
        '确定' +
        verb +
        '「' +
        s.name +
        '」的定时采集吗？' +
        (s.kind === 'push'
          ? s.enabled
            ? '暂停期间忽略上报。'
            : '等待下一次上报。'
          : s.enabled
            ? '现有记录将保留，仍可手动采集。'
            : '将立即获取一次快照。'),
      action: async () => {
        await request('systems/' + s.id + '/enable', 'POST', { enabled: !s.enabled })
        await refresh()
        notify('已' + verb + '定时采集')
      },
    })
  }
  return (
    <div className="row">
      <button
        className="icon"
        title={s.enabled ? '暂停定时采集' : '恢复定时采集'}
        aria-label={s.enabled ? '暂停定时采集' : '恢复定时采集'}
        onClick={toggle}
      >
        {s.enabled ? <Pause /> : <Play />}
      </button>
      <button
        className="icon"
        title="编辑系统"
        aria-label="编辑系统"
        onClick={() => open({ kind: 'edit', id: s.id })}
      >
        <Settings2 />
      </button>
      {s.kind !== 'push' ? <CollectButton small id={s.id} /> : null}
    </div>
  )
}
export function Systems() {
  const { state, open, refresh, notify } = useApp()
  const [q, setQ] = useState(''),
    [filter, setFilter] = useState(''),
    [group, setGroup] = useState(''),
    [checked, select] = useState<string[]>([])
  const groups = [...new Set(state.sources.map((s) => s.group).filter(Boolean))]
  const list = state.sources.filter(
    (s) =>
      [s.name, s.url, s.entryUrl, s.kind, s.group, ...s.tags]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (!group || s.group === group) &&
      (!filter || statusOf(s, state.now) === filter),
  )
  const selected = list.filter((s) => checked.includes(s.id))
  function batch(action: 'pause' | 'resume' | 'collect' | 'delete') {
    const title = { pause: '批量暂停', resume: '批量恢复', collect: '立即采集', delete: '批量删除' }[action]
    const targets = selected.filter((s) =>
      action === 'collect'
        ? s.kind !== 'push'
        : action === 'delete'
          ? !builtIn(s.kind)
          : s.enabled === (action === 'pause'),
    )
    open({
      kind: 'confirm',
      danger: action === 'delete',
      title,
      description:
        '对 ' +
        targets.length +
        ' 个系统执行「' +
        title +
        '」？' +
        targets.map((s) => s.name).join('、') +
        (action === 'delete' ? '。此操作会同时删除历史样本且无法撤销。' : '') +
        (targets.length < selected.length ? ' 其余已符合目标状态、不可删除或无需拉取，已跳过。' : ''),
      action: async () => {
        const result = await request<{ count: number; failed: number }>('systems/batch', 'POST', {
          ids: targets.map((s) => s.id),
          action,
        })
        select([])
        await refresh()
        notify(
          (action === 'delete' ? '已删除 ' : '已处理 ') +
            result.count +
            ' 个系统' +
            (result.failed ? '，' + result.failed + ' 个采集失败' : ''),
          !!result.failed,
        )
      },
    })
  }
  return (
    <>
      <div className="page-title">
        <h1>系统管理</h1>
        <div className="row">
          <button className="btn" onClick={() => open({ kind: 'protocol' })}>
            <BookOpen size={16} />
            接入协议
          </button>
          <button className="btn primary" onClick={() => open({ kind: 'new' })}>
            <Plus size={16} />
            接入系统
          </button>
        </div>
      </div>
      <div className="toolbar">
        <div className="input-icon">
          <Search size={17} />
          <input
            placeholder="搜索系统或地址"
            aria-label="搜索系统或地址"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              select([])
            }}
          />
        </div>
        <RuiSelect
          ariaLabel="按分组筛选"
          value={group}
          searchable={false}
          options={[{ value: '', label: '全部分组' }, ...groups.map((g) => ({ value: g, label: g }))]}
          onChange={(v) => {
            setGroup(v)
            select([])
          }}
        />
        <RuiSelect
          ariaLabel="按状态筛选"
          value={filter}
          searchable={false}
          options={[
            { value: '', label: '全部状态' },
            ...Object.entries(statuses).map(([k, label]) => ({ value: k, label })),
          ]}
          onChange={(v) => {
            setFilter(v)
            select([])
          }}
        />
        <label className="row check">
          <input
            type="checkbox"
            disabled={!list.length}
            checked={!!list.length && selected.length === list.length}
            onChange={(e) => select(e.target.checked ? list.map((s) => s.id) : [])}
          />
          全选当前 {list.length} 项
        </label>
        {selected.length > 0 && (
          <div className="row wrap batch">
            <strong>已选 {selected.length}</strong>
            <button
              className="btn compact"
              disabled={!selected.some((s) => s.enabled)}
              onClick={() => batch('pause')}
            >
              批量暂停
            </button>
            <button
              className="btn compact"
              disabled={!selected.some((s) => !s.enabled)}
              onClick={() => batch('resume')}
            >
              批量恢复
            </button>
            <button
              className="btn compact"
              disabled={!selected.some((s) => s.kind !== 'push')}
              onClick={() => batch('collect')}
            >
              批量采集
            </button>
            <button
              className="btn compact"
              disabled={!selected.some((s) => !builtIn(s.kind))}
              onClick={() => batch('delete')}
            >
              批量删除
            </button>
          </div>
        )}
      </div>
      {list.length ? (
        <div className="system-grid">
          {list.map((s) => (
            <article className="panel system" key={s.id}>
              <div className="row check">
                <input
                  type="checkbox"
                  aria-label={'选择 ' + s.name}
                  checked={checked.includes(s.id)}
                  onChange={(e) =>
                    select(e.target.checked ? [...checked, s.id] : checked.filter((id) => id !== s.id))
                  }
                />
                <button className="sys-title" onClick={() => open({ kind: 'source', id: s.id })}>
                  <SourceIcon kind={s.kind} icon={s.icon} />
                  <strong>{s.name}</strong>
                  <Badge status={statusOf(s, state.now)} />
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="system-meta">
                <small title={[s.group, ...s.tags].join(' · ')}>
                  {[s.group, kinds[s.kind], ...s.tags.map((t) => '#' + t)].filter(Boolean).join(' · ')}
                </small>
                <EntryLink s={s} />
              </div>
              <p title={s.url || s.message}>{s.url || s.message || kinds[s.kind]}</p>
              <dl>
                <div>
                  <dt>采集周期</dt>
                  <dd>{intervals[s.interval]}</dd>
                </div>
                <div>
                  <dt>最近采集</dt>
                  <dd>{time(s.time, 'clock')}</dd>
                </div>
                <div>
                  <dt>耗时</dt>
                  <dd>{s.time ? ms(s.elapsed) : '—'}</dd>
                </div>
              </dl>
              <div className="checks" aria-label="最近状态，右侧最新">
                {Array.from({ length: 30 }, (_, i) => {
                  const item = s.checks[i - 30 + s.checks.length]
                  return (
                    <i
                      key={i}
                      className={item?.status}
                      title={item ? time(item.time) + ' · ' + statuses[item.status] : '暂无记录'}
                    />
                  )
                })}
              </div>
              <div className="check-note">
                <small>最近 {s.checks.length} 次</small>
                <small>
                  {s.checks.length
                    ? '正常率 ' +
                      Math.round((100 * s.checks.filter((c) => c.status === 'ok').length) / s.checks.length) +
                      '%'
                    : '暂无数据'}
                </small>
              </div>
              <footer>
                <button className="link muted" onClick={() => open({ kind: 'source', id: s.id })}>
                  系统详情
                </button>
                <Manage s={s} />
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <Empty>未找到匹配的系统</Empty>
      )}
    </>
  )
}

function Edit({ s }: { s?: Source }) {
  const { open, refresh, notify, state } = useApp()
  const containers = useContainers()
  const [kind, setKind] = useState<Kind>(s?.kind || 'remote')
  const [entryUrl, setEntry] = useState(s?.entryUrl || ''),
    [pinned, setPinned] = useState(s?.pinned || false),
    [group, setGroup] = useState(s?.group || ''),
    [tags, setTags] = useState(s?.tags.join(', ') || ''),
    [container, setContainer] = useState(s?.container || ''),
    [icon, setIcon] = useState(s?.icon || '')
  const [name, setName] = useState(s?.name || ''),
    [url, setUrl] = useState(s?.url || ''),
    [interval, setInterval] = useState(s?.interval || 60),
    [staleAfter, setStaleAfter] = useState(s?.staleAfter ?? 0),
    [token, setToken] = useState('')
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [clear, setClear] = useState(false)
  const remote = kind === 'remote'
  const pull = remote || kind === 'http' || kind === 'tcp'
  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await request<{ result: { status: Status; message: string } | null }>(
        s ? 'systems/' + s.id : 'systems',
        s ? 'PUT' : 'POST',
        {
          name,
          kind,
          url,
          interval,
          token: remote ? (clear ? '' : token || undefined) : undefined,
          entryUrl,
          pinned,
          group,
          container,
          icon,
          staleAfter,
          tags: tags
            .split(/[,，]/)
            .map((t) => t.trim())
            .filter(Boolean),
        },
      )
      await refresh()
      open(null)
      if (result.result?.status === 'error') notify('已保存，采集失败：' + result.result.message, true)
      else notify(s ? '配置已更新' : '系统已接入')
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  function remove() {
    if (!s) return
    open({
      kind: 'confirm',
      danger: true,
      title: '删除系统',
      description: '将永久删除「' + s.name + '」及其全部采集记录。此操作无法撤销。',
      action: async () => {
        await request('systems/' + s.id, 'DELETE')
        await refresh()
        notify('系统已删除')
      },
    })
  }
  return (
    <Dialog title={s ? '编辑系统' : '接入系统'} className="source-editor">
      <form className="stack" onSubmit={save}>
        <div className="form-pair">
          <label>
            系统名称
            <input
              required
              data-focus
              maxLength={40}
              value={name}
              placeholder="例如：订单服务"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            采集类型
            <RuiSelect
              ariaLabel="采集类型"
              fullWidth
              disabled={!!s}
              searchable={false}
              value={kind}
              options={(s ? [s.kind] : (['remote', 'http', 'tcp'] as const)).map((k) => ({
                value: k,
                label: kinds[k],
              }))}
              onChange={(v) => {
                setKind(v as Kind)
                setToken('')
              }}
            />
          </label>
        </div>
        {pull && (
          <label>
            采集接口地址
            <input
              required
              type="url"
              maxLength={512}
              value={url}
              placeholder={
                remote
                  ? 'https://api.example.com/api/hanami/v1/snapshot'
                  : kind === 'http'
                    ? 'http://127.0.0.1:6099'
                    : 'tcp://127.0.0.1:5432'
              }
              onChange={(e) => setUrl(e.target.value)}
            />
            <small>
              {remote
                ? 'GET 请求，返回 Hanami v1 JSON。'
                : kind === 'http'
                  ? '检查状态码，不跟随跳转。'
                  : '仅建立 TCP 连接，不发送数据。'}
              内网、HTTP 和 TCP 需在服务端放行。
            </small>
          </label>
        )}
        {remote && (
          <>
            <label>
              Bearer 令牌（可选）
              <input
                type="password"
                autoComplete="new-password"
                disabled={clear}
                placeholder={s?.secured ? '已加密保存，留空不修改' : '仅填写令牌值'}
                value={token}
                maxLength={1024}
                onChange={(e) => setToken(e.target.value)}
              />
            </label>
            {s?.secured && (
              <label className="check">
                <input type="checkbox" checked={clear} onChange={(e) => setClear(e.target.checked)} />
                清除已保存的令牌
              </label>
            )}
          </>
        )}
        <div className="form-pair">
          <label>
            定时采集周期
            <RuiSelect
              ariaLabel="定时采集周期"
              fullWidth
              searchable={false}
              value={String(interval)}
              options={Object.entries(intervals).map(([k, v]) => ({ value: k, label: '每 ' + v }))}
              onChange={(v) => setInterval(Number(v))}
            />
          </label>
          <label>
            系统分组
            <input
              list="system-groups"
              value={group}
              maxLength={32}
              onChange={(e) => setGroup(e.target.value)}
              placeholder="例如 AI Bot"
            />
            <datalist id="system-groups">
              {[...new Set(state.sources.map((v) => v.group).filter(Boolean))].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </datalist>
          </label>
        </div>
        {s?.kind === 'push' && (
          <label>
            上报超时告警阈值（秒）
            <input
              type="number"
              min={0}
              max={86400}
              step={1}
              value={staleAfter}
              onChange={(e) => setStaleAfter(Math.max(0, Math.min(86400, Number(e.target.value) || 0)))}
            />
            <small>填 0 表示自动（期望周期 + 15 秒）；自定义范围 30–86400 秒，超时后标记为「已过期」并触发提醒。</small>
          </label>
        )}
        <label>
          系统入口
          <input
            value={entryUrl}
            maxLength={1024}
            placeholder="http://{host}:8000"
            onChange={(e) => {
              setEntry(e.target.value)
              if (!e.target.value.trim()) setPinned(false)
            }}
          />
          <small>{'{host}'} 会替换为当前浏览器的主机名。请勿在地址中填写密钥。</small>
        </label>
        <label className="check">
          <input
            type="checkbox"
            disabled={!entryUrl.trim()}
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
          />
          置顶到概览快捷栏
        </label>
        <div className="form-pair">
          <label>
            关联容器
            <input
              list="container-names"
              maxLength={128}
              value={container}
              placeholder="容器名或项目/服务"
              onChange={(e) => setContainer(e.target.value)}
            />
            <datalist id="container-names">
              {containers.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.project && c.project + '/' + c.service}
                </option>
              ))}
            </datalist>
          </label>
          <label>
            标签
            <input value={tags} placeholder="逗号分隔" onChange={(e) => setTags(e.target.value)} />
          </label>
          <label>
            图标
            <input
              value={icon}
              maxLength={12}
              placeholder="表情或简称"
              onChange={(e) => setIcon(e.target.value)}
            />
          </label>
        </div>
        <SaveError msg={error} />
        <div className="actions">
          {(pull || s?.kind === 'push') && s && (
            <button disabled={busy} className="link danger" type="button" onClick={remove}>
              <Trash2 size={16} />
              删除系统
            </button>
          )}
          <button type="button" className="btn push" disabled={busy} onClick={() => open(null)}>
            取消
          </button>
          <button className="btn primary" disabled={busy}>
            {busy && <Busy />}
            {busy ? '正在保存…' : s ? '保存配置' : '保存并采集'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
const sample = {
  version: 1,
  status: 'ok',
  message: '服务正常',
  metrics: { requests: 128, latency_ms: 16 },
  data: { region: 'shanghai' },
}
function Json({ value }: { value: unknown }) {
  const { notify } = useApp()
  const [copied, setCopied] = useState(false)
  const text = JSON.stringify(value, null, 2)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      notify('复制失败，请手动选择文本', true)
    }
  }
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    a.download = 'hanami-snapshot-' + Date.now() + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
  }
  return (
    <div className="json">
      <div>
        JSON
        <span className="row">
          <button className="link muted" onClick={download}>
            <Download size={14} />
            下载
          </button>
          <button className="link muted" onClick={copy}>
            <Clipboard size={14} />
            {copied ? '已复制' : '复制'}
          </button>
        </span>
      </div>
      <pre>{text}</pre>
    </div>
  )
}
function Protocol() {
  const { open } = useApp()
  return (
    <Dialog title="Hanami v1 接入协议">
      <div className="stack">
        <p>
          提供一个支持 GET 的 HTTPS 地址，返回 HTTP 200 和 application/json。可用 Authorization: Bearer
          验证来源。
        </p>
        <Json value={sample} />
        <p>
          必填 version 为数字 1。status 可取 ok（正常）、degraded（告警）、down（故障）。可选 metrics
          为数值字典，data 为自定义对象，message 最多 240 字。
        </p>
        <p>仅支持 IPv4，不跟随跳转。响应限 256 KiB，超时 8 秒。请勿返回密钥或个人隐私。</p>
        <div className="actions">
          <button className="btn primary push" onClick={() => open({ kind: 'new' })}>
            接入系统
          </button>
        </div>
      </div>
    </Dialog>
  )
}
type Reading = { time: number; elapsed: number; status: Status; metrics: Record<string, number> }
function MetricChart({ s }: { s: Source }) {
  const { value: history } = useData<Reading[]>('systems/' + s.id + '/history', s.last || 0)
  const [key, select] = useState('')
  const [hover, setHover] = useState<number | null>(null)
  if (!history?.length) return null
  const fields = [...new Set(history.flatMap((h) => Object.keys(h.metrics)))]
  const vals = history.map((h) => (key ? h.metrics[key] : h.elapsed))
  const low = Math.min(0, ...vals.filter(Number.isFinite)),
    high = Math.max(0, ...vals.filter(Number.isFinite))
  const span = high - low || 1
  const shown = Math.min(hover ?? history.length - 1, history.length - 1)
  return (
    <div className="metric-chart">
      <div className="row">
        <RuiSelect
          ariaLabel="监控指标"
          className="hanami-select-compact"
          value={key}
          searchable={fields.length > 6}
          options={[{ value: '', label: '采集耗时 (ms)' }, ...fields.map((f) => ({ value: f, label: f }))]}
          onChange={(v) => select(v)}
        />
        <small className="push">{time(history[shown].time, 'clock')}</small>
        <strong>{vals[shown] ?? '—'}</strong>
      </div>
      <div className="columns" onPointerLeave={() => setHover(null)}>
        {history.map((h, i) => {
          const v = vals[i],
            valid = Number.isFinite(v)
          return (
            <span
              key={i}
              className={h.status}
              onPointerEnter={() => setHover(i)}
              title={time(h.time) + ' · ' + statuses[h.status] + ' · ' + (v ?? '—')}
            >
              <i
                style={{
                  bottom: valid ? ((Math.min(0, v) - low) * 94) / span + '%' : '0%',
                  height: valid ? Math.max(3, (Math.abs(v) * 94) / span) + '%' : '2px',
                }}
              />
            </span>
          )
        })}
      </div>
      <div className="check-note">
        <small>最近 {history.length} 次采集</small>
        <small>右侧最新</small>
      </div>
    </div>
  )
}
function SourceDetail({ s }: { s: Source }) {
  const { state, go, open, refresh, notify } = useApp()
  const [sampleLimit, setSampleLimit] = useState(60)
  const { value: latest } = useData<Detail>(s.last ? 'records/' + s.last : '', s.last || 0, true)
  const { value: history } = useData<HistoryReading[]>(
    s.last ? 'systems/' + s.id + '/history?limit=' + sampleLimit : '',
    s.last || 0,
    true,
  )
  function clearHistory() {
    open({
      kind: 'confirm',
      danger: true,
      title: '清空历史样本',
      description: '确定清空「' + s.name + '」的全部历史采样快照吗？系统本身的配置将被保留，此操作不可撤销。',
      action: async () => {
        const res = await request<{ removed: number }>('systems/' + s.id + '/clear', 'POST')
        await refresh()
        notify('已清空 ' + res.removed + ' 条历史样本')
      },
    })
  }
  return (
    <Dialog title="系统详情" className="dialog-wide">
      <div className="stack">
        <div className="sys-title">
          <SourceIcon kind={s.kind} icon={s.icon} />
          <strong>{s.name}</strong>
          <Badge status={statusOf(s, state.now)} />
          <EntryLink s={s} />
        </div>
        <Facts
          rows={{
            类型: kinds[s.kind],
            ...(s.group && { 分组: s.group }),
            ...(s.tags.length ? { 标签: s.tags.join(' · ') } : {}),
            ...(s.container && { 关联容器: s.container }),
            ...(s.url && { 采集接口: s.url }),
            定时采集: s.enabled ? '每 ' + intervals[s.interval] : '已暂停',
            ...(s.kind === 'push'
              ? { 超时告警阈值: s.staleAfter && s.staleAfter > 0 ? s.staleAfter + ' 秒' : '自动（周期 + 15 秒）' }
              : {}),
            最近采集: time(s.time),
            耗时: s.time ? ms(s.elapsed) : '—',
            ...(s.kind === 'remote' ? { 令牌: s.secured ? '已配置' : '未配置' } : {}),
          }}
        />
        {s.last && (
          <>
            <TelemetryDashboard
              payload={latest?.payload}
              history={history}
              sampleLimit={sampleLimit}
              onSampleLimitChange={setSampleLimit}
            />
            <MetricChart s={s} />
            <Snapshot id={s.last} />
          </>
        )}
        <div className="row wrap">
          <button className="link" onClick={() => go('records', s.id)}>
            采集历史
          </button>
          {builtIn(s.kind) && (
            <button className="link" onClick={() => go('host', s.id)}>
              本机监控
            </button>
          )}
          {s.last && (
            <button className="link danger" onClick={clearHistory}>
              <Eraser size={14} />
              清空历史样本
            </button>
          )}
          <div className="push">
            <Manage s={s} />
          </div>
        </div>
      </div>
    </Dialog>
  )
}
function Snapshot({ id, full = false }: { id: number; full?: boolean }) {
  const { value: r, error } = useData<Detail>('records/' + id)
  if (!r) return <Empty>{error || '正在读取…'}</Empty>
  return (
    <>
      {full && (
        <>
          <div className="sys-title">
            <SourceIcon kind={r.kind} />
            <strong>{r.name}</strong>
            <Badge status={r.status} />
          </div>
          <Facts
            rows={{
              时间: new Date(r.time).toLocaleString(),
              采集方式: triggers[r.trigger],
              请求耗时: ms(r.elapsed),
              记录编号: '#' + r.id,
            }}
          />
        </>
      )}
      {r.message && <div className={r.status === 'ok' ? 'notice' : 'notice warn'}>{r.message}</div>}
      {full && r.payload && <TelemetryDashboard payload={r.payload} />}
      {r.payload && (
        <details>
          <summary>原始快照</summary>
          <Json value={r.payload} />
        </details>
      )}
    </>
  )
}
function Confirm({
  action,
  description,
  title,
  danger,
}: {
  action: () => Promise<unknown>
  description: string
  title: string
  danger?: boolean
}) {
  const { open } = useApp()
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  return (
    <Dialog title={title}>
      <div className="stack">
        <p>{description}</p>
        <SaveError msg={error} />
        <div className="actions">
          <button className="btn push" disabled={busy} onClick={() => open(null)}>
            取消
          </button>
          <button
            className={'btn primary ' + (danger ? 'dangerous' : '')}
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await action()
                open(null)
              } catch (e) {
                setError(errorText(e))
                setBusy(false)
              }
            }}
          >
            {busy && <Busy />}确认
          </button>
        </div>
      </div>
    </Dialog>
  )
}
export function Modals() {
  const { modal: m, state, go } = useApp()
  if (!m) return null
  if (m.kind === 'search') return <CommandMenu />
  if (m.kind === 'container') return <ContainerDrawer c={m.container} />
  if (m.kind === 'alerts') {
    const alerts = state.sources.filter((s) => !['ok', 'paused'].includes(statusOf(s, state.now)))
    return (
      <Dialog title="状态提醒">
        {alerts.length ? <StatusList sources={alerts} /> : <Empty>当前没有异常系统</Empty>}
        <div className="actions">
          <button className="link push" onClick={() => go('events')}>
            查看事件日志
            <ChevronRight size={14} />
          </button>
        </div>
      </Dialog>
    )
  }
  if (m.kind === 'new') return <Edit />
  if (m.kind === 'protocol') return <Protocol />
  if (m.kind === 'compare') return <CompareRecordsDialog ids={m.ids} />
  if (m.kind === 'record')
    return (
      <Dialog title="采集详情" className="dialog-wide">
        <div className="stack">
          <Snapshot id={m.id} full />
        </div>
      </Dialog>
    )
  if (m.kind === 'confirm') return <Confirm {...m} />
  if (m.kind === 'source' || m.kind === 'edit') {
    const s = state.sources.find((s) => s.id === m.id)
    if (s) return m.kind === 'source' ? <SourceDetail s={s} /> : <Edit s={s} />
  }
  return null
}
