import { uiText } from '../../../i18n';
import React, { useState } from 'react';
import {
  RuiAlert,
  RuiBadge,
  RuiButton,
  RuiCard,
  RuiEmpty,
  RuiIcon,
  RuiInputNumber,
  RuiPopconfirm,
  RuiSkeleton,
  RuiStatusDot,
  RuiTag,
  useToast,
} from '../../../vendor/richuff-ui/react/index.js';
import { apiRequest } from '../api/client.ts';
import { useDashboardScope } from '../context/DashboardContext.tsx';
import { useReactiveSnapshot } from '../bridge/useReactiveSnapshot.ts';

const shortProviderName = (name?: string): string => {
  const raw = String(name || '').trim();
  const stripped = raw.replace(/\s*[（(].*?[）)]\s*/g, '').trim();
  return stripped || raw;
};

const shortTime = (formatted: string): string => {
  const m = String(formatted || '').match(/(\d{2}:\d{2})(?::\d{2})?/);
  return m ? m[1] : formatted;
};

export function CircuitBreakerPage(): React.ReactElement {
  const scope = useDashboardScope();
  const toast = useToast();
  const [resettingAll, setResettingAll] = useState(false);
  const [expandedErrorKey, setExpandedErrorKey] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 640,
  );

  const state = useReactiveSnapshot(() => ({
    providers: [...(scope.cbData.providers || [])],
    selectedProvider: {
      ...scope.selectedCbProvider,
      models: [...(scope.selectedCbProvider.models || [])],
      candidate_order: [...(scope.selectedCbProvider.candidate_order || [])],
    },
    activeProviderId: String(scope.cbData.active_provider_id || ''),
    config: { ...(scope.cbData.config || {}) },
    storeFile: String(scope.cbData.store_file || ''),
    loading: Boolean(scope.cbLoading),
    pingingModel: String(scope.pingingModel || ''),
    configForm: {
      request_timeout: Number(scope.cbConfigForm.request_timeout || 15),
      threshold: Number(scope.cbConfigForm.threshold || 2),
      cooldown: Number(scope.cbConfigForm.cooldown || 300),
    },
    configSaving: Boolean(scope.cbConfigSaving),
  }));

  const selected = state.selectedProvider;

  const handleResetProviderAll = async (): Promise<void> => {
    const pName = shortProviderName(selected.name) || uiText('当前供应商');
    setResettingAll(true);
    try {
      await apiRequest('/api/circuit_breaker/reset_all', {
        method: 'POST',
        body: {
          provider_id: selected.id || state.activeProviderId || '',
        },
      });
      toast.success(`【${pName}${uiText('】已重置为健康！')}`);
      await scope.fetchCircuitBreaker();
    } catch {
      // handled by apiRequest
    } finally {
      setResettingAll(false);
    }
  };

  return (
    <div className="space-y-4 ui-tab-enter">
      {/* Header Banner, Compact Provider Switcher & 4 Compact KPI Tiles */}
      <RuiCard>
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2 bot-nowrap">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className="text-base font-semibold text-slate-900 flex items-center gap-1.5 truncate">
                  <RuiIcon name="shield-alert" size={17} className="text-brand-600 shrink-0" />
                  <span className="truncate">{uiText('熔断与降级')}</span>
                </h2>
                <RuiBadge variant="success" className="bot-mobile-hide">{uiText('独立隔离')}</RuiBadge>
                {selected.is_exhausted && (
                  <RuiBadge variant="danger" dotStatus="err">
                    {uiText('全耗尽')}
                  </RuiBadge>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 bot-mobile-hide">
                {uiText('单供应商连续失败自动降级，全部失败时切换下一健康供应商。')}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <RuiPopconfirm
                title={`${uiText('确定重置【')}${shortProviderName(selected.name) || uiText('当前供应商')}${uiText('】所有模型状态？')}`}
                confirmText={uiText('确认')}
                cancelText={uiText('取消')}
                onConfirm={() => void handleResetProviderAll()}
              >
                <RuiButton
                  variant="secondary"
                  size="sm"
                  icon="rotate-ccw"
                  loading={resettingAll}
                  tooltip={uiText('恢复当前供应商全部模型')}
                  aria-label={uiText('恢复当前供应商全部模型')}
                >
                  {uiText('全恢复')}
                </RuiButton>
              </RuiPopconfirm>
              <RuiButton
                variant="primary"
                size="sm"
                icon="refresh-cw"
                loading={state.loading}
                tooltip={uiText('刷新状态')}
                aria-label={uiText('刷新状态')}
                onClick={() => scope.fetchCircuitBreaker()}
              >
                <span className="bot-mobile-hide">{uiText('刷新')}</span>
              </RuiButton>
            </div>
          </div>

          {/* Compact Horizontal-Scrollable Provider Switcher Chips */}
          {state.providers.length > 0 && (
            <div className="flex items-center gap-1.5 flex-nowrap sm:flex-wrap overflow-x-auto bot-no-scrollbar pb-0.5">
              {state.providers.map((p) => {
                const isSelected = selected.id === p.id;
                const dotStatus = p.is_exhausted || p.degraded_count > 0 ? 'err' : 'live';
                const shortName = shortProviderName(p.name);
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-rui-tooltip={`${p.name}${p.is_active ? ` · ${uiText('当前启用')}` : ''}${p.is_exhausted ? ` · ${uiText('已耗尽')}` : ''}`}
                    onClick={() => {
                      scope.cbSelectedProviderId = p.id;
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs border transition inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                      isSelected
                        ? 'bg-brand-50 border-brand-300 text-brand-800 shadow-2xs font-semibold'
                        : p.is_exhausted
                          ? 'bg-rose-50/40 border-rose-200/80 text-slate-600 hover:bg-rose-50/70'
                          : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <RuiStatusDot status={dotStatus} />
                    <span className="truncate max-w-[110px]">{shortName}</span>
                    {p.is_active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-2 ring-emerald-200 shrink-0" title={uiText('当前启用')} />
                    )}
                    <span className={`font-mono text-[11px] shrink-0 ${p.is_exhausted ? 'text-rose-600 font-semibold' : 'text-slate-400'}`}>
                      {p.healthy_count}/{p.models.length}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Auto-Failover Alert */}
          {selected.is_exhausted && (
            <RuiAlert
              type="warning"
              title={uiText('当前供应商已全部熔断，将自动切换至其他健康供应商。')}
            />
          )}

          {/* Compact 4-tile summary (2x2 on mobile, 4-col on desktop) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <div className="px-2.5 py-2 rounded-lg bg-slate-50/90 border border-slate-200/70 min-w-0">
              <div className="text-[11px] text-slate-500 flex items-center justify-between gap-1">
                <span>{uiText('主模型')}</span>
                {selected.is_active && <span className="text-[10px] text-emerald-600 font-medium">{uiText('启用中')}</span>}
              </div>
              <p
                className="text-xs font-bold font-mono text-slate-900 truncate mt-0.5"
                data-rui-tooltip={selected.primary_model || uiText('未配置')}
              >
                {selected.primary_model || uiText('未配置')}
              </p>
            </div>

            <div className="px-2.5 py-2 rounded-lg bg-slate-50/90 border border-slate-200/70 min-w-0">
              <div className="text-[11px] text-slate-500">{uiText('调度顺序')}</div>
              <p
                className="text-xs font-mono text-brand-700 font-semibold truncate mt-0.5"
                data-rui-tooltip={selected.candidate_order.join(' → ') || uiText('无可用')}
              >
                {selected.candidate_order.join(' → ') || uiText('无可用')}
              </p>
            </div>

            <div className="px-2.5 py-2 rounded-lg bg-slate-50/90 border border-slate-200/70 min-w-0">
              <div className="text-[11px] text-slate-500">{uiText('阈值 · 冷却')}</div>
              <p className="text-xs font-bold font-mono text-slate-900 mt-0.5">
                {state.config.threshold || 2}{uiText('次')} · {state.config.cooldown || 300}s
              </p>
            </div>

            <div className="px-2.5 py-2 rounded-lg bg-slate-50/90 border border-slate-200/70 min-w-0">
              <div className="text-[11px] text-slate-500">{uiText('单次超时')}</div>
              <p className="text-xs font-bold font-mono text-slate-900 mt-0.5">
                {selected.timeout || state.config.request_timeout || 15}s
              </p>
            </div>
          </div>
        </div>
      </RuiCard>

      {/* Compact Model Health Cards Grid */}
      {state.loading && selected.models.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {[1, 2, 3].map((idx) => (
            <RuiCard key={idx}>
              <div className="space-y-2">
                <RuiSkeleton width="65%" height="16px" />
                <RuiSkeleton width="100%" height="14px" />
                <RuiSkeleton width="70%" height="26px" />
              </div>
            </RuiCard>
          ))}
        </div>
      ) : selected.models.length === 0 ? (
        <RuiCard>
          <RuiEmpty
            icon="layers"
            description={uiText('该供应商暂未配置模型')}
            action={
              <RuiButton
                variant="soft"
                size="sm"
                icon="server"
                onClick={() => scope.navigateToTab('providers')}
              >
                {uiText('去配置')}
              </RuiButton>
            }
          />
        </RuiCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {selected.models.map((m, midx) => {
            const isPinging = state.pingingModel === m.model;
            const errKey = `${selected.id}::${m.model}`;
            const isErrOpen = expandedErrorKey === errKey;
            return (
              <RuiCard
                key={errKey}
                interactive
                className={`bot-compact-card ${
                  m.is_degraded
                    ? '!border-rose-200 !bg-rose-50/25'
                    : m.is_primary
                      ? '!border-brand-300/80'
                      : ''
                }`}
              >
                <div className="flex flex-col gap-2">
                  {/* Row 1: Role + Model Name + Status (single line) */}
                  <div className="flex items-center justify-between gap-2 min-w-0 bot-nowrap">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1 bot-nowrap">
                      {m.is_primary ? (
                        <RuiTag variant="warning">{uiText('主')}</RuiTag>
                      ) : (
                        <RuiTag variant="neutral">#{midx}</RuiTag>
                      )}
                      <span
                        className="text-xs font-bold font-mono text-slate-900 truncate"
                        data-rui-tooltip={m.model}
                      >
                        {m.model}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 bot-nowrap">
                      {m.manual_status === 'force_degraded' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-medium">
                          {uiText('人工')}
                        </span>
                      )}
                      {m.manual_status === 'force_healthy' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-medium">
                          {uiText('强制')}
                        </span>
                      )}
                      {!m.is_degraded ? (
                        <RuiBadge variant="success" dotStatus="live">
                          {uiText('正常')}
                        </RuiBadge>
                      ) : (
                        <RuiBadge variant="danger" dotStatus="err">
                          {m.cooldown_remaining_seconds > 90000
                            ? uiText('锁定')
                            : `${m.cooldown_remaining_seconds}s`}
                        </RuiBadge>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Compact inline stats */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-slate-600 tabular-nums">
                    <span>
                      {uiText('连败')}{' '}
                      <strong className={m.consecutive_timeouts > 0 ? 'text-rose-600' : 'text-slate-800'}>
                        {m.consecutive_timeouts}
                      </strong>
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>
                      <span className="text-emerald-600 font-semibold">{m.total_successes}</span>
                      /
                      <span className="text-rose-600 font-semibold">{m.total_timeouts}</span>
                    </span>
                    <span className="text-slate-300">·</span>
                    <span
                      className={
                        m.last_latency_ms
                          ? m.last_latency_ms < 2500
                            ? 'text-emerald-600 font-semibold'
                            : 'text-amber-600 font-semibold'
                          : 'text-slate-400'
                      }
                    >
                      {m.last_latency_ms ? `${m.last_latency_ms}ms` : '-'}
                    </span>
                    {m.last_success_time && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-400">
                          {shortTime(scope.formatTime(m.last_success_time))}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Optional tap-to-expand error */}
                  {m.last_error && (
                    <button
                      type="button"
                      onClick={() => setExpandedErrorKey(isErrOpen ? null : errKey)}
                      className={`w-full text-left text-[11px] text-rose-700 bg-rose-50/80 border border-rose-200/60 rounded-md px-2 py-1 font-mono cursor-pointer ${
                        isErrOpen ? 'whitespace-pre-wrap break-all' : 'truncate'
                      }`}
                    >
                      {m.last_error}
                    </button>
                  )}

                  {/* Row 3: Compact Single-Row Actions */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5 bot-nowrap">
                    <RuiButton
                      variant="soft"
                      size="sm"
                      icon="zap"
                      loading={isPinging}
                      aria-label={uiText('测速探测')}
                      onClick={() => scope.pingModel(m.model)}
                    >
                      {isPinging ? uiText('探测中') : uiText('测速')}
                    </RuiButton>

                    <div className="flex items-center gap-1.5 shrink-0 bot-nowrap">
                      <RuiButton
                        variant="secondary"
                        size="sm"
                        icon="rotate-ccw"
                        tooltip={uiText('清除异常计数并恢复')}
                        aria-label={uiText('清除异常计数并恢复')}
                        onClick={() => scope.doModelAction(m.model, 'reset')}
                      >
                        <span className="bot-mobile-hide">{uiText('恢复')}</span>
                      </RuiButton>

                      {m.manual_status !== 'force_degraded' ? (
                        <RuiButton
                          variant="danger"
                          size="sm"
                          icon="ban"
                          tooltip={uiText('手动熔断')}
                          aria-label={uiText('手动熔断')}
                          onClick={() => scope.doModelAction(m.model, 'trip')}
                        >
                          <span className="bot-mobile-hide">{uiText('熔断')}</span>
                        </RuiButton>
                      ) : (
                        <RuiButton
                          variant="soft"
                          size="sm"
                          icon="sparkles"
                          tooltip={uiText('解除手动熔断')}
                          aria-label={uiText('解除手动熔断')}
                          onClick={() => scope.doModelAction(m.model, 'auto')}
                        >
                          <span className="bot-mobile-hide">{uiText('自动')}</span>
                        </RuiButton>
                      )}
                    </div>
                  </div>
                </div>
              </RuiCard>
            );
          })}
        </div>
      )}

      {/* Collapsible Global Circuit Breaker Config */}
      <RuiCard
        className="bot-compact-card"
        title={
          <button
            type="button"
            onClick={() => setConfigOpen((v) => !v)}
            className="w-full flex items-center justify-between gap-2 text-sm font-semibold text-slate-900 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <RuiIcon name="sliders-horizontal" size={15} className="text-brand-600" />
              <span>{uiText('全局配置')}</span>
            </span>
            <span className="text-xs font-normal text-slate-500 flex items-center gap-1">
              <span>{configOpen ? uiText('收起') : `${state.configForm.request_timeout}s · ${state.configForm.threshold}${uiText('次')} · ${state.configForm.cooldown}s`}</span>
              <RuiIcon name={configOpen ? 'chevron-up' : 'chevron-down'} size={14} />
            </span>
          </button>
        }
      >
        {configOpen && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:gap-1">
                <label className="block text-xs font-medium text-slate-700 shrink-0">{uiText('超时 (秒)')}</label>
                <RuiInputNumber
                  value={state.configForm.request_timeout}
                  min={3}
                  max={60}
                  step={1}
                  onChange={(val) => {
                    scope.cbConfigForm.request_timeout = val;
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:gap-1">
                <label className="block text-xs font-medium text-slate-700 shrink-0">{uiText('阈值 (次)')}</label>
                <RuiInputNumber
                  value={state.configForm.threshold}
                  min={1}
                  max={10}
                  step={1}
                  onChange={(val) => {
                    scope.cbConfigForm.threshold = val;
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:gap-1">
                <label className="block text-xs font-medium text-slate-700 shrink-0">{uiText('冷却 (秒)')}</label>
                <RuiInputNumber
                  value={state.configForm.cooldown}
                  min={30}
                  max={3600}
                  step={30}
                  onChange={(val) => {
                    scope.cbConfigForm.cooldown = val;
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <span className="text-[11px] text-slate-400 font-mono truncate min-w-0 flex-1 bot-mobile-hide">
                {state.storeFile || '-'}
              </span>
              <RuiButton
                variant="primary"
                size="sm"
                icon="save"
                loading={state.configSaving}
                className="shrink-0 justify-center"
                onClick={() => scope.saveCbConfig()}
              >
                {state.configSaving ? uiText('保存中...') : uiText('保存配置')}
              </RuiButton>
            </div>
          </div>
        )}
      </RuiCard>
    </div>
  );
}
