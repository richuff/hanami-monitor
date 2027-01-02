import { uiText } from '../i18n'
import { askConfirm } from '../confirm'
import { useApp } from '../lib'
import { Cpu, RefreshCw, ScrollText, ArchiveRestore } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { RuiButton, RuiSelect } from '../vendor/richuff-ui/react/index.js'
import { DashboardContext, useDashboardScope } from './bot/context/DashboardContext'
import { createStore } from './bot/store'
import { setRefTarget } from './bot/bridge/reactHelpers'
import { renderBotViews, renderBotDialogs } from './bot/generated/DashboardRender'
import { ProvidersPage } from './bot/pages/ProvidersPage'
import { DailyStatsPage } from './bot/pages/DailyStatsPage'
import { PromptsPage } from './bot/pages/PromptsPage'
import { CircuitBreakerPage } from './bot/pages/CircuitBreakerPage'
import { ToolsPage } from './bot/pages/ToolsPage'
import { PluginsPage } from './bot/pages/PluginsPage'
import './bot/utilities.css'
import './bot/console.css'

const pages = {
  providers: ProvidersPage,
  daily_stats: DailyStatsPage,
  prompts: PromptsPage,
  circuit_breaker: CircuitBreakerPage,
  tools: ToolsPage,
  plugins: PluginsPage,
}
function BotContent() {
  const { setSubNav, go, mobile } = useApp()
  const s = useDashboardScope()
  const scopeRef = useRef(s)
  scopeRef.current = s
  const Page = pages[s.currentTab]
  setRefTarget(s)
  const models = s.activeProvider?.models || []
  const modelsKey = models.join('\0')
  const activePrimaryModel = s.activeProvider?.primary_model || ''

  const mobileHeaderActions = useMemo(() => {
    if (!mobile) return undefined
    const modelList = modelsKey ? modelsKey.split('\0') : []
    return (
      <>
        {modelList.length > 0 ? (
          <div className="mobile-subnav-model">
            <RuiSelect
              ariaLabel={uiText('切换主模型')}
              value={activePrimaryModel}
              options={modelList.map((m) => ({ label: m, value: m }))}
              onChange={async (m) => {
                if (await askConfirm(uiText('切换主模型为 {model}？').replace('{model}', () => m), { danger: false }))
                  scopeRef.current.quickSwitchActivePrimaryModel(m)
              }}
            />
          </div>
        ) : (
          <span className="mobile-subnav-label">AI Bot</span>
        )}
        <div className="mobile-subnav-btns">
          <RuiButton
            variant="ghost"
            title={uiText('刷新')}
            aria-label={uiText('刷新')}
            onClick={() => scopeRef.current.refreshTab()}
          >
            <RefreshCw size={15} aria-hidden />
          </RuiButton>
          <RuiButton
            variant="ghost"
            title={uiText('实时日志')}
            aria-label={uiText('实时日志')}
            onClick={() => scopeRef.current.openLogsModal()}
          >
            <ScrollText size={15} aria-hidden />
          </RuiButton>
          <RuiButton
            variant="ghost"
            title={uiText('备份与恢复')}
            aria-label={uiText('备份与恢复')}
            onClick={() => scopeRef.current.openBackupModal()}
          >
            <ArchiveRestore size={15} aria-hidden />
          </RuiButton>
        </div>
      </>
    )
  }, [mobile, modelsKey, activePrimaryModel])

  const desktopHeaderActions = useMemo(() => {
    if (mobile) return undefined
    const modelList = modelsKey ? modelsKey.split('\0') : []
    return (
      <>
        {modelList.length > 0 && (
          <div className="desktop-subnav-model">
            <Cpu size={15} aria-hidden />
            <RuiSelect
              ariaLabel={uiText('切换主模型')}
              value={activePrimaryModel}
              options={modelList.map((m) => ({ label: m, value: m }))}
              onChange={async (m) => {
                if (await askConfirm(uiText('切换主模型为 {model}？').replace('{model}', () => m), { danger: false }))
                  scopeRef.current.quickSwitchActivePrimaryModel(m)
              }}
            />
          </div>
        )}
        <div className="desktop-subnav-btns">
          <RuiButton
            variant="ghost"
            title={uiText('刷新')}
            aria-label={uiText('刷新')}
            onClick={() => scopeRef.current.refreshTab()}
          >
            <RefreshCw size={15} aria-hidden />
          </RuiButton>
          <RuiButton
            variant="ghost"
            title={uiText('实时日志')}
            aria-label={uiText('实时日志')}
            onClick={() => scopeRef.current.openLogsModal()}
          >
            <ScrollText size={15} aria-hidden />
            <span>{uiText('实时日志')}</span>
          </RuiButton>
          <RuiButton
            variant="ghost"
            title={uiText('备份与恢复')}
            aria-label={uiText('备份与恢复')}
            onClick={() => scopeRef.current.openBackupModal()}
          >
            <ArchiveRestore size={15} aria-hidden />
            <span>{uiText('备份与恢复')}</span>
          </RuiButton>
        </div>
      </>
    )
  }, [mobile, modelsKey, activePrimaryModel])

  useEffect(() => {
    setSubNav({
      title: 'AI Bot',
      activeId: s.currentTab,
      items: s.tabs.map((t) => ({
        id: t.id,
        label: t.name,
        shortLabel: t.shortName || t.name,
        group: t.group,
        iconName: typeof t.icon === 'string' ? t.icon.replace(/^lucide-/, '') : undefined,
        pinned: ['overview', 'providers', 'memories', 'traces'].includes(t.id),
      })),
      onSelect: (v) => {
        scopeRef.current.currentTab = v
      },
      onBack: () => go('apps', ''),
      headerActions: mobileHeaderActions,
      desktopHeaderActions,
    })
  }, [s.currentTab, s.tabs, setSubNav, go, mobileHeaderActions, desktopHeaderActions])

  useEffect(() => () => setSubNav(null), [setSubNav])

  return (
    <div className="bot-body">
      {Page ? <Page /> : renderBotViews(s, {})}
      {renderBotDialogs(s, {})}
    </div>
  )
}
export default function Bot() {
  const [store] = useState(createStore)
  useEffect(() => store.mount(), [store])
  return (
    <DashboardContext.Provider value={store}>
      <BotContent />
    </DashboardContext.Provider>
  )
}
