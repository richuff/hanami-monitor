import { uiText } from '../i18n'
import { useApp } from '../lib'
import { LayoutGrid, Cpu, RefreshCw, ScrollText, ArchiveRestore } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { RuiButton, RuiSelect } from '../vendor/richuff-ui/react/index.js'
import FloatingNav from './FloatingNav'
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
  const toolbarRef = useRef(null)
  const scopeRef = useRef(s)
  scopeRef.current = s
  const Page = pages[s.currentTab]
  setRefTarget(s)
  const models = s.activeProvider?.models || []
  const modelsKey = models.join('\0')
  const activePrimaryModel = s.activeProvider?.primary_model || ''
  const tabOptions = s.tabs.map((t) => ({ label: t.name, value: t.id }))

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
              onChange={(m) => {
                if (confirm(uiText('切换主模型为 {model}？').replace('{model}', () => m)))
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
    })
  }, [s.currentTab, s.tabs, setSubNav, go, mobileHeaderActions])

  useEffect(() => () => setSubNav(null), [setSubNav])

  return (
    <>
      <div className="bot-toolbar bot-toolbar--ai" ref={toolbarRef} role="group" aria-label={uiText('AI Bot 工具栏')}>
        <div className="bot-tools">
          <div className="bot-section">
            <LayoutGrid size={17} aria-hidden />
            <RuiSelect
              ariaLabel={uiText('AI Bot 功能')}
              searchable
              value={s.currentTab}
              options={tabOptions}
              onChange={(v) => {
                s.currentTab = v
              }}
            />
          </div>
          {!!models.length && (
            <div className="bot-model">
              <Cpu size={16} aria-hidden />
              <RuiSelect
                ariaLabel={uiText('切换主模型')}
                value={s.activeProvider.primary_model}
                options={models.map((m) => ({ label: m, value: m }))}
                onChange={(m) => {
                  if (confirm(uiText('切换主模型为 {model}？').replace('{model}', () => m)))
                    s.quickSwitchActivePrimaryModel(m)
                }}
              />
            </div>
          )}
          <div className="bot-actions">
            <RuiButton
              variant="ghost"
              title={uiText('刷新')}
              aria-label={uiText('刷新')}
              onClick={() => s.refreshTab()}
            >
              <RefreshCw size={15} aria-hidden />
            </RuiButton>
            <RuiButton
              variant="ghost"
              title={uiText('实时日志')}
              aria-label={uiText('实时日志')}
              onClick={s.openLogsModal}
            >
              <ScrollText size={15} aria-hidden />
              <span className="bot-action-label">{uiText('实时日志')}</span>
            </RuiButton>
            <RuiButton
              variant="ghost"
              title={uiText('备份与恢复')}
              aria-label={uiText('备份与恢复')}
              onClick={s.openBackupModal}
            >
              <ArchiveRestore size={15} aria-hidden />
              <span className="bot-action-label">{uiText('备份与恢复')}</span>
            </RuiButton>
          </div>
        </div>
      </div>
      <div className="bot-body">
        {Page ? <Page /> : renderBotViews(s, {})}
        {renderBotDialogs(s, {})}
      </div>
      <FloatingNav
        anchorRef={toolbarRef}
        ariaLabel={uiText('AI Bot 功能')}
        value={s.currentTab}
        options={tabOptions}
        onChange={(v) => {
          s.currentTab = v
        }}
        onRefresh={() => s.refreshTab()}
      />
    </>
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
