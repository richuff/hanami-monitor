import { uiText } from '../../../i18n'
import React, { useMemo, useState } from 'react';
import {
  RuiBadge,
  RuiButton,
  RuiCard,
  RuiEmpty,
  RuiIcon,
  RuiInput,
  RuiPopconfirm,
  RuiSelect,
  RuiTabs,
  RuiTag,
  useToast,
} from '../../../vendor/richuff-ui/react/index.js';
import type { SelectOptionItem, TabItem } from '../../../vendor/richuff-ui/react/index.js';
import { apiRequest } from '../api/client.ts';
import { useDashboardScope } from '../context/DashboardContext.tsx';
import { useReactiveSnapshot } from '../bridge/useReactiveSnapshot.ts';
import type { ModelProviderItem } from '../types/dashboard.ts';
import { ProviderEditModal } from './providers/ProviderEditModal.tsx';
import { ProviderModelsModal } from './providers/ProviderModelsModal.tsx';

type ProviderFilterKey = 'all' | 'active' | 'openai_compatible' | 'ollama';

const shortProviderName = (name?: string): string => {
  const raw = String(name || '').trim();
  const stripped = raw.replace(/\s*[（(].*?[）)]\s*/g, '').trim();
  return stripped || raw;
};

export function ProvidersPage(): React.ReactElement {
  const scope = useDashboardScope();
  const toast = useToast();

  const [filterKey, setFilterKey] = useState<ProviderFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<ModelProviderItem | null>(null);
  const [modelsModalProviderId, setModelsModalProviderId] = useState<string | null>(null);

  const state = useReactiveSnapshot(() => ({
    providersList: [...(scope.providersList || [])],
    activeProviderId: String(scope.activeProviderId || ''),
    activeProvider: scope.activeProvider ? { ...scope.activeProvider } : null,
    presets: [...(scope.providerPresets || [])],
    pingingProvider: { ...(scope.pingingProvider || {}) },
    fetchingProviderModels: { ...(scope.fetchingProviderModels || {}) },
    activatingProviderId: scope.activatingProviderId,
  }));

  const modelsModalProvider = useMemo(
    () => state.providersList.find((p) => p.id === modelsModalProviderId) ?? null,
    [state.providersList, modelsModalProviderId],
  );

  const filterTabs = useMemo<TabItem[]>(
    () => [
      { value: 'all', label: `${uiText("全部 (")}${state.providersList.length})` },
      { value: 'active', label: `${uiText("当前生效 (")}${state.activeProvider ? 1 : 0})` },
      { value: 'openai_compatible', label: uiText("OpenAI 兼容") },
      { value: 'ollama', label: uiText("本地 Ollama") },
    ],
    [state.providersList.length, state.activeProvider],
  );

  const filteredProviders = useMemo(() => {
    let list = state.providersList;
    if (filterKey === 'active') {
      list = list.filter((p) => p.id === state.activeProviderId);
    } else if (filterKey === 'openai_compatible') {
      list = list.filter((p) => p.provider_type === 'openai_compatible');
    } else if (filterKey === 'ollama') {
      list = list.filter((p) => p.provider_type === 'ollama');
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.base_url.toLowerCase().includes(q) ||
          (p.primary_model || '').toLowerCase().includes(q) ||
          (p.models || []).some((m) => m.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [state.providersList, state.activeProviderId, filterKey, searchQuery]);

  const activeModelOptions = useMemo<SelectOptionItem[]>(() => {
    const models = state.activeProvider?.models || [];
    return models.map((m) => ({ value: m, label: m }));
  }, [state.activeProvider]);

  const handleOpenAdd = (): void => {
    setEditingProvider(null);
    setEditModalOpen(true);
    scope.showProviderModal = true;
  };

  const handleOpenEdit = (prov: ModelProviderItem): void => {
    setEditingProvider(prov);
    setEditModalOpen(true);
    scope.showProviderModal = true;
  };

  const handleCloseEdit = (): void => {
    setEditModalOpen(false);
    scope.showProviderModal = false;
  };

  const handleOpenModels = (prov: ModelProviderItem): void => {
    setModelsModalProviderId(prov.id);
    scope.showSelectModelsModal = true;
  };

  const handleCloseModels = (): void => {
    setModelsModalProviderId(null);
    scope.showSelectModelsModal = false;
  };

  const handleDelete = async (prov: ModelProviderItem): Promise<void> => {
    if (prov.id === state.activeProviderId) {
      toast.error(uiText("不能删除当前激活的供应商，请先切换至其他供应商"));
      return;
    }
    try {
      await apiRequest(`/api/providers/${encodeURIComponent(prov.id)}`, {
        method: 'DELETE',
      });
      toast.success(`${uiText("已删除供应商 [")}${prov.name}]`);
      await Promise.all([scope.fetchProviders(), scope.fetchCircuitBreaker()]);
    } catch {
      // handled by apiRequest
    }
  };

  const refreshProvidersAndCb = async (): Promise<void> => {
    await Promise.all([scope.fetchProviders(), scope.fetchCircuitBreaker()]);
  };

  return (
    <div className="space-y-6 ui-tab-enter">
      {/* Header Banner & Active Provider Highlight */}
      <RuiCard>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <RuiIcon name="server" size={18} className="text-brand-600" />
                <span>{uiText("模型供应商")}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1 bot-mobile-hide">
                {uiText("统一管理多供应商端点与多 API Key 轮换，支持全失败自动切 Key / 自动跨供应商故障转移与实时热重载。")}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 bot-mobile-grid-2">
              <RuiButton
                variant="secondary"
                size="sm"
                icon="network"
                onClick={() => scope.pingAllProviders()}
              >
                {uiText("全部测速")}
              </RuiButton>
              <RuiButton variant="primary" size="sm" icon="plus" onClick={handleOpenAdd}>
                {uiText("新增供应商")}
              </RuiButton>
            </div>
          </div>

          {state.activeProvider && (
            <div className="rounded-2xl p-3 sm:p-4 bg-gradient-to-r from-brand-50 via-indigo-50/70 to-sky-50/60 border border-brand-200/80">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center justify-between sm:justify-start gap-2 bot-nowrap">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <RuiBadge variant="brand" dotStatus="live">
                        {uiText("生效中")}
                      </RuiBadge>
                      <span
                        className="font-bold text-slate-900 text-sm sm:text-base truncate"
                        data-rui-tooltip={state.activeProvider.name}
                      >
                        {shortProviderName(state.activeProvider.name)}
                      </span>
                      <RuiTag variant="neutral" className="font-mono bot-mobile-hide">
                        {state.activeProvider.id}
                      </RuiTag>
                      {(state.activeProvider.api_key_count || 0) > 1 && (
                        <RuiBadge variant="brand" className="bot-mobile-hide">
                          {state.activeProvider.api_key_count} {uiText("个 Key 轮换中")}
                        </RuiBadge>
                      )}
                    </div>
                    <span className="text-xs font-mono shrink-0 sm:hidden">
                      {state.activeProvider.last_ping_status === true ? (
                        <span className="text-emerald-700 font-semibold">{state.activeProvider.last_ping_ms}ms</span>
                      ) : state.activeProvider.last_ping_status === false ? (
                        <span className="text-rose-600 font-semibold">{uiText("异常")}</span>
                      ) : (
                        <span className="text-slate-400">{uiText("未测")}</span>
                      )}
                    </span>
                  </div>
                  <div className="hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-mono">
                    <span className="truncate max-w-full">
                      <span className="font-sans font-medium text-slate-500 mr-1">Base URL:</span>
                      {state.activeProvider.base_url}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="font-sans font-medium text-slate-500">{uiText("连通延迟:")}</span>
                      {state.activeProvider.last_ping_status === true ? (
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          <RuiIcon name="circle-check" size={13} />
                          {state.activeProvider.last_ping_ms}ms
                        </span>
                      ) : state.activeProvider.last_ping_status === false ? (
                        <span className="text-rose-600 font-semibold flex items-center gap-1">
                          <RuiIcon name="circle-x" size={13} />
                          {uiText("异常")}
                        </span>
                      ) : (
                        <span className="text-slate-500">{uiText("未测")}</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Quick Primary Model Switcher */}
                <div className="flex items-center gap-2 bg-white/95 p-2 rounded-xl border border-brand-200/80 shadow-xs shrink-0 bot-provider-switcher">
                  <span className="text-xs text-slate-600 font-semibold whitespace-nowrap flex items-center gap-1.5 pl-1 bot-mobile-hide">
                    <RuiIcon name="sparkles" size={13} className="text-amber-500" />
                    {uiText("主模型:")}
                  </span>
                  <div className="min-w-[190px] max-w-[260px] bot-provider-switcher__select">
                    <RuiSelect
                      fullWidth
                      searchable="auto"
                      placeholder={uiText("选择主模型")}
                      searchPlaceholder={uiText("搜索模型名称...")}
                      options={activeModelOptions}
                      value={state.activeProvider.primary_model || ''}
                      onChange={(val) => {
                        if (val && val !== state.activeProvider?.primary_model) {
                          void scope.quickSwitchActivePrimaryModel(val);
                        }
                      }}
                    />
                  </div>
                  <RuiButton
                    variant="secondary"
                    size="sm"
                    icon="sliders-horizontal"
                    tooltip={uiText("配置主选与备选模型")}
                    aria-label={uiText("配置主选与备选模型")}
                    onClick={() => handleOpenModels(state.activeProvider!)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </RuiCard>

      {/* Filter Tabs & Search Bar */}
      <RuiCard>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <RuiTabs
            items={filterTabs}
            value={filterKey}
            onChange={(val) => setFilterKey(val as ProviderFilterKey)}
          />
          <div className="relative w-full sm:w-64">
            <RuiIcon
              name="search"
              size={14}
              className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <RuiInput
              value={searchQuery}
              placeholder={uiText("搜索供应商或模型...")}
              style={{ paddingLeft: 34 }}
              onChange={(val) => setSearchQuery(val)}
            />
          </div>
        </div>
      </RuiCard>

      {/* Provider Cards Grid */}
      {filteredProviders.length === 0 ? (
        <RuiCard>
          <RuiEmpty
            icon="server"
            description={uiText("未找到符合条件的模型供应商")}
            action={
              <RuiButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setFilterKey('all');
                  setSearchQuery('');
                }}
              >
                {uiText("清除筛选")}
              </RuiButton>
            }
          />
        </RuiCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredProviders.map((prov) => {
            const isActive = prov.id === state.activeProviderId;
            const isPinging = Boolean(state.pingingProvider[prov.id]);
            const isFetching = Boolean(state.fetchingProviderModels[prov.id]);
            const isActivating = state.activatingProviderId === prov.id;

            return (
              <RuiCard
                key={prov.id}
                interactive
                className={
                  isActive
                    ? '!border-brand-300 ring-2 ring-brand-100'
                    : !prov.enabled
                      ? 'opacity-75'
                      : ''
                }
              >
                <div className="flex flex-col justify-between h-full space-y-4">
                  <div className="space-y-3">
                    {/* Card Top Row */}
                    <div className="flex items-start justify-between gap-2 bot-nowrap">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h3
                            className="font-bold text-slate-900 text-sm truncate"
                            data-rui-tooltip={prov.name}
                          >
                            {shortProviderName(prov.name)}
                          </h3>
                          {isActive && (
                            <RuiBadge variant="success" dotStatus="live">
                              {uiText("生效中")}
                            </RuiBadge>
                          )}
                          {prov.use_proxy && <RuiBadge variant="brand">{uiText("代理")}</RuiBadge>}
                          {!prov.enabled && <RuiBadge variant="neutral">{uiText("停用")}</RuiBadge>}
                        </div>
                        <div className="hidden sm:flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="text-xs font-mono text-slate-500">ID: {prov.id}</span>
                          <RuiTag variant="neutral" className="font-mono">
                            {prov.provider_type}
                          </RuiTag>
                        </div>
                      </div>

                      {/* Ping Status */}
                      <div className="shrink-0">
                        {prov.last_ping_status === true ? (
                          <RuiBadge
                            variant="success"
                            className="font-mono"
                            data-rui-tooltip={`${uiText("上次测试成功:")} ${prov.last_ping_ms}ms`}
                          >
                            <RuiIcon name="zap" size={11} />
                            {prov.last_ping_ms}ms
                          </RuiBadge>
                        ) : prov.last_ping_status === false ? (
                          <RuiBadge
                            variant="danger"
                            data-rui-tooltip={prov.last_ping_error || uiText("连通测试失败")}
                          >
                            <RuiIcon name="circle-alert" size={11} />
                            {uiText("失败")}
                          </RuiBadge>
                        ) : (
                          <RuiBadge variant="neutral">{uiText("未测")}</RuiBadge>
                        )}
                      </div>
                    </div>

                    {/* Recessed URL & Key Metadata */}
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs space-y-1.5 font-mono bot-mobile-hide">
                      <div
                        className="text-slate-600 truncate flex items-center gap-1.5"
                        data-rui-tooltip={prov.base_url}
                      >
                        <RuiIcon name="link" size={12} className="text-slate-400 shrink-0" />
                        <span className="truncate">{prov.base_url}</span>
                      </div>
                      <div className="text-slate-600 flex items-center justify-between gap-2">
                        <span className="truncate flex items-center gap-1.5">
                          <RuiIcon name="key-round" size={12} className="text-slate-400 shrink-0" />
                          <span className="truncate">
                            {prov.api_key_masked || uiText("未填/无需Key")}
                          </span>
                        </span>
                        <span className="text-slate-500 shrink-0">{prov.timeout}{uiText("s 超时")}</span>
                      </div>
                    </div>

                    {/* Models Summary */}
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-slate-500 bot-nowrap">
                        <span className="font-medium">{uiText("主选模型")}</span>
                        <span className="font-mono text-brand-700 font-semibold shrink-0">
                          {prov.models?.length || 0} {uiText("个")}
                        </span>
                      </div>
                      <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                        <RuiTag
                          variant="brand"
                          className="font-mono font-semibold max-w-full"
                          data-rui-tooltip={`${uiText("当前主选模型:")} ${prov.primary_model || uiText("未设定")}`}
                        >
                          <RuiIcon name="star" size={11} className="text-amber-500 shrink-0" />
                          <span className="truncate">{prov.primary_model || uiText("未设定")}</span>
                        </RuiTag>
                        {(prov.fallback_models || []).slice(0, 2).map((fb) => (
                          <RuiTag key={fb} variant="neutral" className="font-mono bot-mobile-hide">
                            {fb}
                          </RuiTag>
                        ))}
                        {(prov.fallback_models || []).length > 2 && (
                          <span className="text-xs text-slate-500 font-medium bot-mobile-hide">
                            +{(prov.fallback_models || []).length - 2}
                          </span>
                        )}
                      </div>
                    </div>

                    {prov.notes && (
                      <p className="text-xs text-slate-500 line-clamp-1 italic bot-mobile-hide">{prov.notes}</p>
                    )}
                  </div>

                  {/* Card Action Footer */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5 bot-provider-foot">
                    <div className="flex items-center gap-1">
                      <RuiButton
                        variant="secondary"
                        size="sm"
                        icon="timer"
                        loading={isPinging}
                        tooltip={uiText("测试连接延迟")}
                        aria-label={uiText("测试连接延迟")}
                        onClick={() => scope.pingProvider(prov)}
                      >
                        <span className="bot-mobile-hide">{isPinging ? uiText("测试中") : uiText("测通")}</span>
                      </RuiButton>
                      <RuiButton
                        variant="secondary"
                        size="sm"
                        icon="refresh-cw"
                        loading={isFetching}
                        tooltip={uiText("拉取模型列表")}
                        aria-label={uiText("拉取模型列表")}
                        onClick={() => scope.fetchModelsForProvider(prov)}
                      >
                        <span className="bot-mobile-hide">{isFetching ? uiText("拉取中") : uiText("拉取")}</span>
                      </RuiButton>
                      <RuiButton
                        variant="soft"
                        size="sm"
                        icon="list-checks"
                        tooltip={uiText("分配主选与备选模型")}
                        aria-label={uiText("分配主选与备选模型")}
                        onClick={() => handleOpenModels(prov)}
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      {!isActive && (
                        <RuiButton
                          variant="primary"
                          size="sm"
                          icon="circle-check"
                          loading={isActivating}
                          tooltip={isActivating ? uiText("切换中...") : uiText("设为生效")}
                          aria-label={isActivating ? uiText("切换中...") : uiText("设为生效")}
                          onClick={() => scope.activateProvider(prov)}
                        />
                      )}
                      <RuiButton
                        variant="ghost"
                        size="sm"
                        icon="pencil"
                        tooltip={uiText("编辑供应商")}
                        aria-label={uiText("编辑供应商")}
                        onClick={() => handleOpenEdit(prov)}
                      />
                      {!isActive && (
                        <RuiPopconfirm
                          title={`${uiText("确定要删除供应商 [")}${prov.name}] (${prov.id}${uiText(") 吗？")}`}
                          confirmText={uiText("删除")}
                          cancelText={uiText("取消")}
                          onConfirm={() => void handleDelete(prov)}
                        >
                          <RuiButton
                            variant="ghost"
                            size="sm"
                            icon="trash-2"
                            tooltip={uiText("删除供应商")}
                            aria-label={uiText("删除供应商")}
                            className="hover:!text-rose-600 hover:!bg-rose-50"
                          />
                        </RuiPopconfirm>
                      )}
                    </div>
                  </div>
                </div>
              </RuiCard>
            );
          })}
        </div>
      )}

      {/* Migrated Richuff UI Modals */}
      <ProviderEditModal
        open={editModalOpen}
        editingProvider={editingProvider}
        presets={state.presets}
        onClose={handleCloseEdit}
        onSaved={refreshProvidersAndCb}
      />

      <ProviderModelsModal
        open={modelsModalProvider !== null}
        provider={modelsModalProvider}
        fetchingRemote={
          modelsModalProvider ? Boolean(state.fetchingProviderModels[modelsModalProvider.id]) : false
        }
        onClose={handleCloseModels}
        onFetchRemote={(prov) => scope.fetchModelsForProvider(prov)}
        onSaved={refreshProvidersAndCb}
      />
    </div>
  );
}
