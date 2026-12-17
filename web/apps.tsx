import { uiText } from './i18n'
import { useMemo } from 'react'
import { Activity, ExternalLink } from 'lucide-react'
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
  const list = useMemo(
    () =>
      [...state.sources].sort(
        (a, b) => Number(Boolean(entryHref(b.entryUrl))) - Number(Boolean(entryHref(a.entryUrl))),
      ),
    [state.sources],
  )

  return (
    <>
      {list.length ? (
        <div className="app-launchpad">
          {list.map((s) => {
            const href = entryHref(s.entryUrl)
            const st = statusOf(s, state.now)
            const theme = appTheme(s)
            return (
              <article className="panel app-tile" key={s.id}>
                <div className="app-tile__top">
                  <div className={'app-icon ' + theme}>
                    <SourceIcon name={s.name} id={s.id} kind={s.kind} icon={s.icon} />
                    <i className={'app-dot ' + st} title={statuses[st]} />
                  </div>

                  <div className="app-tile__info">
                    <div className="app-tile__title-row">
                      <span className="app-tile__name">{s.name}</span>
                      <Badge status={st} />
                    </div>
                    <div className="app-tile__sub">
                      <span>{s.group || kinds[s.kind]}</span>
                      <span>·</span>
                      <span>
                        {uiText('最近')} {time(s.time, 'clock')}
                      </span>
                    </div>
                    <p className="app-tile__msg" title={s.message || s.url || kinds[s.kind]}>
                      {s.message || s.url || kinds[s.kind]}
                    </p>
                  </div>
                </div>

                <div className="app-tile__actions">
                  {href && (
                    <a className="btn compact primary" href={href} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={14} />
                      {uiText('打开应用')}
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn compact"
                    onClick={() => open({ kind: 'source', id: s.id })}
                  >
                    <Activity size={14} />
                    {uiText('数据看板')}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <Empty>{uiText('暂无匹配的服务项目')}</Empty>
      )}
    </>
  )
}
