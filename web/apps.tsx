import { useMemo, useState } from 'react'
import { Activity, ArrowUpRight, Bot, ExternalLink, Globe2, LayoutGrid, Plus, Server, Settings2 } from 'lucide-react'
import {
  Badge,
  Empty,
  SourceIcon,
  entryHref,
  kinds,
  statusOf,
  statuses,
  time,
  useApp,
  type Source,
} from './lib'

function appTheme(s: Source): string {
  const txt = `${s.id} ${s.name} ${s.group}`.toLowerCase()
  if (txt.includes('bot') || txt.includes('gemini') || txt.includes('qq')) return 'is-bot'
  if (txt.includes('napcat') || txt.includes('onebot')) return 'is-cat'
  if (txt.includes('clash') || txt.includes('traffic') || txt.includes('代理')) return 'is-traffic'
  if (s.kind === 'docker') return 'is-docker'
  if (s.kind === 'host' || s.kind === 'node') return 'is-host'
  return 'is-default'
}

export function Apps() {
  const { state, open } = useApp()
  const [group, setGroup] = useState('')
  const groups = useMemo(
    () => [...new Set(state.sources.map((s) => s.group || '未分组'))],
    [state.sources],
  )
  const list = useMemo(
    () =>
      state.sources
        .filter((s) => !group || (s.group || '未分组') === group)
        .sort((a, b) => Number(Boolean(entryHref(b.entryUrl))) - Number(Boolean(entryHref(a.entryUrl)))),
    [state.sources, group],
  )

  return (
    <>
      <div className="page-title">
        <h1>
          <LayoutGrid size={22} style={{ verticalAlign: 'text-bottom', marginRight: 8, color: 'var(--accent)' }} />
          服务导航
        </h1>
        <div className="row">
          <button className="btn primary" onClick={() => open({ kind: 'new' })}>
            <Plus size={16} />
            接入新项目
          </button>
        </div>
      </div>

      <div className="telemetry-tabs" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className={'telemetry-tab' + (!group ? ' is-active' : '')}
          onClick={() => setGroup('')}
        >
          全部项目 ({state.sources.length})
        </button>
        {groups.map((g) => (
          <button
            type="button"
            key={g}
            className={'telemetry-tab' + (group === g ? ' is-active' : '')}
            onClick={() => setGroup(g)}
          >
            {g}
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="app-launchpad">
          {list.map((s) => {
            const href = entryHref(s.entryUrl)
            const st = statusOf(s, state.now)
            const theme = appTheme(s)
            return (
              <article className="panel app-tile" key={s.id}>
                <div className="app-tile__top">
                  {href ? (
                    <a
                      className={'app-icon ' + theme}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`打开 ${s.name} (${href})`}
                    >
                      {s.icon ? (
                        <span className="app-icon__emoji">{s.icon}</span>
                      ) : theme === 'is-bot' ? (
                        <Bot size={28} />
                      ) : theme === 'is-traffic' ? (
                        <Globe2 size={28} />
                      ) : theme === 'is-host' ? (
                        <Server size={28} />
                      ) : (
                        <SourceIcon kind={s.kind} />
                      )}
                      <i className={'app-dot ' + st} title={statuses[st]} />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className={'app-icon ' + theme}
                      onClick={() => open({ kind: 'source', id: s.id })}
                      title={`查看 ${s.name} 数据看板`}
                    >
                      {s.icon ? (
                        <span className="app-icon__emoji">{s.icon}</span>
                      ) : theme === 'is-bot' ? (
                        <Bot size={28} />
                      ) : theme === 'is-traffic' ? (
                        <Globe2 size={28} />
                      ) : (
                        <SourceIcon kind={s.kind} />
                      )}
                      <i className={'app-dot ' + st} title={statuses[st]} />
                    </button>
                  )}

                  <div className="app-tile__info">
                    <div className="app-tile__title-row">
                      {href ? (
                        <a
                          className="app-tile__name"
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {s.name}
                          <ArrowUpRight size={15} />
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="app-tile__name"
                          onClick={() => open({ kind: 'source', id: s.id })}
                        >
                          {s.name}
                        </button>
                      )}
                      <Badge status={st} />
                    </div>
                    <div className="app-tile__sub">
                      <span>{s.group || kinds[s.kind]}</span>
                      <span>·</span>
                      <span>最近 {time(s.time, 'clock')}</span>
                    </div>
                    <p className="app-tile__msg" title={s.message || s.url || kinds[s.kind]}>
                      {s.message || s.url || kinds[s.kind]}
                    </p>
                  </div>
                </div>

                <div className="app-tile__actions">
                  {href && (
                    <a
                      className="btn compact primary"
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={14} />
                      打开应用
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn compact"
                    onClick={() => open({ kind: 'source', id: s.id })}
                  >
                    <Activity size={14} />
                    数据看板
                  </button>
                  <button
                    type="button"
                    className="icon push"
                    title="配置入口与图标"
                    aria-label={'编辑 ' + s.name}
                    onClick={() => open({ kind: 'edit', id: s.id })}
                  >
                    <Settings2 size={15} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <Empty>暂无匹配的服务项目</Empty>
      )}
    </>
  )
}
