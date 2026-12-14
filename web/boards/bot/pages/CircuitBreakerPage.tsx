import { uiText } from '../../../i18n'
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

export function CircuitBreakerPage(): React.ReactElement {
  const scope = useDashboardScope();
  const toast = useToast();
  const [resettingAll, setResettingAll] = useState(false);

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
    const pName = selected.name || uiText("当前供应商");
    setResettingAll(true);
    try {
      await apiRequest('/api/circuit_breaker/reset_all', {
        method: 'POST',
        body: {
          provider_id: selected.id || state.activeProviderId || '',
        },
      });
      toast.success(`【${pName}${uiText("】模型熔断与超时状态已重置为健康！")}`);
      await scope.fetchCircuitBreaker();
    } catch {
      // handled by apiRequest
    } finally {
      setResettingAll(false);
    }
  };

  return (
    <div className="space-y-6 ui-tab-enter">
      {/* Header Banner, Provider Switcher & 4 KPI Highlights */}
      <RuiCard>
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <RuiIcon name="shield-alert" size={18} className="text-brand-600" />
                  <span>{uiText("模型熔断与降级管理")}</span>
                </h2>
                <RuiBadge variant="success">{uiText("按供应商独立隔离")}</RuiBadge>
                {selected.is_exhausted && (
                  <RuiBadge variant="danger" dotStatus="err">
                    {uiText("全模型已耗尽 · 自动切供应商")}
                  </RuiBadge>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {uiText("每个供应商独立维护健康计数与主备队列；单 Key 全模型连续失败 ≥ 2 次或多 Key 全失败时将自动切换至下一个健康供应商。")}
              </p>
            </div>

            <div className="flex items-center flex-wrap gap-2 shrink-0">
              <RuiPopconfirm
                title={`${uiText("确定要重置【")}${selected.name || uiText("当前供应商")}${uiText("】下所有模型的熔断与超时计数吗？")}`}
                confirmText={uiText("确认恢复")}
                cancelText={uiText("取消")}
                onConfirm={() => void handleResetProviderAll()}
              >
                <RuiButton
                  variant="secondary"
                  size="md"
                  icon="rotate-ccw"
                  loading={resettingAll}
                >
                  {uiText("恢复当前供应商健康")}
                </RuiButton>
              </RuiPopconfirm>
              <RuiButton
                variant="primary"
                size="md"
                icon="refresh-cw"
                loading={state.loading}
                onClick={() => scope.fetchCircuitBreaker()}
              >
                {uiText("刷新状态")}
              </RuiButton>
            </div>
          </div>

          {/* Provider Switcher Pills */}
          {state.providers.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {state.providers.map((p) => {
                const isSelected = selected.id === p.id;
                const dotStatus = p.is_exhausted || p.degraded_count > 0 ? 'err' : 'live';
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      scope.cbSelectedProviderId = p.id;
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-brand-50/90 border-brand-300 text-brand-800 shadow-2xs font-semibold'
                        : 'bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <RuiStatusDot status={dotStatus} />
                    <span className="truncate max-w-[180px]">{p.name}</span>
                    {p.is_active && <RuiBadge variant="success">{uiText("当前启用")}</RuiBadge>}
                    {p.is_exhausted && <RuiBadge variant="danger">{uiText("已耗尽")}</RuiBadge>}
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-xs">
                      {p.healthy_count}/{p.models.length}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Auto-Failover Alert when Selected Provider is Exhausted */}
          {selected.is_exhausted && (
            <RuiAlert
              type="warning"
              title={uiText("当前供应商所有模型均已连续异常/熔断")}
              description={uiText("下次对话请求将自动跳过该供应商并切换至下一个可用健康供应商；修复上游后可点击右上角「恢复当前供应商健康」清零计数。")}
            />
          )}

          {/* 4 Top Status Highlight Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/70 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100/90 flex items-center justify-center text-amber-700 shrink-0">
                <RuiIcon name="crown" size={17} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500 font-medium">{uiText("首选主模型")}</span>
                  {selected.is_active && <RuiBadge variant="success">{uiText("运行中")}</RuiBadge>}
                </div>
                <p
                  className="text-xs font-bold font-mono text-slate-900 truncate mt-0.5"
                  data-rui-tooltip={selected.primary_model || uiText("未配置")}
                >
                  {selected.primary_model || uiText("未配置")}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/70 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-100/90 flex items-center justify-center text-indigo-700 shrink-0">
                <RuiIcon name="route" size={17} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-xs text-slate-500 font-medium">{uiText("当前有效调度排序")}</span>
                <p
                  className="text-xs font-mono text-brand-700 font-semibold truncate mt-0.5"
                  data-rui-tooltip={selected.candidate_order.join(' → ') || uiText("无可用模型")}
                >
                  {selected.candidate_order.join(' → ') || uiText("无可用模型")}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/70 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-100/90 flex items-center justify-center text-rose-700 shrink-0">
                <RuiIcon name="flame" size={17} />
              </div>
              <div className="min-w-0">
                <span className="text-xs text-slate-500 font-medium">{uiText("熔断触发门限")}</span>
                <p className="text-xs font-bold font-mono text-slate-900 mt-0.5">
                  {uiText("连续")} {state.config.threshold || 2} {uiText("次 · 冷却")} {state.config.cooldown || 300}s
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/70 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-100/90 flex items-center justify-center text-sky-700 shrink-0">
                <RuiIcon name="timer" size={17} />
              </div>
              <div className="min-w-0">
                <span className="text-xs text-slate-500 font-medium">{uiText("单次请求超时限制")}</span>
                <p className="text-xs font-bold font-mono text-slate-900 mt-0.5">
                  {selected.timeout || state.config.request_timeout || 15} {uiText("秒")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </RuiCard>

      {/* Model Health Cards Grid */}
      {state.loading && selected.models.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((idx) => (
            <RuiCard key={idx}>
              <div className="space-y-3">
                <RuiSkeleton width="45%" height="18px" />
                <RuiSkeleton width="80%" height="22px" />
                <RuiSkeleton width="100%" height="64px" />
                <RuiSkeleton width="100%" height="32px" />
              </div>
            </RuiCard>
          ))}
        </div>
      ) : selected.models.length === 0 ? (
        <RuiCard>
          <RuiEmpty
            icon="layers"
            description={uiText("该供应商暂未配置主模型或备选模型，请前往「模型供应商」页签为其设置。")}
            action={
              <RuiButton
                variant="soft"
                size="sm"
                icon="server"
                onClick={() => scope.navigateToTab('providers')}
              >
                {uiText("前往配置模型")}
              </RuiButton>
            }
          />
        </RuiCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {selected.models.map((m, midx) => {
            const isPinging = state.pingingModel === m.model;
            return (
              <RuiCard
                key={`${selected.id}::${m.model}`}
                interactive
                className={
                  m.is_degraded
                    ? '!border-rose-200 !bg-rose-50/25'
                    : m.is_primary
                      ? '!border-brand-300/80'
                      : ''
                }
              >
                <div className="flex flex-col justify-between h-full">
                  <div>
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {m.is_primary ? (
                            <RuiTag variant="warning">
                              <RuiIcon name="star" size={11} className="text-amber-500" />
                              {uiText("主模型")}
                            </RuiTag>
                          ) : (
                            <RuiTag variant="neutral">{uiText("备选 #")}{midx}</RuiTag>
                          )}
                          {m.manual_status === 'force_degraded' && (
                            <RuiBadge variant="danger">{uiText("人工熔断")}</RuiBadge>
                          )}
                          {m.manual_status === 'force_healthy' && (
                            <RuiBadge variant="success">{uiText("强制健康")}</RuiBadge>
                          )}
                        </div>
                        <h3
                          className="text-sm font-bold font-mono text-slate-900 mt-2 bot-model-name"
                          data-rui-tooltip={m.model}
                        >
                          {m.model}
                        </h3>
                      </div>

                      <div className="shrink-0">
                        {!m.is_degraded ? (
                          <RuiBadge variant="success" dotStatus="live">
                            {uiText("健康正常")}
                          </RuiBadge>
                        ) : (
                          <RuiBadge variant="danger" dotStatus="err">
                            {uiText("已熔断降级")}
                          </RuiBadge>
                        )}
                      </div>
                    </div>

                    {/* Cooldown Notice */}
                    {m.is_degraded && (
                      <div className="mb-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <RuiIcon name="hourglass" size={13} className="text-rose-600" />
                          <span>{uiText("冷却剩余")}</span>
                          <strong className="font-mono font-bold">
                            {m.cooldown_remaining_seconds > 90000
                              ? uiText("手动锁定")
                              : `${m.cooldown_remaining_seconds}s`}
                          </strong>
                        </div>
                        <span className="text-xs text-rose-600 font-medium">{uiText("已下沉至队尾")}</span>
                      </div>
                    )}

                    {/* Metrics 2x2 Grid */}
                    <div className="grid grid-cols-2 gap-3 text-xs py-3 border-y border-slate-100 my-2 tabular-nums">
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-500">{uiText("连续异常/超时")}</span>
                        <span
                          className={`font-mono font-bold mt-0.5 ${
                            m.consecutive_timeouts > 0 ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {m.consecutive_timeouts} {uiText("次")}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-500">{uiText("累计成功 / 异常")}</span>
                        <span className="font-mono mt-0.5 text-slate-700">
                          <span className="text-emerald-600 font-semibold">{m.total_successes}</span>
                          {' / '}
                          <span className="text-rose-600 font-semibold">{m.total_timeouts}</span>
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-500">{uiText("最近实测延迟")}</span>
                        <span
                          className={`font-mono font-semibold mt-0.5 ${
                            m.last_latency_ms
                              ? m.last_latency_ms < 2500
                                ? 'text-emerald-600'
                                : 'text-amber-600'
                              : 'text-slate-500'
                          }`}
                        >
                          {m.last_latency_ms ? `${m.last_latency_ms} ms` : uiText("未测速")}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-500">{uiText("最近成功时间")}</span>
                        <span className="font-mono text-slate-600 text-xs truncate mt-0.5">
                          {m.last_success_time ? scope.formatTime(m.last_success_time) : uiText("无记录")}
                        </span>
                      </div>
                    </div>

                    {/* Last Error */}
                    {m.last_error && (
                      <div
                        className="mt-2 text-xs text-rose-700 bg-rose-50/80 border border-rose-200/70 rounded-lg px-2.5 py-1.5 font-mono truncate"
                        data-rui-tooltip={m.last_error}
                      >
                        <span className="font-sans font-semibold mr-1">{uiText("最近异常:")}</span>
                        {m.last_error}
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                    <RuiButton
                      variant="soft"
                      size="sm"
                      icon="zap"
                      loading={isPinging}
                      onClick={() => scope.pingModel(m.model)}
                    >
                      {isPinging ? uiText("探测中...") : uiText("测速探测")}
                    </RuiButton>

                    <div className="flex items-center gap-1.5">
                      <RuiButton
                        variant="secondary"
                        size="sm"
                        icon="rotate-ccw"
                        tooltip={uiText("清除异常计数与熔断状态")}
                        onClick={() => scope.doModelAction(m.model, 'reset')}
                      >
                        {uiText("恢复健康")}
                      </RuiButton>

                      {m.manual_status !== 'force_degraded' ? (
                        <RuiButton
                          variant="danger"
                          size="sm"
                          icon="ban"
                          tooltip={uiText("手动强制熔断该模型")}
                          onClick={() => scope.doModelAction(m.model, 'trip')}
                        >
                          {uiText("熔断")}
                        </RuiButton>
                      ) : (
                        <RuiButton
                          variant="soft"
                          size="sm"
                          icon="sparkles"
                          tooltip={uiText("解除手动熔断，恢复自适应")}
                          onClick={() => scope.doModelAction(m.model, 'auto')}
                        >
                          {uiText("自适应")}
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

      {/* Global Circuit Breaker Config Card */}
      <RuiCard
        title={
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <RuiIcon name="sliders-horizontal" size={16} className="text-brand-600" />
            <span>{uiText("熔断阈值与超时全局配置")}</span>
          </span>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {uiText("单次请求超时上限 (秒)")}
              </label>
              <RuiInputNumber
                value={state.configForm.request_timeout}
                min={3}
                max={60}
                step={1}
                onChange={(val) => {
                  scope.cbConfigForm.request_timeout = val;
                }}
              />
              <p className="text-xs text-slate-500">{uiText("推荐 10 ~ 15 秒，超时立即无缝切换备用模型")}</p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {uiText("连续超时熔断阈值 (次)")}
              </label>
              <RuiInputNumber
                value={state.configForm.threshold}
                min={1}
                max={10}
                step={1}
                onChange={(val) => {
                  scope.cbConfigForm.threshold = val;
                }}
              />
              <p className="text-xs text-slate-500">{uiText("连续超时达到此门限，自动降级移至候选队尾")}</p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {uiText("熔断冷却恢复时间 (秒)")}
              </label>
              <RuiInputNumber
                value={state.configForm.cooldown}
                min={30}
                max={3600}
                step={30}
                onChange={(val) => {
                  scope.cbConfigForm.cooldown = val;
                }}
              />
              <p className="text-xs text-slate-500">{uiText("推荐 300 秒 (5分钟)，冷却期结束自动恢复优先")}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <span className="text-xs text-slate-500 font-mono truncate">
              {uiText("长期记忆存储路径:")}{' '}
              <span className="text-slate-700 font-semibold">{state.storeFile || '-'}</span>
            </span>
            <RuiButton
              variant="primary"
              size="md"
              icon="save"
              loading={state.configSaving}
              onClick={() => scope.saveCbConfig()}
            >
              {state.configSaving ? uiText("正在保存...") : uiText("保存并热更新配置")}
            </RuiButton>
          </div>
        </div>
      </RuiCard>
    </div>
  );
}
