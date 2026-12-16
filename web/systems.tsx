import { uiText, fieldLabel, displayName } from './i18n'
import { useState, type FormEvent } from 'react'
import {
  Pause,
  Play,
  Settings2,
  ChevronRight,
  Trash2,
  Clipboard,
  Search,
  Download,
  Ellipsis,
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
  EntryLink,
  builtIn,
  useContainers,
} from './lib'
import { Facts } from './host'
import { ContainerDrawer } from './docker'
import { CommandMenu } from './search'
import { CompareRecordsDialog, TelemetryDashboard, type HistoryReading } from './telemetry'
import { Settings as Preferences } from './history'
import { RuiCheckbox, RuiSelect } from './rui'
import { RuiDropdown } from './vendor/richuff-ui/react/index.js'

function Manage({ s }: { s: Source }) {
  const { open, refresh, notify } = useApp()
  function toggle() {
    const verb = s.enabled ? uiText('暂停') : uiText('恢复')
    open({
      kind: 'confirm',
      title: verb + uiText('定时采集'),
      description:
        uiText('确定') +
        verb +
        '「' +
        s.name +
        uiText('」的定时采集吗？') +
        (s.kind === 'push'
          ? s.enabled
            ? uiText('暂停期间忽略上报。')
            : uiText('等待下一次上报。')
          : s.enabled
            ? uiText('现有记录将保留，仍可手动采集。')
            : uiText('将立即获取一次快照。')),
      action: async () => {
        await request('systems/' + s.id + '/enable', 'POST', { enabled: !s.enabled })
        await refresh()
        notify(uiText('已') + verb + uiText('定时采集'))
      },
    })
  }
  return (
    <div className="row">
      <button
        className="icon"
        title={s.enabled ? uiText('暂停定时采集') : uiText('恢复定时采集')}
        aria-label={s.enabled ? uiText('暂停定时采集') : uiText('恢复定时采集')}
        onClick={toggle}
      >
        {s.enabled ? <Pause /> : <Play />}
      </button>
      <button
        className="icon"
        title={uiText('编辑系统')}
        aria-label={uiText('编辑系统')}
        onClick={() => open({ kind: 'edit', id: s.id })}
      >
        <Settings2 />
      </button>
      {s.kind !== 'push' ? <CollectButton small id={s.id} /> : null}
    </div>
  )
}
export function Collection() {
  return <Systems managing />
}

