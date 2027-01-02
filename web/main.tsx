import { uiText, english, switchLabel, switchLanguage } from './i18n'
import { ConfirmHost } from './confirm'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Languages,
  PanelLeft,
  ChevronRight,
  LayoutDashboard,
  LayoutGrid,
  Server,
  Layers,
  Database,
  SlidersHorizontal,
  ScrollText,
  Settings,
  Sun,
  Moon,
  Wind,
  Bell,
  RefreshCw,
  Compass,
  Ellipsis,
  WifiOff,
  LockKeyhole,
  FolderUp,
  Clipboard,
  Menu,
  X,
  ArrowUp,
  ArrowLeft,
  BarChart3,
  Brain,
  PenTool,
  Wrench,
  Terminal,
  Puzzle,
  ShieldAlert,
  MessageSquareText,
  Activity,
  UserCog,
  Clock,
  Users,
  Network,
  Cpu,
  Globe,
  PieChart,
  Table2,
} from 'lucide-react'
import {
  AppContext,
  usePref,
  pages,
  request,
  setEntryHost,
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
  type SubNavConfig,
  type SubNavItem,
} from './lib'
import { Overview } from './overview'
import { Dashboard } from './dashboard'
import { Host } from './host'
import { Modals, Systems, Collection } from './systems'
import { Records, Events } from './history'
import { Files } from './files'
import { ClipboardPage } from './clipboard'
import { RuiCheckbox, RuiTooltipProvider } from './rui'
import { RuiDropdown } from './vendor/richuff-ui/react/index.js'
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
  apps: Dashboard,
  host: Host,
  systems: Systems,
  records: Records,
  files: Files,
  clipboard: ClipboardPage,
  collection: Collection,
  events: Events,
  settings: Overview,
}
const icons = {
  overview: LayoutDashboard,
  apps: LayoutGrid,
  host: Server,
  systems: Layers,
  records: Database,
  files: FolderUp,
  clipboard: Clipboard,
  collection: SlidersHorizontal,
  events: ScrollText,
  settings: Settings,
}
const mobileTabs: [Page, string][] = [
  ['overview', uiText('概览')],
  ['apps', uiText('看板')],
  ['host', uiText('本机')],
  ['systems', uiText('系统')],
  ['records', uiText('历史')],
  ['files', uiText('文件')],
  ['clipboard', uiText('剪贴')],
]
function route() {
  const [page, filter = ''] = location.hash.slice(1).split('/')
  if (page === 'settings') return { page: 'overview' as Page, filter: '' }
  return { page: (Object.hasOwn(pages, page) ? page : 'overview') as Page, filter }
}
function LanguageButton() {
  return (
    <button
      type="button"
      className="icon language-switch"
      lang={english ? 'zh-CN' : 'en'}
      onClick={switchLanguage}
      title={switchLabel}
      aria-label={switchLabel}
    >
      <Languages size={16} />
      {english ? '中文' : 'EN'}
    </button>
  )
}
function Brand() {
  return (
    <div className="brand">
      <img src="/flower.svg" width="37" height="37" alt="" />
      {!english && <strong>花见</strong>}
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
        <div className="login-brand">
          <Brand />
          <LanguageButton />
        </div>
        <h1>{uiText('登录管理台')}</h1>
        <label>
          {uiText('管理密码')}
          <input
            type="password"
            required
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <RuiCheckbox
          className="check"
          checked={remember}
          onChange={setRemember}
          label={uiText('记住此浏览器（30 天免输密码）')}
        />
        <SaveError msg={error} />
        <button className="btn primary" disabled={busy}>
          {busy ? <Busy /> : <LockKeyhole size={17} />}
          {uiText('登录')}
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
  const [modal, open] = useState<Modal | null>(null)
  const [mobile, setMobile] = useState(() => window.innerWidth <= 960)
  const [navOpen, setNavOpen] = useState(false)
  const [subNav, setSubNav] = useState<SubNavConfig | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [dark, setDark] = usePref('dark', false),
    [petals, setPetals] = usePref('petals', true),
    [desktopNotify, setDesktopNotifyPref] = usePref('desktopNotify', false),
    [mini, setMini] = usePref('mini', false)
  const prevAlertsRef = useRef<Set<string> | null>(null)
  const [minutes, setMinutes] = useState(15),
    [collecting, setCollecting] = useState(''),
    [updating, setUpdating] = useState(false),
    [refreshKey, setRefreshKey] = useState(0)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)
  const sequence = useRef(0),
    timer = useRef(0)
  const notify = useCallback((text: string, error = false) => {
    setMessage({ text, error })
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(null), 3400)
  }, [])
  const setDesktopNotify = useCallback(
    (next: boolean) => {
      if (!next) {
        setDesktopNotifyPref(false)
        return
      }
      if (typeof Notification === 'undefined') {
        notify(uiText('当前浏览器不支持桌面通知'), true)
        return
      }
      if (Notification.permission === 'granted') {
        setDesktopNotifyPref(true)
        notify(uiText('已开启桌面通知提醒'))
      } else if (Notification.permission === 'denied') {
        notify(uiText('浏览器已拒绝通知权限，请在站点设置中开启'), true)
      } else {
        void Notification.requestPermission().then((perm) => {
          if (perm === 'granted') {
            setDesktopNotifyPref(true)
            notify(uiText('已开启桌面通知提醒'))
          } else {
            notify(uiText('未授予桌面通知权限'), true)
          }
        })
      }
    },
    [notify, setDesktopNotifyPref],
  )
  const fetchState = useCallback(
    async (feedback = false) => {
      const n = ++sequence.current
      try {
        const data = await request<State>(
          'state?minutes=' +
            minutes +
            '&day=' +
            new Date().setHours(0, 0, 0, 0) +
            '&_t=' +
            Date.now(),
        )
        if (n === sequence.current) {
          setEntryHost(data.config.entryHost)
          const bad = new Set(
            data.sources
              .filter((s) => s.enabled && !['ok', 'paused'].includes(statusOf(s, data.now)))
              .map((s) => s.id),
          )
          if (
            prevAlertsRef.current &&
            desktopNotify &&
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            const newlyBad = data.sources.filter(
              (s) => bad.has(s.id) && !prevAlertsRef.current!.has(s.id),
            )
            if (newlyBad.length) {
              new Notification(uiText('花见监控告警'), {
                body: newlyBad.map((s) => s.name).join('、') + uiText(' 状态异常'),
              })
            }
          }
          prevAlertsRef.current = bad
          setState(data)
          setOffline(false)
          if (feedback) notify(uiText('已刷新数据'))
        }
      } catch (e) {
        if (n === sequence.current) {
          setOffline(true)
          if (feedback) notify(errorText(e), true)
        }
      }
    },
    [minutes, notify],
  )
  const refresh = useCallback(async () => {
    await fetchState(false)
  }, [fetchState])
  async function logout() {
    try {
      await request('logout', 'POST')
      login()
    } catch (e) {
      notify(errorText(e), true)
    }
  }
  function login() {
    sequence.current++
    setAuth(true)
    open(null)
    setState(undefined)
  }
  useEffect(() => {
    const syncSettingsHash = () => {
      if (location.hash.slice(1).split('/')[0] !== 'settings') return false
      history.replaceState(null, '', '#overview')
      open({ kind: 'settings' })
      return true
    }
    syncSettingsHash()
    const change = () => {
      setPage(route())
      setNavOpen(false)
      setScrolled(false)
      if (!syncSettingsHash()) open(null)
      window.scrollTo(0, 0)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNavOpen(false)
      }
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
      const next = window.innerWidth <= 960
      setMobile(next)
      if (!next) setNavOpen(false)
    }
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('hashchange', change)
    window.addEventListener('unauthorized', login)
    window.addEventListener('keydown', key)
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('unauthorized', login)
      window.removeEventListener('keydown', key)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    document.title = pages[page] + uiText(' · 花见 Hanami')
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
  const go = useCallback((dest: Page, f?: string) => {
    if (dest === 'settings') {
      open({ kind: 'settings' })
      return
    }
    location.hash = dest + (f ? '/' + f : '')
    open(null)
  }, [])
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
          ? uiText('未启用任何定时采集系统')
          : failed.length
            ? id
              ? failed[0].message
              : failed.length + uiText(' 个系统采集失败，请查看记录')
            : uiText('已采集 ') + results.length + uiText(' 个系统的快照'),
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
            <p>{uiText('暂时无法连接服务')}</p>
            <button className="btn" onClick={() => void fetchState(true)}>
              {uiText('重新连接')}
            </button>
          </>
        ) : (
          <Busy />
        )}
      </div>
    )
  const activeSubNav =
    page === 'apps' && (filter === 'traffic' || filter === 'bot') ? subNav : null
  const compactSubHeader = Boolean(mobile && activeSubNav?.headerActions)
  const desktopSubHeader = Boolean(!mobile && activeSubNav?.desktopHeaderActions)
  const bottomSubItems = activeSubNav
    ? (activeSubNav.items.some((i) => i.pinned)
        ? activeSubNav.items.filter((i) => i.pinned)
        : activeSubNav.items
      ).slice(0, 6)
    : []
  const hasMoreSubNav = Boolean(activeSubNav && activeSubNav.items.length > bottomSubItems.length)
  const moreSubNavActive = Boolean(
    hasMoreSubNav && activeSubNav && !bottomSubItems.some((i) => i.id === activeSubNav.activeId),
  )
  const subNavIconMap: Record<string, typeof LayoutGrid> = {
    'layout-dashboard': LayoutDashboard,
    'bar-chart-3': BarChart3,
    brain: Brain,
    'pen-tool': PenTool,
    wrench: Wrench,
    terminal: Terminal,
    puzzle: Puzzle,
    server: Server,
    'shield-alert': ShieldAlert,
    'message-square-text': MessageSquareText,
    activity: Activity,
    'user-cog': UserCog,
    clock: Clock,
    users: Users,
    settings: Settings,
    network: Network,
    cpu: Cpu,
    globe: Globe,
    sliders: SlidersHorizontal,
    'pie-chart': PieChart,
    table: Table2,
    database: Database,
    'layout-grid': LayoutGrid,
  }
  const subIcon = (name?: string) => (name && subNavIconMap[name]) || LayoutGrid
  const groupSubItems = (items: SubNavItem[]) => {
    const groups: [string, SubNavItem[]][] = []
    const index = new Map<string, SubNavItem[]>()
    for (const item of items) {
      const g = item.group || uiText('功能菜单')
      let list = index.get(g)
      if (!list) {
        list = []
        index.set(g, list)
        groups.push([g, list])
      }
      list.push(item)
    }
    return groups
  }
  const View = views[page]
  const alertCount = state.sources.filter((s) => !['ok', 'paused'].includes(statusOf(s, state.now))).length
  const alerts = alertCount > 0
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
          desktopNotify,
          setDesktopNotify,
          dark,
          setDark,
          collecting,
          collect,
          refresh,
          notify,
          minutes,
          setMinutes,
          offline,
          logout,
          mobile,
          refreshKey,
          setSubNav,
        }}
      >
        <div className={'layout' + (mini ? ' mini' : '') + (mobile ? ' is-mobile' : '')}>
          {!mobile && (
            <aside>
              <button aria-label={uiText('花见首页')} className="home" onClick={() => go('overview')}>
                <Brand />
              </button>
              <nav aria-label={activeSubNav ? activeSubNav.title : uiText('主导航')}>
                {activeSubNav ? (
                  <>
                    <div>
                      <button
                        type="button"
                        className="aside-subnav-back"
                        title={uiText('返回综合看板')}
                        onClick={activeSubNav.onBack}
                      >
                        <ArrowLeft />
                        <span>{uiText('返回综合看板')}</span>
                      </button>
                    </div>
                    {groupSubItems(activeSubNav.items).map(([section, items]) => (
                      <div key={section}>
                        <small>{section}</small>
                        {items.map((item) => {
                          const Icon = subIcon(item.iconName)
                          return (
                            <button
                              key={item.id}
                              type="button"
                              className="aside-subnav-item"
                              title={item.label}
                              aria-current={activeSubNav.activeId === item.id ? 'page' : undefined}
                              onClick={() => activeSubNav.onSelect(item.id)}
                            >
                              <Icon />
                              <span>{item.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    ))}
                  </>
                ) : (
                  (
                    [
                      [uiText('工作空间'), ['overview', 'apps', 'host', 'systems', 'records', 'files', 'clipboard']],
                      [uiText('管理'), ['collection', 'events']],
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
                            aria-current={page === key ? 'page' : undefined}
                          >
                            <Icon />
                            <span>{pages[key]}</span>
                          </a>
                        )
                      })}
                    </div>
                  ))
                )}
              </nav>
              <button className="profile" aria-label={uiText('管理员设置')} onClick={() => open({ kind: 'settings' })}>
                <span className="avatar" />
                <span className="name">
                  <strong>{state.config.name}</strong>
                  <small>{uiText('管理员')}</small>
                </span>
                <Ellipsis size={17} />
              </button>
            </aside>
          )}
          <div className="right">
            <header>
              {mobile ? (
                <button
                  type="button"
                  className="icon mobile-menu-btn"
                  aria-label={uiText('打开导航菜单')}
                  aria-expanded={navOpen}
                  onClick={() => setNavOpen(true)}
                >
                  <Menu size={20} />
                </button>
              ) : (
                <button
                  className="icon collapse"
                  aria-label={uiText('切换侧栏')}
                  onClick={() => setMini(!mini)}
                >
                  <PanelLeft />
                </button>
              )}
              <div className="crumb">
                {mobile && activeSubNav ? (
                  <>
                    <button
                      type="button"
                      className="crumb-back"
                      aria-label={uiText('返回综合看板')}
                      onClick={activeSubNav.onBack}
                    >
                      <ArrowLeft size={16} />
                    </button>
                    {!compactSubHeader && <b>{activeSubNav.title}</b>}
                  </>
                ) : (
                  <>
                    <span>{uiText('工作台')}</span>
                    <ChevronRight size={14} />
                    <b>{page === 'apps' && filter === 'directory' ? uiText('服务导航') : pages[page]}</b>
                  </>
                )}
              </div>
              {compactSubHeader ? (
                <div className="mobile-subnav-actions">{activeSubNav?.headerActions}</div>
              ) : desktopSubHeader ? (
                <div className="desktop-subnav-actions">
                  {offline && (
                    <div className="live lost">
                      <WifiOff size={15} />
                      {uiText('已断开连接')}
                    </div>
                  )}
                  {activeSubNav?.desktopHeaderActions}
                  <i className="divider" />
                  <button
                    className="icon"
                    title={uiText('切换主题')}
                    aria-label={uiText('切换主题')}
                    onClick={() => setDark(!dark)}
                  >
                    {dark ? <Sun /> : <Moon />}
                  </button>
                  <button
                    className="icon bell"
                    title={uiText('状态提醒')}
                    aria-label={uiText('状态提醒')}
                    onClick={() => open({ kind: 'alerts' })}
                  >
                    <Bell />
                    {alerts && <i />}
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className={'icon global-search push' + (page === 'apps' && filter === 'directory' ? ' is-active' : '')}
                    title={uiText('服务导航')}
                    aria-label={uiText('服务导航')}
                    aria-current={page === 'apps' && filter === 'directory' ? 'page' : undefined}
                    onClick={() => go('apps', 'directory')}
                  >
                    <Compass size={17} />
                    <span className="nav-btn-label">{uiText('服务导航')}</span>
                  </button>
                  <div className={'live' + (offline ? ' lost' : '')}>
                    {offline ? <WifiOff size={15} /> : <i />}
                    {offline ? uiText('已断开连接') : uiText('实时更新')}
                    <span>{time(state.now, 'clock')}</span>
                  </div>
                  <button
                    type="button"
                    className="icon"
                    title={uiText('刷新数据')}
                    aria-label={uiText('刷新数据')}
                    disabled={updating}
                    onClick={async () => {
                      setUpdating(true)
                      await fetchState(true)
                      setRefreshKey((k) => k + 1)
                      setTimeout(() => setUpdating(false), 600)
                    }}
                  >
                    <RefreshCw size={17} className={updating ? 'spin' : ''} />
                  </button>
                  {!mobile && <LanguageButton />}
                  <i className="divider" />
                  <button
                    className="icon wind-toggle"
                    title={petals ? uiText('关闭全局落花') : uiText('开启全局落花')}
                    aria-label={petals ? uiText('关闭落花') : uiText('开启落花')}
                    aria-pressed={petals}
                    onClick={() => setPetals(!petals)}
                  >
                    <Wind size={17} />
                  </button>
                  <button
                    className="icon"
                    title={uiText('切换主题')}
                    aria-label={uiText('切换主题')}
                    onClick={() => setDark(!dark)}
                  >
                    {dark ? <Sun /> : <Moon />}
                  </button>
                  {!mobile && (
                    <button
                      className="icon bell"
                      title={uiText('状态提醒')}
                      aria-label={uiText('状态提醒')}
                      onClick={() => open({ kind: 'alerts' })}
                    >
                      <Bell />
                      {alerts && <i />}
                    </button>
                  )}
                </>
              )}
              {mobile && (
                <RuiDropdown
                  key={page}
                  className="account-menu"
                  items={[
                    {
                      key: 'alerts',
                      label: alertCount > 0 ? `${uiText('状态提醒')} (${alertCount})` : uiText('状态提醒'),
                      icon: alertCount > 0 ? 'triangle-alert' : 'info',
                      danger: alertCount > 0,
                    },
                    { key: 'theme', label: dark ? uiText('浅色模式') : uiText('暗色模式'), icon: dark ? 'toggle-right' : 'toggle-left' },
                    { key: 'petals', label: petals ? uiText('关闭落花') : uiText('开启落花'), icon: 'sparkles' },
                    { key: 'language', label: switchLabel, icon: 'message-square-text' },
                    { key: 'collection', label: pages.collection, icon: 'clock' },
                    { key: 'events', label: pages.events, icon: 'activity' },
                    { key: 'settings', label: pages.settings, icon: 'settings' },
                    ...(state.config.auth
                      ? [
                          {
                            key: 'logout',
                            label: uiText('退出登录'),
                            icon: 'circle-x',
                            divided: true,
                            danger: true,
                          },
                        ]
                      : []),
                  ]}
                  onSelect={(key) => {
                    if (key === 'alerts') open({ kind: 'alerts' })
                    else if (key === 'theme') setDark(!dark)
                    else if (key === 'petals') setPetals(!petals)
                    else if (key === 'language') switchLanguage()
                    else if (key === 'logout') void logout()
                    else if (key === 'settings') open({ kind: 'settings' })
                    else if (key === 'collection' || key === 'events') go(key)
                  }}
                >
                  <button
                    className="account-trigger"
                    aria-label={alertCount > 0 ? `${uiText('管理员菜单')}（${alertCount} ${uiText('条提醒')}）` : uiText('管理员菜单')}
                    aria-haspopup="menu"
                  >
                    <span className="avatar" />
                    {alerts && <i className="avatar-alert-dot" aria-hidden="true" />}
                  </button>
                </RuiDropdown>
              )}
            </header>
            <main key={page + filter}>
              <View />
            </main>
          </div>
          {mobile && navOpen && (
            <div
              className="rui-drawer-backdrop mobile-nav-backdrop"
              role="presentation"
              onClick={() => setNavOpen(false)}
            >
              <nav
                className="mobile-nav-drawer"
                aria-label={activeSubNav ? activeSubNav.title : uiText('移动端导航菜单')}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mobile-nav-drawer__head">
                  {activeSubNav ? (
                    <div className="mobile-subnav-title">
                      <strong>{activeSubNav.title}</strong>
                      <small>{uiText('功能导航')}</small>
                    </div>
                  ) : (
                    <Brand />
                  )}
                  <button
                    type="button"
                    className="icon"
                    aria-label={uiText('关闭导航菜单')}
                    onClick={() => setNavOpen(false)}
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="mobile-nav-drawer__body">
                  {activeSubNav ? (
                    <>
                      <div className="mobile-nav-drawer__group">
                        <button
                          type="button"
                          className="mobile-subnav-back"
                          onClick={() => {
                            setNavOpen(false)
                            activeSubNav.onBack()
                          }}
                        >
                          <ArrowLeft size={17} />
                          <span>{uiText('返回综合看板')}</span>
                        </button>
                      </div>
                      {groupSubItems(activeSubNav.items).map(([section, items]) => (
                        <div key={section} className="mobile-nav-drawer__group">
                          <small>{section}</small>
                          {items.map((item) => {
                            const Icon = subIcon(item.iconName)
                            return (
                              <button
                                key={item.id}
                                type="button"
                                className="mobile-subnav-item"
                                aria-current={activeSubNav.activeId === item.id ? 'page' : undefined}
                                onClick={() => {
                                  setNavOpen(false)
                                  activeSubNav.onSelect(item.id)
                                }}
                              >
                                <Icon size={17} />
                                <span>{item.label}</span>
                              </button>
                            )
                          })}
                        </div>
                      ))}
                    </>
                  ) : (
                    (
                      [
                        [uiText('工作空间'), ['overview', 'apps', 'host', 'systems', 'records', 'files', 'clipboard']],
                        [uiText('管理'), ['collection', 'events']],
                      ] as [string, Page[]][]
                    ).map(([section, items]) => (
                      <div key={section} className="mobile-nav-drawer__group">
                        <small>{section}</small>
                        {items.map((key) => {
                          const Icon = icons[key]
                          return (
                            <a
                              key={key}
                              href={'#' + key}
                              aria-current={page === key ? 'page' : undefined}
                              onClick={() => setNavOpen(false)}
                            >
                              <Icon size={18} />
                              <span>{pages[key]}</span>
                            </a>
                          )
                        })}
                      </div>
                    ))
                  )}
                </div>
              </nav>
            </div>
          )}
          {mobile && (
            <>
              {activeSubNav ? (
                <div
                  className={'mobile-tabbar' + (scrolled ? ' is-hidden' : '')}
                  role="navigation"
                  aria-label={activeSubNav.title + uiText(' 导航')}
                  aria-hidden={scrolled}
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(1, bottomSubItems.length + (hasMoreSubNav ? 1 : 0))}, minmax(0, 1fr))`,
                  }}
                >
                  {bottomSubItems.map((item) => {
                    const Icon = subIcon(item.iconName)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        tabIndex={scrolled ? -1 : 0}
                        aria-current={activeSubNav.activeId === item.id ? 'page' : undefined}
                        onClick={() => activeSubNav.onSelect(item.id)}
                      >
                        <Icon size={18} />
                        <span>{item.shortLabel || item.label}</span>
                      </button>
                    )
                  })}
                  {hasMoreSubNav && (
                    <button
                      key="__more__"
                      type="button"
                      tabIndex={scrolled ? -1 : 0}
                      aria-label={uiText('全部功能菜单')}
                      aria-current={moreSubNavActive ? 'page' : undefined}
                      onClick={() => setNavOpen(true)}
                    >
                      <LayoutGrid size={18} />
                      <span>{uiText('更多')}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div
                  className={'mobile-tabbar' + (scrolled ? ' is-hidden' : '')}
                  role="navigation"
                  aria-label={uiText('移动端快捷导航')}
                  aria-hidden={scrolled}
                >
                  {mobileTabs.map(([key, shortLabel]) => {
                    const Icon = icons[key]
                    return (
                      <a
                        key={key}
                        href={'#' + key}
                        tabIndex={scrolled ? -1 : 0}
                        aria-current={page === key ? 'page' : undefined}
                      >
                        <Icon size={18} />
                        <span>{shortLabel}</span>
                      </a>
                    )
                  })}
                </div>
              )}
              <button
                type="button"
                className={'mobile-scroll-top' + (scrolled ? ' is-visible' : '')}
                aria-label={uiText('返回顶部')}
                title={uiText('返回顶部')}
                aria-hidden={!scrolled}
                tabIndex={scrolled ? 0 : -1}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <ArrowUp size={20} />
              </button>
            </>
          )}
        </div>
        {petals && <GlobalPetals />}
        <Modals />
        <ConfirmHost />
        {message && <Toast message={message} />}
      </AppContext.Provider>
    </RuiTooltipProvider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
