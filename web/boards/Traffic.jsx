import React, { Suspense, lazy, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LayoutGrid, RefreshCw } from 'lucide-react'
import { RuiBadge, RuiButton, RuiSelect } from '../vendor/richuff-ui/react/index.js'
import { uiText } from '../i18n'
import { useApp } from '../lib'
import FloatingNav from './FloatingNav'
import { FilterBar, Rail, Ribbon } from './traffic/components/Shell.jsx'
import { PanelSkeleton } from './traffic/components/ui.jsx'
import ChainPage from './traffic/pages/ChainPage.jsx'
import ProcsPage from './traffic/pages/ProcsPage.jsx'
import HostsPage from './traffic/pages/HostsPage.jsx'
import RoutesPage from './traffic/pages/RoutesPage.jsx'
import RecordsPage from './traffic/pages/RecordsPage.jsx'
import InspectDrawer from './traffic/components/InspectDrawer.jsx'
import { useTrafficStore, TABS } from './traffic/store.js'
import './traffic/styles.css'

const StatsPage = lazy(() => import('./traffic/pages/StatsPage.jsx'))
const ClashPage = lazy(() => import('./traffic/pages/ClashPage.jsx'))
const ManagePage = lazy(() => import('./traffic/pages/ManagePage.jsx'))

const NAV_OPTIONS = [
  { value: 'chain', label: '转发链路', shortLabel: '链路', group: '实时观测', iconName: 'network' },
  { value: 'procs', label: '进程', shortLabel: '进程', group: '实时观测', iconName: 'cpu' },
  { value: 'hosts', label: '域名', shortLabel: '域名', group: '实时观测', iconName: 'globe' },
  { value: 'routes', label: '规则', shortLabel: '规则', group: '实时观测', iconName: 'sliders' },
  { value: 'stats', label: '统计概览', shortLabel: '统计', group: '分析', iconName: 'pie-chart' },
  { value: 'records', label: '原始台账', shortLabel: '台账', group: '分析', iconName: 'table' },
  { value: 'clash', label: 'Clash 管理', shortLabel: 'Clash', group: '管理', iconName: 'settings' },
  { value: 'manage', label: '运维设置', shortLabel: '运维', group: '管理', iconName: 'database' },
]

const LazyFallback = (
  <div className="rui-card panel">
    <PanelSkeleton lines={7} />
  </div>
)

const TabSlot = memo(
  function TabSlot({ children }) {
    return children
  },
  (prev, next) => !prev.active && !next.active,
)

const FILTER_TABS = new Set(['chain', 'procs', 'hosts', 'routes', 'records'])

