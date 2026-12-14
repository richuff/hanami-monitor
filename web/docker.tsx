import { uiText, fieldLabel, english } from './i18n'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, LockKeyhole, RefreshCw } from 'lucide-react'
import {
  useApp,
  Header,
  Dialog,
  Empty,
  SaveError,
  entryHref,
  bytes,
  request,
  useData,
  type Container,
} from './lib'
import { RuiCheckbox, RuiSelect } from './rui'

type Stats = {
  cpuPercent: number | null
  memory: { used: number | null; limit: number | null; percent: number | null }
}
type Inspect = {
  restartCount: number
  startedAt: string | null
  health: { status: string; exitCode?: number; output: string } | null
  mounts: { type: string; destination: string; rw: boolean }[]
}
function LogTail({ base, refresh }: { base: string; refresh: number }) {
  const [filter, search] = useState('')
  const [tail, setTail] = useState(200)
  const log = useRef<HTMLPreElement>(null)
  const follow = useRef(true)
  const { value, error } = useData<{ logs: string }>(base + 'logs?tail=' + tail, refresh)
  const text = value?.logs
    .replace(/\x1b\[[0-9;]*m/g, '')
    .split(/\r?\n/)
    .filter((line) => line.toLowerCase().includes(filter.toLowerCase()))
    .join('\n')
  useEffect(() => {
    if (log.current && follow.current) log.current.scrollTop = log.current.scrollHeight
  }, [text])
  return (
    <div className="stack log-tail">
      <div className="row">
        <input
          type="search"
          value={filter}
          aria-label={uiText('过滤日志')}
          placeholder={uiText('过滤日志关键字')}
          onChange={(e) => search(e.target.value)}
        />
        <RuiSelect
          ariaLabel={uiText('日志行数')}
          className="hanami-select-compact"
          value={String(tail)}
          searchable={false}
          options={[50, 200, 500, 1000].map((n) => ({
            value: String(n),
            label: uiText('最近 ') + n + uiText(' 行'),
          }))}
          onChange={(v) => setTail(Number(v))}
        />
      </div>
      {error ? (
        <SaveError msg={error} />
      ) : (
        <pre
          tabIndex={0}
          ref={log}
          aria-label={uiText('只读日志')}
          onScroll={(e) => {
            const el = e.currentTarget
            follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
          }}
        >
          {!value
            ? uiText('正在读取日志…')
            : text || (filter ? uiText('没有匹配的日志') : uiText('暂无日志'))}
        </pre>
      )}
    </div>
  )
}

export function ContainerDrawer({ c }: { c: Container }) {
  const base = 'docker/' + c.id + '/'
  const [auto, setAuto] = useState(false)
  const [refresh, reload] = useState(0)
  const running = c.state === 'running'
  const { value: stats, error: statsError } = useData<Stats>(running ? base + 'stats' : '', refresh)
  const { value: info, error } = useData<Inspect>(base + 'inspect', refresh)
  useEffect(() => {
    if (!auto) return
    const handle = window.setInterval(() => {
      if (!document.hidden) reload((n) => n + 1)
    }, 5000)
    return () => window.clearInterval(handle)
  }, [auto])
  const fields = {
    CPU: stats?.cpuPercent != null ? stats.cpuPercent + '%' : '—',
    内存: stats
      ? bytes(stats.memory.used) +
        ' / ' +
        bytes(stats.memory.limit) +
        (stats.memory.percent != null ? ' · ' + stats.memory.percent + '%' : '')
      : '—',
    重启次数: info?.restartCount ?? '—',
    启动时间:
      info?.startedAt && !info.startedAt.startsWith('0001-')
        ? new Date(info.startedAt).toLocaleString()
        : '—',
    健康检查: fieldLabel(info?.health?.status || '') || (info ? uiText('未配置') : '—'),
    '容器 ID': c.id.slice(0, 12),
  }
  return (
    <Dialog title={c.name} className="container-drawer">
      <div className="stack">
        <div className="row wrap">
          <small>{[c.project, c.service, c.image].filter(Boolean).join(' · ')}</small>
          <RuiCheckbox
            className="check push"
            checked={auto}
            onChange={setAuto}
            label={uiText('每 5 秒刷新')}
          />
          <button className="btn compact" onClick={() => reload((n) => n + 1)}>
            <RefreshCw size={15} />
            {uiText('刷新')}
          </button>
        </div>
        <SaveError msg={error || statsError || ''} />
        <dl className="facts">
          {Object.entries(fields).map(([name, v]) => (
            <div key={name}>
              <dt>{uiText(fieldLabel(name))}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {info?.health?.output && (
          <details open={info.health.status === 'unhealthy'}>
            <summary>
              {uiText('最近健康检查输出 · 退出码')} {info.health.exitCode}
            </summary>
            <pre>{info.health.output}</pre>
          </details>
        )}
        {!!info?.mounts.length && (
          <details>
            <summary>
              {uiText('挂载卷 ·')} {info.mounts.length}
            </summary>
            {info.mounts.map((m, i) => (
              <p key={i}>
                {m.type} · {m.destination} · {m.rw ? uiText('读写') : uiText('只读')}
              </p>
            ))}
          </details>
        )}
        <div>
          <h2>{uiText('容器日志')}</h2>
          <small>{uiText('仅在此处读取，日志与健康检查输出可能含有敏感信息。')}</small>
        </div>
        <LogTail base={base} refresh={refresh} />
      </div>
    </Dialog>
  )
}

const canRestart = (c: Container) => c.state === 'running' && !c.protected
function Ports({ c }: { c: Container }) {
  const { state } = useApp()
  const links = state.sources.filter(
    (s) =>
      s.container &&
      entryHref(s.entryUrl) &&
      (s.container === c.name || s.container === c.service || s.container === c.project + '/' + c.service),
  )
  return (
    <div className="ports">
      {links.map((s) => (
        <a key={s.id} href={entryHref(s.entryUrl)} target="_blank" rel="noopener noreferrer">
          {s.name} <ArrowUpRight size={13} />
        </a>
      ))}
      {c.ports.map((port) => {
        const match = /^(\d+)→\d+\/tcp$/.exec(port)
        const href = match && entryHref('http://{host}:' + match[1])
        return href ? (
          <a key={port} href={href} target="_blank" rel="noopener noreferrer">
            {port} <ArrowUpRight size={13} />
          </a>
        ) : (
          <span key={port}>{port}</span>
        )
      })}
      {!links.length && !c.ports.length && '—'}
    </div>
  )
}

export function Docker({ list }: { list: Container[] }) {
  const { state, open, refresh, notify } = useApp()
  const [q, search] = useState('')
  const [collapsed, toggle] = useState<string[]>([])
  const control = state.config.allowControl
  const groups = new Map<string, Container[]>()
  for (const c of list) {
    const key = c.project || ''
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(c)
  }
  const query = q.toLowerCase().trim()
  const matches = (c: Container) =>
    [c.name, c.image, c.project, c.service].join(' ').toLowerCase().includes(query)
  function confirm(title: string, description: string, body: object, danger = true) {
    open({
      kind: 'confirm',
      title,
      description,
      danger,
      action: async () => {
        try {
          await request('docker', 'POST', body)
          notify(uiText('容器操作已完成'))
        } finally {
          await refresh()
        }
      },
    })
  }
  function act(c: Container, action: 'restart' | 'start' | 'stop') {
    const verb = { restart: uiText('重启'), start: uiText('启动'), stop: uiText('停止') }[action]
    confirm(
      verb + uiText('容器'),
      uiText('确定要') +
        verb +
        uiText('容器「') +
        c.name +
        uiText('」吗？') +
        (action === 'start' ? '' : uiText('这会中断正在使用的服务。')),
      { id: c.id, action },
      action !== 'start',
    )
  }
  function restart(project: string, members: Container[], service?: string) {
    const targets = members.filter(canRestart)
    confirm(
      service ? uiText('重启服务') : uiText('重启项目'),
      uiText('将重启「') +
        project +
        (service ? '/' + service : '') +
        uiText('」中 ') +
        targets.length +
        uiText(' 个运行中的容器，可能中断服务。') +
        targets.map((c) => c.name).join('、') +
        (members.length > targets.length
          ? uiText('。跳过 ') + (members.length - targets.length) + uiText(' 个受保护或未运行的容器。')
          : ''),
      { action: 'restart', group: { project, service, ids: targets.map((c) => c.id) } },
    )
  }
  return (
    <section className="panel docker-panel">
      <Header title={uiText('容器列表 · ') + list.length}>
        <input
          className="search"
          type="search"
          placeholder={uiText('搜索项目、服务或镜像')}
          aria-label={uiText('搜索容器或镜像')}
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </Header>
      {!control && (
        <div className="notice">
          <LockKeyhole size={16} />
          {uiText('当前为只读模式，启用 HANAMI_DOCKER_CONTROL=1 后可管理容器。')}
        </div>
      )}
      {!list.some(matches) && (
        <Empty>{list.length ? uiText('未找到匹配容器') : uiText('当前没有容器')}</Empty>
      )}
      {[...groups].map(([project, members]) => {
        const rows = members.filter(matches)
        if (!rows.length) return null
        const expanded = !collapsed.includes(project)
        const running = members.filter((c) => c.state === 'running').length
        return (
          <section className="compose" key={project}>
            <div className="row wrap">
              <button
                className="row project-title"
                aria-expanded={expanded}
                onClick={() =>
                  toggle(expanded ? [...collapsed, project] : collapsed.filter((p) => p !== project))
                }
              >
                <ChevronDown size={16} />
                <strong>{project || uiText('独立容器')}</strong>
                <small>
                  {running} / {members.length} {uiText('运行中')}
                </small>
              </button>
              {control && project && members.some(canRestart) && (
                <button className="link push" onClick={() => restart(project, members)}>
                  <RefreshCw size={14} />
                  {uiText('重启项目')}
                </button>
              )}
            </div>
            {expanded && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{uiText('服务 / 容器')}</th>
                      <th>{uiText('镜像')}</th>
                      <th>{uiText('端口与入口')}</th>
                      <th>{uiText('运行情况')}</th>
                      <th>{uiText('操作')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((c) => {
                      const siblings = c.service ? members.filter((item) => item.service === c.service) : []
                      const show = () => open({ kind: 'container', container: c })
                      return (
                        <tr
                          key={c.id}
                          onClick={(e) => {
                            if (!(e.target as Element).closest('a,button')) show()
                          }}
                        >
                          <td>
                            <button className="container-name" onClick={show}>
                              {c.service || c.name}
                            </button>
                            <small>{c.service ? c.name : c.id.slice(0, 12)}</small>
                          </td>
                          <td>{c.image}</td>
                          <td>
                            <Ports c={c} />
                          </td>
                          <td>
                            {!english && c.state && c.status !== c.state ? (
                              <>
                                {fieldLabel(c.state)}
                                <small>{c.status}</small>
                              </>
                            ) : (
                              fieldLabel(c.status)
                            )}
                            {c.protected && (
                              <small className="protected">
                                <LockKeyhole size={12} /> {uiText('受保护')}
                              </small>
                            )}
                          </td>
                          <td>
                            <div className="row">
                              <button className="link muted" onClick={show}>
                                {uiText('详情')}
                              </button>
                              {control && canRestart(c) && (
                                <>
                                  {project && siblings.length > 1 && siblings.find(canRestart) === c && (
                                    <button
                                      className="link"
                                      onClick={() => restart(project, siblings, c.service)}
                                    >
                                      {uiText('重启服务')}
                                    </button>
                                  )}
                                  <button className="link" onClick={() => act(c, 'restart')}>
                                    {uiText('重启')}
                                  </button>
                                  <button className="link danger" onClick={() => act(c, 'stop')}>
                                    {uiText('停止')}
                                  </button>
                                </>
                              )}
                              {control && ['exited', 'created'].includes(c.state) && (
                                <button className="link" onClick={() => act(c, 'start')}>
                                  {uiText('启动')}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )
      })}
    </section>
  )
}
