import { uiText } from './i18n'
import { useEffect, useMemo, useState } from 'react'
import { Activity, ExternalLink, Layers3 } from 'lucide-react'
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
  const [triodockState, setTriodockState] = useState<'pending' | 'ok' | 'down'>('pending')
  const hasTriodockSource = useMemo(
    () => state.sources.some((s) => s.id === 'triodock' || /triodock/i.test(s.name)),
    [state.sources],
  )
  useEffect(() => {
    if (hasTriodockSource) return
    let active = true
    const ac = new AbortController()
    const timer = window.setTimeout(() => ac.abort(), 4500)
    fetch('/triodock/api/health', { cache: 'no-store', signal: ac.signal })
      .then((res) => {
        if (active) setTriodockState(res.ok ? 'ok' : 'down')
      })
      .catch(() => {
        if (active) setTriodockState('down')
      })
      .finally(() => window.clearTimeout(timer))
    return () => {
      active = false
      window.clearTimeout(timer)
      ac.abort()
    }
  }, [hasTriodockSource])
  const list = useMemo(
    () =>
      [...state.sources].sort(
        (a, b) => Number(Boolean(entryHref(b.entryUrl))) - Number(Boolean(entryHref(a.entryUrl))),
      ),
    [state.sources],
  )

  return (
    <>
      <div className="app-launchpad">
        {!hasTriodockSource && (
          <article className="panel app-tile" key="triodock-gateway">
            <div className="app-tile__top">
              <div className="app-icon is-bot">
                <Layers3 size={20} strokeWidth={2.1} aria-hidden="true" />
                <i className={'app-dot ' + triodockState} title={statuses[triodockState]} />
              </div>

              <div className="app-tile__info">
                <div className="app-tile__title-row">
                  <span className="app-tile__name">TrioDock</span>
                  <Badge status={triodockState} />
                </div>
                <div className="app-tile__sub">
                  <span>{uiText('AI 工作台')}</span>
                  <span>·</span>
                  <span>/triodock/</span>
                </div>
                <p className="app-tile__msg" title={uiText('经加密反向隧道直连电脑 TrioDock，无需 Tailscale')}>
                  {triodockState === 'ok'
                    ? uiText('本机反向隧道已连通，点击直接进入')
                    : triodockState === 'down'
                      ? uiText('当前离线（请检查电脑 TrioDock 与反向隧道）')
                      : uiText('正在检测电脑 TrioDock 隧道状态…')}
                </p>
              </div>
            </div>

            <div className="app-tile__actions">
              <a className="btn compact primary" href="/triodock/">
                <ExternalLink size={14} />
                {uiText('打开应用')}
              </a>
            </div>
          </article>
        )}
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
      {!list.length && hasTriodockSource && (
        <Empty>{uiText('暂无匹配的服务项目')}</Empty>
      )}
    </>
  )
}
