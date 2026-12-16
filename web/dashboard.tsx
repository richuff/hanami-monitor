import { uiText } from './i18n'
import { lazy, Suspense, useState } from 'react'
import { ArrowUpRight, History, Maximize2, Minimize2 } from 'lucide-react'
import { Apps } from './apps'
import { Badge, Empty, SourceIcon, statusOf, time, useApp, useData, type Source, type Detail } from './lib'
import { TelemetryDashboard, type HistoryReading } from './telemetry'
import { RuiSelect } from './rui'
import './dashboard.css'

const panels = [
  { id: 'traffic-ledger', consoleKey: 'traffic' as const, label: 'Clash', match: /clash|代理流量/i },
  { id: 'ai-bot', consoleKey: 'bot' as const, label: 'AI Bot', match: /ai[ -]?bot|双子座星猫/i },
] as const
const Traffic = lazy(() => import('./boards/Traffic.jsx'))
const Bot = lazy(() => import('./boards/Bot.jsx'))
const Vault = lazy(() => import('./boards/Vault.jsx'))
const views = [
  ['', uiText('同屏概览')],
  ['traffic', 'Clash'],
  ['bot', 'AI Bot'],
  ['vault', uiText('密码库')],
] as const

function Metrics({ source, limit }: { source: Source; limit: number }) {
  const latest = useData<Detail>(source.last ? 'records/' + source.last : '', source.last || 0, true)
  const history = useData<HistoryReading[]>(
    'systems/' + source.id + '/history?limit=' + limit,
    source.last || 0,
    true,
  )
  if (!source.last) return <Empty>{uiText('等待首次上报')}</Empty>
  if (!latest.value?.payload)
    return <Empty>{latest.error || latest.value?.message || uiText('正在读取快照…')}</Empty>
  return (
    <>
      {latest.error && (
        <div className="notice warn">
          {uiText('更新失败，当前显示')} {time(latest.value.time)} {uiText('的快照')}
        </div>
      )}
      {history.error && <div className="notice warn">{uiText('历史趋势暂时不可用')}</div>}
      <TelemetryDashboard payload={latest.value.payload} history={history.value} />
    </>
  )
}

function Board({
  source,
  id,
  consoleKey,
  limit,
  focused,
  toggle,
}: {
  source: Source
  id: string
  consoleKey?: 'traffic' | 'bot'
  limit: number
  focused: boolean
  toggle?: () => void
}) {
  const { state, go, mobile } = useApp()
  const status = statusOf(source, state.now)
  return (
    <section className="panel service-board" aria-label={source.name + uiText(' 看板')}>
      <div className="board-heading">
        <SourceIcon id={id} name={source.name} kind={source.kind} icon={source.icon} />
        <div className="board-name">
          <h2>{source.name}</h2>
          <small>{source.time ? uiText('最近上报 ') + time(source.time) : uiText('暂无上报')}</small>
        </div>
        <Badge status={status} />
        <div className="row board-actions">
          {consoleKey && (
            <button
              className="btn compact board-open-btn"
              title={uiText('进入控制台')}
              onClick={() => go('apps', consoleKey)}
            >
              <span>{mobile ? uiText('控制台') : uiText('进入控制台')}</span>
              <ArrowUpRight size={14} />
            </button>
          )}
          <button
            className="icon"
            aria-label={source.name + uiText(' 历史记录')}
            title={uiText('历史记录')}
            onClick={() => go('records', source.id)}
          >
            <History size={16} />
          </button>
          {toggle && !mobile && (
            <button
              className="icon"
              title={focused ? uiText('恢复同屏') : uiText('单独查看')}
              aria-label={(focused ? uiText('恢复同屏 ') : uiText('单独查看 ')) + source.name}
              onClick={toggle}
            >
              {focused ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          )}
        </div>
      </div>
      <>
        {(status === 'stale' || status === 'paused') && source.last && (
          <div className="notice warn">{uiText('当前显示最后一次上报的快照，数据可能已过期。')}</div>
        )}
        <Metrics source={source} limit={limit} />
      </>
    </section>
  )
}

export function Dashboard() {
  const { state, filter, go, mobile } = useApp()
  const [focus, setFocus] = useState('')
  const [limit, setLimit] = useState(60)
  const consoleView = filter === 'bot' || filter === 'traffic' || filter === 'vault'
  const directory = filter === 'directory'
  const sources = panels
    .map((p) => ({
      ...p,
      source:
        state.sources.find((s) => s.id === p.id) ??
        state.sources.find((s) => s.kind === 'push' && p.match.test(s.name)),
    }))
    .filter((p) => p.source)
  const focused = sources.length > 1 && sources.some((p) => p.id === focus)
  return (
    <>
      {!(mobile && (filter === 'bot' || filter === 'traffic')) && (
        <>
          <div className="page-title board-title">
            <h1>{directory ? uiText('服务导航') : uiText('综合看板')}</h1>
            <button className="link" onClick={() => go('apps', directory ? '' : 'directory')}>
              {directory ? uiText('返回看板') : uiText('服务导航')}
            </button>
            {!mobile && !consoleView && !directory && sources.length > 0 && (
              <RuiSelect
                ariaLabel={uiText('看板趋势采样范围')}
                searchable={false}
                className="hanami-select-compact"
                value={String(limit)}
                options={[60, 120, 240].map((n) => ({
                  value: String(n),
                  label: uiText('近 ') + n + uiText(' 次采样'),
                }))}
                onChange={(v) => setLimit(Number(v))}
              />
            )}
          </div>
          <div className="board-nav">
            <div className="telemetry-tabs board-view-tabs" role="group" aria-label={uiText('看板视图')}>
              {views.map(([key, label]) => (
                <button
                  key={key}
                  aria-pressed={key === filter}
                  className={'telemetry-tab' + (key === filter ? ' is-active' : '')}
                  onClick={() => go('apps', key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      {directory ? (
        <Apps />
      ) : consoleView ? (
        <Suspense fallback={<Empty>{uiText('正在加载控制台…')}</Empty>}>
          {filter === 'bot' ? <Bot /> : filter === 'vault' ? <Vault /> : <Traffic />}
        </Suspense>
      ) : !sources.length ? (
        <Apps />
      ) : (
        <>
          <div className={'board-grid' + (focused || sources.length === 1 ? ' single-board' : '')}>
            {sources.map(
              ({ source, id, consoleKey }) =>
                source &&
                (!focused || id === focus) && (
                  <Board
                    key={source.id}
                    id={id}
                    consoleKey={consoleKey}
                    source={source}
                    limit={limit}
                    focused={focused}
                    toggle={sources.length > 1 ? () => setFocus(focused ? '' : id) : undefined}
                  />
                ),
            )}
          </div>
        </>
      )}
    </>
  )
}