export function Systems({ managing = false }: { managing?: boolean }) {
  const { state, open, refresh, notify, go, filter: target } = useApp()
  const focused = managing && state.sources.find((s) => s.id === target)
  const [q, setQ] = useState(''),
    [filter, setFilter] = useState(''),
    [group, setGroup] = useState(''),
    [checked, select] = useState<string[]>([])
  const groups = [...new Set(state.sources.map((s) => s.group).filter(Boolean))]
  const list = state.sources.filter(
    (s) =>
      (!focused || s.id === focused.id) &&
      [s.name, s.url, s.entryUrl, s.kind, s.group, ...s.tags]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (!group || s.group === group) &&
      (!filter || statusOf(s, state.now) === filter),
  )
  const selected = list.filter((s) => checked.includes(s.id))
  function batch(action: 'pause' | 'resume' | 'collect' | 'delete') {
    const title = {
      pause: uiText('批量暂停'),
      resume: uiText('批量恢复'),
      collect: uiText('立即采集'),
      delete: uiText('批量删除'),
    }[action]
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
        uiText('对 ') +
        targets.length +
        uiText(' 个系统执行「') +
        title +
        '」？' +
        targets.map((s) => s.name).join('、') +
        (action === 'delete' ? uiText('。此操作会同时删除历史样本且无法撤销。') : '') +
        (targets.length < selected.length ? uiText(' 其余已符合目标状态、不可删除或无需拉取，已跳过。') : ''),
      action: async () => {
        const result = await request<{ count: number; failed: number }>('systems/batch', 'POST', {
          ids: targets.map((s) => s.id),
          action,
        })
        select([])
        await refresh()
        notify(
          (action === 'delete' ? uiText('已删除 ') : uiText('已处理 ')) +
            result.count +
            uiText(' 个系统') +
            (result.failed ? '，' + result.failed + uiText(' 个采集失败') : ''),
          !!result.failed,
        )
      },
    })
  }
  return (
    <>
      <div className="page-title wrap">
        <h1>{managing ? uiText('采集管理') : uiText('系统管理')}</h1>
        {managing && !focused && <CollectButton />}
      </div>
      {focused ? (
        <div className="row wrap">
          <button className="link" onClick={() => go('collection')}>
            {uiText('查看全部系统')}
          </button>
          <small>
            {uiText('当前仅显示')} {focused.name}
          </small>
        </div>
      ) : (
        <div className="toolbar system-filters">
          <div className="input-icon">
            <Search size={17} />
            <input
              type="search"
              placeholder={uiText('搜索系统或地址')}
              aria-label={uiText('搜索系统或地址')}
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                select([])
              }}
            />
          </div>
          <RuiSelect
            ariaLabel={uiText('按分组筛选')}
            value={group}
            searchable={false}
            options={[
              { value: '', label: uiText('全部分组') },
              ...groups.map((g) => ({ value: g, label: g })),
            ]}
            onChange={(v) => {
              setGroup(v)
              select([])
            }}
          />
          <RuiSelect
            ariaLabel={uiText('按状态筛选')}
            value={filter}
            searchable={false}
            options={[
              { value: '', label: uiText('全部状态') },
              ...Object.entries(statuses).map(([k, label]) => ({ value: k, label })),
            ]}
            onChange={(v) => {
              setFilter(v)
              select([])
            }}
          />
          {managing && (
            <RuiCheckbox
              className="check"
              label={uiText('全选当前 ') + list.length + uiText(' 项')}
              disabled={!list.length}
              checked={!!list.length && selected.length === list.length}
              indeterminate={selected.length > 0 && selected.length < list.length}
              onChange={(v) => select(v ? list.map((s) => s.id) : [])}
            />
          )}
          {selected.length > 0 && (
            <div className="row wrap batch">
              <strong>
                {uiText('已选')} {selected.length}
              </strong>
              <button
                className="btn compact"
                disabled={!selected.some((s) => s.enabled)}
                onClick={() => batch('pause')}
              >
                {uiText('批量暂停')}
              </button>
              <button
                className="btn compact"
                disabled={!selected.some((s) => !s.enabled)}
                onClick={() => batch('resume')}
              >
                {uiText('批量恢复')}
              </button>
              <button
                className="btn compact"
                disabled={!selected.some((s) => s.kind !== 'push')}
                onClick={() => batch('collect')}
              >
                {uiText('批量采集')}
              </button>
              <button
                className="btn compact"
                disabled={!selected.some((s) => !builtIn(s.kind))}
                onClick={() => batch('delete')}
              >
                {uiText('批量删除')}
              </button>
            </div>
          )}
        </div>
      )}
      {list.length ? (
        <div className={managing ? 'collection-list panel' : 'system-grid'}>
          {list.map((s) =>
            managing ? (
              <article key={s.id} className="system collection-item">
                <div className="row check">
                  {!focused && (
                    <RuiCheckbox
                      ariaLabel={uiText('选择 ') + s.name}
                      checked={checked.includes(s.id)}
                      onChange={(v) => select(v ? [...checked, s.id] : checked.filter((id) => id !== s.id))}
                    />
                  )}
                  <button
                    className="sys-title"
                    aria-label={uiText('系统详情')}
                    onClick={() => open({ kind: 'source', id: s.id })}
                  >
                    <SourceIcon name={s.name} id={s.id} kind={s.kind} icon={s.icon} />
                    <span className="name">
                      <strong>{displayName(s)}</strong>
                      <small>{[s.group, kinds[s.kind]].filter(Boolean).join(' · ')}</small>
                    </span>
                    <Badge status={statusOf(s, state.now)} />
                  </button>
                </div>
                <div className="collection-time">
                  <span>
                    {s.kind === 'push' ? uiText('上报周期') : uiText('采集周期')} · {intervals[s.interval]}
                  </span>
                  <small>
                    {uiText('最近')} {s.checks.length} {uiText('次')}
                  </small>
                </div>
                <Manage s={s} />
              </article>
            ) : (
              <article className="panel system" key={s.id}>
                <div className="row check">
                  <button className="sys-title" onClick={() => open({ kind: 'source', id: s.id })}>
                    <SourceIcon name={s.name} id={s.id} kind={s.kind} icon={s.icon} />
                    <strong>{displayName(s)}</strong>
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
                <p title={s.message}>
                  {s.message || (s.enabled ? uiText('等待首次采集') : uiText('已暂停'))}
                </p>
                <dl>
                  <div>
                    <dt>{uiText('采集周期')}</dt>
                    <dd>{intervals[s.interval]}</dd>
                  </div>
                  <div>
                    <dt>{uiText('最近采集')}</dt>
                    <dd>{time(s.time, 'clock')}</dd>
                  </div>
                  <div>
                    <dt>{uiText('耗时')}</dt>
                    <dd>{s.time ? ms(s.elapsed) : '—'}</dd>
                  </div>
                </dl>
                <div className="checks" aria-label={uiText('最近状态，右侧最新')}>
                  {Array.from({ length: 30 }, (_, i) => {
                    const item = s.checks[i - 30 + s.checks.length]
                    return (
                      <i
                        key={i}
                        className={item?.status}
                        title={item ? time(item.time) + ' · ' + statuses[item.status] : uiText('暂无记录')}
                      />
                    )
                  })}
                </div>
                <div className="check-note">
                  <small>
                    {uiText('最近')} {s.checks.length} {uiText('次')}
                  </small>
                  <small>
                    {s.checks.length
                      ? uiText('正常率 ') +
                        Math.round(
                          (100 * s.checks.filter((c) => c.status === 'ok').length) / s.checks.length,
                        ) +
                        '%'
                      : uiText('暂无数据')}
                  </small>
                </div>
                <footer>
                  <button className="link muted" onClick={() => open({ kind: 'source', id: s.id })}>
                    {uiText('系统详情')}
                  </button>
                  <RuiDropdown
                    items={[
                      { key: 'records', label: uiText('历史记录'), icon: 'activity' },
                      { key: 'collection', label: uiText('采集管理'), icon: 'clock' },
                    ]}
                    onSelect={(k) => go(k === 'records' ? 'records' : 'collection', s.id)}
                  >
                    <button className="icon" aria-label={s.name + uiText(' 更多')} aria-haspopup="menu">
                      <Ellipsis size={18} />
                    </button>
                  </RuiDropdown>
                </footer>
              </article>
            ),
          )}
        </div>
      ) : (
        <Empty>{uiText('未找到匹配的系统')}</Empty>
      )}
    </>
  )
}

