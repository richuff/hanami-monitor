import { uiText } from '../../../i18n';
import React, { useMemo, useState } from 'react';
import {
  RuiBadge,
  RuiButton,
  RuiCard,
  RuiEmpty,
  RuiIcon,
  RuiModal,
  RuiSkeleton,
  RuiSwitch,
  RuiTag,
} from '../../../vendor/richuff-ui/react/index.js';
import { useDashboardScope } from '../context/DashboardContext.tsx';
import { useReactiveSnapshot } from '../bridge/useReactiveSnapshot.ts';

interface PluginItem {
  name: string;
  displayName?: string;
  version?: string;
  author?: string;
  description?: string;
  setting?: {
    enable?: boolean;
    priority?: number;
    event?: string[];
    hide?: boolean;
  };
  config?: Record<string, unknown>;
}

export function PluginsPage(): React.ReactElement {
  const scope = useDashboardScope() as any;
  const [detailPluginName, setDetailPluginName] = useState<string | null>(null);

  const state = useReactiveSnapshot(() => ({
    pluginsList: (Array.isArray(scope.pluginsList) ? [...scope.pluginsList] : []) as PluginItem[],
    pluginsLoading: Boolean(scope.pluginsLoading),
    reloadingPlugins: Boolean(scope.reloadingPlugins),
    togglingPluginName: String(scope.togglingPluginName || ''),
  }));

  const enabledCount = useMemo(
    () => state.pluginsList.filter((p) => p.setting?.enable).length,
    [state.pluginsList],
  );
  const configuredCount = useMemo(
    () => state.pluginsList.filter((p) => Object.keys(p.config || {}).length > 0).length,
    [state.pluginsList],
  );
  const detailPlugin = useMemo(
    () => (detailPluginName ? state.pluginsList.find((p) => p.name === detailPluginName) || null : null),
    [detailPluginName, state.pluginsList],
  );

  return (
    <div className="space-y-4 ui-tab-enter">
      {/* Compact Header & 3-Col Summary Strip */}
      <RuiCard className="bot-compact-card">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 bot-nowrap">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className="text-base font-semibold text-slate-900 flex items-center gap-1.5 truncate">
                  <RuiIcon name="puzzle" size={17} className="text-brand-600 shrink-0" />
                  <span className="truncate">{uiText('外置插件')}</span>
                </h2>
                <RuiBadge variant="brand" className="bot-mobile-hide">
                  {uiText('热插拔')}
                </RuiBadge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 bot-mobile-hide">
                {uiText('纳管外置扩展插件，支持在线热启停与参数持久化。')}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 bot-nowrap">
              <RuiButton
                variant="secondary"
                size="sm"
                icon="refresh-cw"
                loading={state.pluginsLoading}
                tooltip={uiText('刷新插件列表')}
                aria-label={uiText('刷新插件列表')}
                onClick={() => scope.fetchPlugins()}
              >
                <span className="bot-mobile-hide">{uiText('刷新')}</span>
              </RuiButton>
              <RuiButton
                variant="primary"
                size="sm"
                icon="zap"
                loading={state.reloadingPlugins}
                onClick={() => scope.reloadAllPlugins()}
              >
                {state.reloadingPlugins ? uiText('重载中') : uiText('热重载')}
              </RuiButton>
            </div>
          </div>

          {/* Compact 3-col stat bar (always horizontal, ~52px tall) */}
          <div className="grid grid-cols-3 gap-2">
            <div className="px-2.5 py-2 rounded-xl bg-slate-50/90 border border-slate-200/70 text-center">
              <div className="text-[11px] text-slate-500">{uiText('已纳管')}</div>
              <div className="text-base font-bold font-mono text-slate-900 tabular-nums">
                {state.pluginsList.length}
              </div>
            </div>
            <div className="px-2.5 py-2 rounded-xl bg-emerald-50/60 border border-emerald-200/60 text-center">
              <div className="text-[11px] text-emerald-700">{uiText('运行中')}</div>
              <div className="text-base font-bold font-mono text-emerald-700 tabular-nums">
                {enabledCount}
              </div>
            </div>
            <div className="px-2.5 py-2 rounded-xl bg-indigo-50/60 border border-indigo-200/60 text-center">
              <div className="text-[11px] text-indigo-700">{uiText('含配置')}</div>
              <div className="text-base font-bold font-mono text-indigo-700 tabular-nums">
                {configuredCount}
              </div>
            </div>
          </div>
        </div>
      </RuiCard>

      {/* Plugins Grid */}
      {state.pluginsLoading && state.pluginsList.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[1, 2, 3].map((i) => (
            <RuiCard key={i} className="bot-compact-card">
              <div className="space-y-2">
                <RuiSkeleton width="55%" height="18px" />
                <RuiSkeleton width="100%" height="14px" />
                <RuiSkeleton width="70%" height="26px" />
              </div>
            </RuiCard>
          ))}
        </div>
      ) : state.pluginsList.length === 0 ? (
        <RuiCard>
          <RuiEmpty icon="puzzle" description={uiText('未扫描到外置插件')} />
        </RuiCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {state.pluginsList.map((p) => {
            const cfgKeys = Object.keys(p.config || {});
            const isEnabled = Boolean(p.setting?.enable);
            const events = p.setting?.event || [];
            return (
              <RuiCard key={p.name} interactive className="bot-compact-card">
                <div className="flex flex-col justify-between h-full gap-2">
                  <div className="space-y-1.5">
                    {/* Row 1: Icon + Name + Version + Switch */}
                    <div className="flex items-center justify-between gap-2 bot-nowrap">
                      <button
                        type="button"
                        onClick={() => setDetailPluginName(p.name)}
                        className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer bot-nowrap"
                      >
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-emerald-400 text-white flex items-center justify-center shrink-0">
                          <RuiIcon name="puzzle" size={15} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0 bot-nowrap">
                            <h3 className="text-sm font-bold text-slate-900 truncate">
                              {p.displayName || p.name}
                            </h3>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono shrink-0">
                              v{p.version || '1.0.0'}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 truncate">
                            {p.name}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0 bot-nowrap">
                        <RuiSwitch
                          checked={isEnabled}
                          disabled={state.togglingPluginName === p.name}
                          onChange={() => scope.toggleGlobalPluginStatus(p)}
                        />
                      </div>
                    </div>

                    {/* Row 2: Concise description */}
                    <p
                      onClick={() => setDetailPluginName(p.name)}
                      className="text-xs text-slate-500 line-clamp-2 leading-relaxed cursor-pointer"
                    >
                      {p.description || uiText('暂无描述')}
                    </p>
                  </div>

                  {/* Row 3: Compact metadata + icon actions */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 bot-nowrap">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 min-w-0 overflow-hidden">
                      <span className="font-mono shrink-0">P{p.setting?.priority ?? 100}</span>
                      {events.length > 0 && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="truncate">{events.length} {uiText('事件')}</span>
                        </>
                      )}
                      {cfgKeys.length > 0 && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="text-teal-700 font-medium shrink-0">
                            {cfgKeys.length} {uiText('项配置')}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0 bot-nowrap">
                      <RuiButton
                        variant="ghost"
                        size="sm"
                        icon="info"
                        tooltip={uiText('查看插件详情与配置预览')}
                        aria-label={uiText('查看插件详情与配置预览')}
                        onClick={() => setDetailPluginName(p.name)}
                      />
                      <RuiButton
                        variant="secondary"
                        size="sm"
                        icon="sliders-horizontal"
                        tooltip={uiText('配置参数')}
                        aria-label={uiText('配置参数')}
                        onClick={() => scope.openEditPluginModal(p)}
                      >
                        <span className="bot-mobile-hide">{uiText('配置')}</span>
                      </RuiButton>
                    </div>
                  </div>
                </div>
              </RuiCard>
            );
          })}
        </div>
      )}

      {/* Plugin Detail Modal */}
      <RuiModal
        open={detailPlugin !== null}
        onClose={() => setDetailPluginName(null)}
        title={
          detailPlugin ? (
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">
                {detailPlugin.displayName || detailPlugin.name}
              </div>
              <div className="text-xs font-normal font-mono text-slate-500 truncate">
                {detailPlugin.name} · v{detailPlugin.version || '1.0.0'} · {detailPlugin.author || uiText('未知')}
              </div>
            </div>
          ) : (
            uiText('插件详情')
          )
        }
        footer={
          detailPlugin ? (
            <div className="bot-modal-foot flex items-center justify-end gap-2 w-full">
              <RuiButton variant="secondary" size="md" onClick={() => setDetailPluginName(null)}>
                {uiText('关闭')}
              </RuiButton>
              <RuiButton
                variant="primary"
                size="md"
                icon="sliders-horizontal"
                onClick={() => {
                  const target = detailPlugin;
                  setDetailPluginName(null);
                  scope.openEditPluginModal(target);
                }}
              >
                {uiText('修改参数')}
              </RuiButton>
            </div>
          ) : undefined
        }
      >
        {detailPlugin && (
          <div className="space-y-3 text-xs">
            <p className="text-slate-600 leading-relaxed">
              {detailPlugin.description || uiText('暂无描述信息')}
            </p>

            <div className="flex flex-wrap gap-1.5">
              <RuiBadge variant={detailPlugin.setting?.enable ? 'success' : 'neutral'}>
                {detailPlugin.setting?.enable ? uiText('运行中') : uiText('已停用')}
              </RuiBadge>
              <RuiTag variant="neutral">
                {uiText('优先级:')} {detailPlugin.setting?.priority ?? 100}
              </RuiTag>
              {(detailPlugin.setting?.event || []).map((ev) => (
                <RuiTag key={ev} variant="brand" className="font-mono">
                  {ev}
                </RuiTag>
              ))}
              {detailPlugin.setting?.hide && (
                <RuiTag variant="warning">{uiText('菜单隐藏')}</RuiTag>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-slate-700">{uiText('当前运行配置')}</div>
              {detailPlugin.config && Object.keys(detailPlugin.config).length > 0 ? (
                <pre className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-mono text-[11px] text-slate-700 whitespace-pre-wrap break-all max-h-60 overflow-y-auto">
                  {JSON.stringify(detailPlugin.config, null, 2)}
                </pre>
              ) : (
                <div className="text-slate-400 italic py-1">
                  {uiText('无需额外业务参数，默认即可运行。')}
                </div>
              )}
            </div>
          </div>
        )}
      </RuiModal>
    </div>
  );
}