export default function TrafficBoard() {
  const { setSubNav, go, mobile } = useApp()
  const store = useTrafficStore()
  const [inspect, setInspect] = useState(null)
  const toolbarRef = useRef(null)
  const storeRef = useRef(store)
  storeRef.current = store

  const { tab, theme, data, offline } = store
  const [visited, setVisited] = useState(() => new Set([tab]))

  const s = data?.status || {}
  const hasData = Boolean(data)
  const badgeVariant = offline ? 'danger' : s.stale ? 'warning' : s.error ? 'danger' : s.online ? 'success' : 'warning'
  const badgeText = offline
    ? '服务未响应'
    : s.online
      ? s.node || '同步正常'
      : s.stale
        ? s.lastPoll
          ? `离线 · ${new Date(s.lastPoll).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
          : '等待同步'
        : s.error || '等待同步'
  const badgeTitle = s.error || (s.lastPoll ? '上次同步 ' + new Date(s.lastPoll).toLocaleTimeString() : '')

  const mobileHeaderActions = useMemo(() => {
    if (!mobile) return undefined
    return (
      <>
        <span className="mobile-subnav-label">Clash</span>
        {hasData ? (
          <RuiBadge className="mobile-subnav-badge" variant={badgeVariant} title={badgeTitle}>
            <span className="tl-badge-text">{badgeText}</span>
          </RuiBadge>
        ) : null}
        <div className="mobile-subnav-btns">
          <RuiButton
            variant="ghost"
            title={uiText('刷新')}
            aria-label={uiText('刷新')}
            onClick={() => storeRef.current.refresh({ priority: true })}
          >
            <RefreshCw size={15} aria-hidden />
          </RuiButton>
        </div>
      </>
    )
  }, [mobile, hasData, badgeVariant, badgeText, badgeTitle])

  useEffect(() => {
    setSubNav({
      title: 'Clash',
      activeId: tab === 'capture' ? 'chain' : tab,
      items: NAV_OPTIONS.map((o) => ({
        id: o.value,
        label: o.label,
        shortLabel: o.shortLabel,
        group: o.group,
        iconName: o.iconName,
        pinned: ['chain', 'procs', 'hosts', 'clash'].includes(o.value),
      })),
      onSelect: (v) => storeRef.current.navigate(v, { updateHash: false }),
      onBack: () => go('apps', ''),
      headerActions: mobileHeaderActions,
    })
  }, [tab, setSubNav, go, mobileHeaderActions])

  useEffect(() => () => setSubNav(null), [setSubNav])

  useEffect(() => {
    setVisited((prev) => {
      if (prev.has(tab)) return prev
      const next = new Set(prev)
      next.add(tab)
      return next
    })
  }, [tab])

  useEffect(() => {
    if (tab === 'capture') store.navigate('chain', { updateHash: false })
  }, [tab, store])

  const handleInspect = useCallback((proc, host, day) => {
    setInspect({ proc, host, day })
  }, [])
  const handleCloseInspect = useCallback(() => setInspect(null), [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const s = storeRef.current
      const searchEl = document.querySelector('.tl-board .filter-search')
      const inField = e.target.matches && e.target.matches('input, textarea, select, [contenteditable]')
      if (inField) {
        if (e.key === 'Escape' && e.target === searchEl) s.setFilters({ q: '' })
        return
      }
      const idx = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].indexOf(e.key)
      if (idx >= 0) {
        const target = TABS[idx]
        if (target && target !== 'capture') s.navigate(target, { updateHash: false })
        return
      }
      if (e.key === '/' && searchEl) {
        e.preventDefault()
        e.stopPropagation()
        requestAnimationFrame(() => {
          searchEl.focus()
          searchEl.select()
        })
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="tl-board">
      <div className="bot-toolbar" ref={toolbarRef} role="group" aria-label={uiText('Clash 流量工具栏')} style={{ marginBottom: 14 }}>
        <div className="bot-tools">
          <div className="bot-section">
            <LayoutGrid size={17} aria-hidden />
            <RuiSelect
              ariaLabel={uiText('Clash 功能')}
              searchable
              value={tab === 'capture' ? 'chain' : tab}
              options={NAV_OPTIONS}
              onChange={(v) => store.navigate(v, { updateHash: false })}
            />
          </div>
          {data ? (
            <RuiBadge
              variant={offline ? 'danger' : s.stale ? 'warning' : s.error ? 'danger' : s.online ? 'success' : 'warning'}
              title={s.error || (s.lastPoll ? '上次同步 ' + new Date(s.lastPoll).toLocaleTimeString() : '')}
            >
              <span className="tl-badge-text">
                {offline
                  ? '服务未响应'
                  : s.online
                    ? s.node || '同步正常'
                    : s.stale
                      ? s.lastPoll
                        ? `客户端离线 · ${new Date(s.lastPoll).toLocaleTimeString()}`
                        : '等待客户端同步'
                      : s.error || '等待同步'}
              </span>
            </RuiBadge>
          ) : null}
          <div className="bot-actions">
            <RuiButton
              variant="ghost"
              title={uiText('刷新')}
              aria-label={uiText('刷新')}
              onClick={() => store.refresh({ priority: true })}
            >
              <RefreshCw size={15} aria-hidden />
            </RuiButton>
          </div>
        </div>
      </div>

      <div className="app-shell">
        <div className="main-col">
          {tab === 'chain' ? <Ribbon data={data} offline={offline} /> : null}
          {FILTER_TABS.has(tab) ? <FilterBar store={store} /> : null}
          {visited.has('chain') ? (
            <TabSlot active={tab === 'chain'}>
              <ChainPage active={tab === 'chain'} data={data} store={store} onInspect={handleInspect} />
            </TabSlot>
          ) : null}
          {visited.has('procs') ? (
            <TabSlot active={tab === 'procs'}>
              <ProcsPage active={tab === 'procs'} data={data} store={store} />
            </TabSlot>
          ) : null}
          {visited.has('hosts') ? (
            <TabSlot active={tab === 'hosts'}>
              <HostsPage active={tab === 'hosts'} data={data} store={store} />
            </TabSlot>
          ) : null}
          {visited.has('routes') ? (
            <TabSlot active={tab === 'routes'}>
              <RoutesPage active={tab === 'routes'} data={data} store={store} />
            </TabSlot>
          ) : null}
          {visited.has('stats') ? (
            <TabSlot active={tab === 'stats'}>
              <Suspense fallback={LazyFallback}>
                <StatsPage active={tab === 'stats'} store={store} />
              </Suspense>
            </TabSlot>
          ) : null}
          {visited.has('clash') ? (
            <TabSlot active={tab === 'clash'}>
              <Suspense fallback={LazyFallback}>
                <ClashPage active={tab === 'clash'} store={store} />
              </Suspense>
            </TabSlot>
          ) : null}
          {visited.has('manage') ? (
            <TabSlot active={tab === 'manage'}>
              <Suspense fallback={LazyFallback}>
                <ManagePage active={tab === 'manage'} store={store} />
              </Suspense>
            </TabSlot>
          ) : null}
          {visited.has('records') ? (
            <TabSlot active={tab === 'records'}>
              <RecordsPage active={tab === 'records'} store={store} onInspect={handleInspect} />
            </TabSlot>
          ) : null}
        </div>
        <Rail data={data} theme={theme} offline={offline} />
      </div>
      <InspectDrawer target={inspect} onClose={handleCloseInspect} />
      <FloatingNav
        anchorRef={toolbarRef}
        ariaLabel={uiText('Clash 功能')}
        value={tab === 'capture' ? 'chain' : tab}
        options={NAV_OPTIONS}
        onChange={(v) => store.navigate(v, { updateHash: false })}
        onRefresh={() => store.refresh({ priority: true })}
      />
    </div>
  )
}