function SuggestField({
  title,
  value,
  change,
  options,
  max,
  placeholder,
}: {
  title: string
  value: string
  change: (v: string) => void
  options: string[]
  max: number
  placeholder: string
}) {
  return (
    <div className="suggest-field">
      <label>
        {title}
        <input
          value={value}
          maxLength={max}
          placeholder={placeholder}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      {!!options.length && (
        <RuiSelect
          ariaLabel={uiText('选择已有') + title}
          searchable
          value=""
          placeholder=" "
          options={options}
          onChange={change}
        />
      )}
    </div>
  )
}
function Edit({ s }: { s: Source }) {
  const { open, refresh, notify, state } = useApp()
  const containers = useContainers()
  const kind = s.kind
  const [entryUrl, setEntry] = useState(s.entryUrl || ''),
    [group, setGroup] = useState(s.group || ''),
    [tags, setTags] = useState(s.tags.join(', ') || ''),
    [container, setContainer] = useState(s.container || ''),
    [icon, setIcon] = useState(s.icon || '')
  const [name, setName] = useState(s.name || ''),
    [url, setUrl] = useState(s.url || ''),
    [interval, setInterval] = useState(s.interval || 60),
    [staleAfter, setStaleAfter] = useState(s.staleAfter ?? 0),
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
        'systems/' + s.id,
        'PUT',
        {
          name,
          kind,
          url,
          interval,
          token: remote ? (clear ? '' : token || undefined) : undefined,
          entryUrl,
          pinned: !!entryUrl.trim() && s.pinned,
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
      if (result.result?.status === 'error')
        notify(uiText('已保存，采集失败：') + result.result.message, true)
      else notify(uiText('配置已更新'))
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  function remove() {
    open({
      kind: 'confirm',
      danger: true,
      title: uiText('删除系统'),
      description: uiText('将永久删除「') + s.name + uiText('」及其全部采集记录。此操作无法撤销。'),
      action: async () => {
        await request('systems/' + s.id, 'DELETE')
        await refresh()
        notify(uiText('系统已删除'))
      },
    })
  }
  return (
    <Dialog title={uiText('编辑系统')} className="source-editor">
      <form className="stack" onSubmit={save}>
        <div className="form-pair">
          <label>
            {uiText('系统名称')}
            <input
              required
              data-focus
              maxLength={40}
              value={name}
              placeholder={uiText('例如：订单服务')}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            {uiText('采集类型')}
            <input readOnly value={kinds[kind]} />
          </label>
        </div>
        {pull && (
          <label>
            {uiText('采集接口地址')}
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
                ? uiText('GET 请求，返回 Hanami v1 JSON。')
                : kind === 'http'
                  ? uiText('检查状态码，不跟随跳转。')
                  : uiText('仅建立 TCP 连接，不发送数据。')}
              {uiText('内网、HTTP 和 TCP 需在服务端放行。')}
            </small>
          </label>
        )}
        {remote && (
          <>
            <label>
              {uiText('Bearer 令牌（可选）')}
              <input
                type="password"
                autoComplete="new-password"
                disabled={clear}
                placeholder={s.secured ? uiText('已加密保存，留空不修改') : uiText('仅填写令牌值')}
                value={token}
                maxLength={1024}
                onChange={(e) => setToken(e.target.value)}
              />
            </label>
            {s.secured && (
              <RuiCheckbox
                className="check"
                checked={clear}
                onChange={setClear}
                label={uiText('清除已保存的令牌')}
              />
            )}
          </>
        )}
        <div className="form-pair">
          <label>
            {uiText('定时采集周期')}
            <RuiSelect
              ariaLabel={uiText('定时采集周期')}
              fullWidth
              searchable={false}
              value={String(interval)}
              options={Object.entries(intervals).map(([k, v]) => ({ value: k, label: uiText('每 ') + v }))}
              onChange={(v) => setInterval(Number(v))}
            />
          </label>
          <SuggestField
            title={uiText('系统分组')}
            value={group}
            change={setGroup}
            max={32}
            placeholder={uiText('例如 AI Bot')}
            options={[...new Set(state.sources.map((v) => v.group).filter(Boolean))]}
          />
        </div>
        {s.kind === 'push' && (
          <label>
            {uiText('上报超时告警阈值（秒）')}
            <input
              type="number"
              min={0}
              max={86400}
              step={1}
              value={staleAfter}
              onChange={(e) => setStaleAfter(Math.max(0, Math.min(86400, Number(e.target.value) || 0)))}
            />
            <small>
              {uiText(
                '填 0 表示自动（期望周期 + 15 秒）；自定义范围 30–86400 秒，超时后标记为「已过期」并触发提醒。',
              )}
            </small>
          </label>
        )}
        <label>
          {uiText('系统入口')}
          <input
            value={entryUrl}
            maxLength={1024}
            placeholder="http://{host}:8000"
            onChange={(e) => {
              setEntry(e.target.value)
            }}
          />
          <small>
            {'{host}'} {uiText('会替换为当前浏览器的主机名。请勿在地址中填写密钥。')}
          </small>
        </label>
        <div className="form-pair">
          <SuggestField
            title={uiText('关联容器')}
            value={container}
            change={setContainer}
            max={128}
            placeholder={uiText('容器名或项目/服务')}
            options={[
              ...new Set(
                containers.flatMap((c) =>
                  c.project && c.service ? [c.name, c.project + '/' + c.service] : [c.name],
                ),
              ),
            ]}
          />
          <label>
            {uiText('标签')}
            <input value={tags} placeholder={uiText('逗号分隔')} onChange={(e) => setTags(e.target.value)} />
          </label>
          <label>
            {uiText('备用图标')}
            <input
              value={icon}
              maxLength={12}
              placeholder={uiText('表情或简称')}
              onChange={(e) => setIcon(e.target.value)}
            />
          </label>
        </div>
        <SaveError msg={error} />
        <div className={pull || s.kind === 'push' ? 'actions mobile-trio' : 'actions'}>
          {(pull || s.kind === 'push') && (
            <button disabled={busy} className="link danger" type="button" onClick={remove}>
              <Trash2 size={16} />
              {uiText('删除系统')}
            </button>
          )}
          <button type="button" className="btn push" disabled={busy} onClick={() => open(null)}>
            {uiText('取消')}
          </button>
          <button className="btn primary" disabled={busy}>
            {busy && <Busy />}
            {busy ? uiText('正在保存…') : uiText('保存配置')}
          </button>
        </div>
      </form>
    </Dialog>
  )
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
      notify(uiText('复制失败，请手动选择文本'), true)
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
            {uiText('下载')}
          </button>
          <button className="link muted" onClick={copy}>
            <Clipboard size={14} />
            {copied ? uiText('已复制') : uiText('复制')}
          </button>
        </span>
      </div>
      <pre>{text}</pre>
    </div>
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
          ariaLabel={uiText('监控指标')}
          className="hanami-select-compact"
          value={key}
          searchable={fields.length > 6}
          options={[
            { value: '', label: uiText('采集耗时 (ms)') },
            ...fields.map((f) => ({ value: f, label: fieldLabel(f) })),
          ]}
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
        <small>
          {uiText('最近')} {history.length} {uiText('次采集')}
        </small>
        <small>{uiText('右侧最新')}</small>
      </div>
    </div>
  )
}
function SourceDetail({ s }: { s: Source }) {
  const { state, go } = useApp()
  const [sampleLimit, setSampleLimit] = useState(60)
  const { value: latest } = useData<Detail>(s.last ? 'records/' + s.last : '', s.last || 0, true)
  const { value: history } = useData<HistoryReading[]>(
    s.last ? 'systems/' + s.id + '/history?limit=' + sampleLimit : '',
    s.last || 0,
    true,
  )
  return (
    <Dialog title={uiText('系统详情')} className="dialog-wide">
      <div className="stack">
        <div className="sys-title">
          <SourceIcon name={s.name} id={s.id} kind={s.kind} icon={s.icon} />
          <strong>{displayName(s)}</strong>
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
            定时采集: s.enabled ? uiText('每 ') + intervals[s.interval] : uiText('已暂停'),
            ...(s.kind === 'push'
              ? {
                  超时告警阈值:
                    s.staleAfter && s.staleAfter > 0
                      ? s.staleAfter + uiText(' 秒')
                      : uiText('自动（周期 + 15 秒）'),
                }
              : {}),
            最近采集: time(s.time),
            耗时: s.time ? ms(s.elapsed) : '—',
            ...(s.kind === 'remote' ? { 令牌: s.secured ? uiText('已配置') : uiText('未配置') } : {}),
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
            {uiText('采集历史')}
          </button>
          {builtIn(s.kind) && (
            <button className="link" onClick={() => go('host', s.id)}>
              {uiText('本机监控')}
            </button>
          )}
        </div>
      </div>
    </Dialog>
  )
}
function Snapshot({ id, full = false }: { id: number; full?: boolean }) {
  const { value: r, error } = useData<Detail>('records/' + id)
  if (!r) return <Empty>{error || uiText('正在读取…')}</Empty>
  return (
    <>
      {full && (
        <>
          <div className="sys-title">
            <SourceIcon name={r.name} id={r.source} kind={r.kind} />
            <strong>{displayName(r)}</strong>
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
      {full ? (
        <>
          {r.payload != null && (
            <details open>
              <summary>{uiText('传输信息原文')}</summary>
              <Json value={r.payload} />
            </details>
          )}
          {r.payload && (
            <details>
              <summary>{uiText('可视化总览')}</summary>
              <TelemetryDashboard payload={r.payload} />
            </details>
          )}
        </>
      ) : (
        r.payload && (
          <details>
            <summary>{uiText('原始快照')}</summary>
            <Json value={r.payload} />
          </details>
        )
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
            {uiText('取消')}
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
            {busy && <Busy />}
            {uiText('确认')}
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
  if (m.kind === 'settings')
    return (
      <Dialog title={uiText('平台设置')} className="dialog-wide dialog-settings">
        <Preferences inModal />
      </Dialog>
    )
  if (m.kind === 'container') return <ContainerDrawer c={m.container} />
  if (m.kind === 'alerts') {
    const alerts = state.sources.filter((s) => !['ok', 'paused'].includes(statusOf(s, state.now)))
    return (
      <Dialog title={uiText('状态提醒')}>
        {alerts.length ? <StatusList sources={alerts} /> : <Empty>{uiText('当前没有异常系统')}</Empty>}
        <div className="actions">
          <button className="link push" onClick={() => go('events')}>
            {uiText('查看事件日志')}
            <ChevronRight size={14} />
          </button>
        </div>
      </Dialog>
    )
  }
  if (m.kind === 'compare') return <CompareRecordsDialog ids={m.ids} />
  if (m.kind === 'record')
    return (
      <Dialog title={uiText('采集详情')} className="dialog-wide">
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
