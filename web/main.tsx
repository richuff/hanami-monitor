import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  PanelLeft,
  ChevronRight,
  LayoutDashboard,
  LayoutGrid,
  Server,
  Layers,
  Database,
  ScrollText,
  Settings,
  Sun,
  Moon,
  Wind,
  Bell,
  RefreshCw,
  Menu,
  Search,
  Ellipsis,
  WifiOff,
  LockKeyhole,
} from 'lucide-react'
import {
  AppContext,
  usePref,
  pages,
  request,
  errorText,
  statusOf,
  time,
  Busy,
  SaveError,
  Toast,
  type Page,
  type State,
  type Status,
  type Modal,
} from './lib'
import { Overview } from './overview'
import { Apps } from './apps'
import { Host } from './host'
import { Modals, Systems } from './systems'
import { Records, Events, Settings as Preferences } from './history'
import { RuiTooltipProvider } from './rui'
import './vendor/richuff-ui/richuff-ui.css'
import './style.css'
import './operations.css'
import './hanami-rui.css'

function GlobalPetals() {
  return (
    <div className="petals global-petals" aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => (
        <span
          key={i}
          style={{
            left: ((i * 41) % 98) + 2 + '%',
            animationDelay: -((i * 5.73) % 14) + 's',
            animationDuration: 9 + (i % 7) * 1.4 + 's',
          }}
        >
          <i style={{ animationDelay: -i + 's', animationDuration: 3 + (i % 5) / 2 + 's' }} />
        </span>
      ))}
    </div>
  )
}

const views = {
  overview: Overview,
  apps: Apps,
  host: Host,
  systems: Systems,
  records: Records,
  events: Events,
  settings: Preferences,
}
const icons = {
  overview: LayoutDashboard,
  apps: LayoutGrid,
  host: Server,
  systems: Layers,
  records: Database,
  events: ScrollText,
  settings: Settings,
}
const mobileTabs: [Page, string][] = [
  ['overview', '概览'],
  ['apps', '服务'],
  ['host', '本机'],
  ['systems', '系统'],
  ['records', '采集'],
]
function route() {
  const [page, filter = ''] = location.hash.slice(1).split('/')
  return { page: (Object.hasOwn(pages, page) ? page : 'overview') as Page, filter }
}
function Brand() {
  return (
    <div className="brand">
      <img src="/flower.svg" width="37" height="37" alt="" />
      <strong>花见</strong>
      <b>Hanami</b>
    </div>
  )
}
function SignIn({ done }: { done: () => void }) {
  const [password, setPassword] = useState(''),
    [remember, setRemember] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  return (
    <div className="center login">
      <form
        className="panel stack"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          try {
            await request('login', 'POST', { password, remember })
            done()
          } catch (e) {
            setError(errorText(e))
          } finally {
            setBusy(false)
          }
        }}
      >
        <Brand />
        <h1>登录管理台</h1>
        <label>
          管理密码
          <input
            type="password"
            required
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          记住此浏览器（30 天免输密码）
        </label>
        <SaveError msg={error} />
        <button className="btn primary" disabled={busy}>
          {busy ? <Busy /> : <LockKeyhole size={17} />}登录
        </button>
      </form>
    </div>
  )
}
function App() {
  const [{ page, filter }, setPage] = useState(route)
  const [state, setState] = useState<State>(),
    [auth, setAuth] = useState(false),
    [offline, setOffline] = useState(false)
  const [modal, open] = useState<Modal | null>(null),
    [menu, toggleMenu] = useState(false)
  const [dark, setDark] = usePref('dark', false),
    [petals, setPetals] = usePref('petals', true),
    [mini, setMini] = usePref('mini', false)
  const [minutes, setMinutes] = useState(15),
    [collecting, setCollecting] = useState(''),
    [updating, setUpdating] = useState(false)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)
  const sequence = useRef(0),
    timer = useRef(0)
  const notify = (text: string, error = false) => {
    setMessage({ text, error })
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(null), 3400)
  }
  const refresh = useCallback(async () => {
    const n = ++sequence.current
    try {
      const data = await request<State>(
        'state?minutes=' + minutes + '&day=' + new Date().setHours(0, 0, 0, 0),
      )
      if (n === sequence.current) {
        setState(data)
        setOffline(false)
      }
    } catch {
      if (n === sequence.current) setOffline(true)
    }
  }, [minutes])
  function login() {
    sequence.current++
    setAuth(true)
    open(null)
    setState(undefined)
  }
  useEffect(() => {
    const change = () => {
      setPage(route())
      toggleMenu(false)
      open(null)
      window.scrollTo(0, 0)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleMenu(false)
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        if (document.querySelector('main')) open({ kind: 'search' })
      }
    }
    const resize = () => {
      if (window.innerWidth > 960) toggleMenu(false)
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('unauthorized', login)
    window.addEventListener('keydown', key)
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('unauthorized', login)
      window.removeEventListener('keydown', key)
      window.removeEventListener('resize', resize)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    document.title = pages[page] + ' · 花见 Hanami'
  }, [page])
  useEffect(() => {
    if (auth) return
    refresh()
    const interval = window.setInterval(() => {
      if (!document.hidden) refresh()
    }, 5000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [refresh, auth])
  function go(dest: Page, f?: string) {
    location.hash = dest + (f ? '/' + f : '')
    toggleMenu(false)
    open(null)
  }
  async function collect(id?: string) {
    if (collecting) return
    setCollecting(id || '*')
    try {
      type Result = { status: Status; message: string }
      const results = id
        ? [await request<Result>('systems/' + id + '/collect', 'POST')]
        : await request<Result[]>('collect', 'POST')
      const failed = results.filter((r) => r.status === 'error')
      notify(
        !results.length
          ? '未启用任何定时采集系统'
          : failed.length
            ? id
              ? failed[0].message
              : failed.length + ' 个系统采集失败，请查看记录'
            : '已采集 ' + results.length + ' 个系统的快照',
        !!failed.length,
      )
      await refresh()
    } catch (e) {
      notify(errorText(e), true)
    } finally {
      setCollecting('')
    }
  }
  if (auth) return <SignIn done={() => setAuth(false)} />
  if (!state)
    return (
      <div className="center">
        <Brand />
        {offline ? (
          <>
            <p>暂时无法连接服务</p>
            <button className="btn" onClick={refresh}>
              重新连接
            </button>
          </>
        ) : (
          <Busy />
        )}
      </div>
    )
  const View = views[page]
  const alerts = state.sources.some((s) => !['ok', 'paused'].includes(statusOf(s, state.now)))
  return (
    <RuiTooltipProvider>
      <AppContext.Provider
        value={{
        state,
        modal,
        open,
        go,
        filter,
        petals,
        setPetals,
        dark,
        setDark,
        collecting,
        collect,
        refresh,
        notify,
        minutes,
        setMinutes,
        offline,
        login,
      }}
    >
      <div className={'layout' + (mini ? ' mini' : '') + (menu ? ' menu' : '')}>
        {menu && <button className="shade" aria-label="收起导航" onClick={() => toggleMenu(false)} />}
        <aside>
          <button aria-label="花见首页" className="home" onClick={() => go('overview')}>
            <Brand />
          </button>
          <nav>
            {(
              [
                ['工作空间', ['overview', 'apps', 'host', 'systems', 'records']],
                ['管理', ['events', 'settings']],
              ] as [string, Page[]][]
            ).map(([section, items]) => (
              <div key={section}>
                <small>{section}</small>
                {items.map((key) => {
                  const Icon = icons[key]
                  return (
                    <a
                      key={key}
                      href={'#' + key}
                      title={pages[key]}
                      onClick={() => toggleMenu(false)}
                      aria-current={page === key ? 'page' : undefined}
                    >
                      <Icon />
                      <span>{pages[key]}</span>
                    </a>
                  )
                })}
              </div>
            ))}
          </nav>
          <button className="profile" aria-label="管理员设置" onClick={() => go('settings')}>
            <span className="avatar" />
            <span className="name">
              <strong>{state.config.name}</strong>
              <small>管理员</small>
            </span>
            <Ellipsis size={17} />
          </button>
        </aside>
        <div className="right">
          <header>
            <button className="icon collapse" aria-label="切换侧栏" onClick={() => setMini(!mini)}>
              <PanelLeft />
            </button>
            <button className="icon mobile" aria-label="展开导航" onClick={() => toggleMenu(!menu)}>
              <Menu />
            </button>
            <div className="crumb">
              <span>工作台</span>
              <ChevronRight size={14} />
              <b>{pages[page]}</b>
            </div>
            <button
              className="icon global-search push"
              title="搜索系统与容器 (Ctrl+K)"
              aria-label="搜索系统与容器"
              onClick={() => open({ kind: 'search' })}
            >
              <Search />
              <kbd>Ctrl K</kbd>
            </button>
            <div className={'live' + (offline ? ' lost' : '')}>
              {offline ? <WifiOff size={15} /> : <i />}
              {offline ? '已断开连接' : '实时更新'}
              <span>{time(state.now, 'clock')}</span>
            </div>
            <button
              className="icon"
              title="刷新数据"
              aria-label="刷新数据"
              disabled={updating}
              onClick={async () => {
                setUpdating(true)
                await refresh()
                setTimeout(() => setUpdating(false), 600)
              }}
            >
              <RefreshCw size={17} className={updating ? 'spin' : ''} />
            </button>
            <i className="divider" />
            <button
              className="icon wind-toggle"
              title={petals ? '关闭全局落花' : '开启全局落花'}
              aria-label={petals ? '关闭落花' : '开启落花'}
              aria-pressed={petals}
              onClick={() => setPetals(!petals)}
            >
              <Wind size={17} />
            </button>
            <button className="icon" title="切换主题" aria-label="切换主题" onClick={() => setDark(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="icon bell"
              title="状态提醒"
              aria-label="状态提醒"
              onClick={() => open({ kind: 'alerts' })}
            >
              <Bell />
              {alerts && <i />}
            </button>
          </header>
          <main key={page + filter}>
            <View />
          </main>
        </div>
        <div className="mobile-tabbar" role="navigation" aria-label="移动端快捷导航">
          {mobileTabs.map(([key, shortLabel]) => {
            const Icon = icons[key]
            return (
              <a
                key={key}
                href={'#' + key}
                aria-current={page === key ? 'page' : undefined}
                onClick={() => toggleMenu(false)}
              >
                <Icon size={19} />
                <span>{shortLabel}</span>
              </a>
            )
          })}
        </div>
      </div>
      {petals && <GlobalPetals />}
      <Modals />
      {message && <Toast message={message} />}
    </AppContext.Provider>
    </RuiTooltipProvider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
