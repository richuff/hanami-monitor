import { uiText } from '../../../../i18n'
import React, { useEffect, useMemo, useState } from 'react';
import { RuiBadge, RuiButton, RuiEmpty, RuiIcon, RuiInput, RuiModal, useToast } from '../../../../vendor/richuff-ui/react/index.js';
import { apiRequest } from '../../api/client.ts';
import type { ModelProviderItem } from '../../types/dashboard.ts';

export interface ProviderModelsModalProps {
  open: boolean;
  provider: ModelProviderItem | null;
  fetchingRemote: boolean;
  onClose: () => void;
  onFetchRemote: (provider: ModelProviderItem) => Promise<void>;
  onSaved: () => Promise<void>;
}

export function ProviderModelsModal({
  open,
  provider,
  fetchingRemote,
  onClose,
  onFetchRemote,
  onSaved,
}: ProviderModelsModalProps): React.ReactElement {
  const toast = useToast();
  const [modelsPool, setModelsPool] = useState<string[]>([]);
  const [primaryModel, setPrimaryModel] = useState('');
  const [fallbackModels, setFallbackModels] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [customModel, setCustomModel] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !provider) return;
    const merged = Array.from(
      new Set([
        ...(provider.primary_model ? [provider.primary_model] : []),
        ...(provider.fallback_models || []),
        ...(provider.models || []),
      ]),
    );
    setModelsPool(merged);
    setPrimaryModel(provider.primary_model || '');
    setFallbackModels([...(provider.fallback_models || [])]);
    setSearch('');
    setCustomModel('');
  }, [open, provider]);

  // Keep models pool synced when remote fetch refreshes provider models
  useEffect(() => {
    if (!open || !provider) return;
    if (provider.models?.length) {
      setModelsPool((prev) => Array.from(new Set([...prev, ...provider.models])));
    }
  }, [open, provider, provider?.models]);

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return modelsPool;
    return modelsPool.filter((m) => m.toLowerCase().includes(q));
  }, [modelsPool, search]);

  const handleAddCustom = (): void => {
    const clean = customModel.trim();
    if (!clean) return;
    setModelsPool((prev) => (prev.includes(clean) ? prev : [clean, ...prev]));
    if (!primaryModel) setPrimaryModel(clean);
    setCustomModel('');
    toast.success(`${uiText("已添加自定义模型:")} ${clean}`);
  };

  const toggleFallback = (modelName: string): void => {
    setFallbackModels((prev) =>
      prev.includes(modelName) ? prev.filter((item) => item !== modelName) : [...prev, modelName],
    );
  };

  const handleSave = async (): Promise<void> => {
    if (!provider) return;
    if (!primaryModel.trim()) {
      toast.error(uiText("请指定主选模型"));
      return;
    }
    setSaving(true);
    try {
      await apiRequest(`/api/providers/${encodeURIComponent(provider.id)}/select_models`, {
        method: 'POST',
        body: {
          primary_model: primaryModel.trim(),
          fallback_models: fallbackModels.filter((m) => m !== primaryModel.trim()),
        },
      });
      toast.success(uiText("模型设置已保存并热重载生效！"));
      onClose();
      await onSaved();
    } catch {
      // handled by apiRequest
    } finally {
      setSaving(false);
    }
  };

  return (
    <RuiModal
      open={open && provider !== null}
      onClose={onClose}
      title={
        provider ? (
          <div className="flex items-center space-x-2.5">
            <span className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <RuiIcon name="list-checks" size={16} />
            </span>
            <div>
              <div className="text-sm font-semibold text-slate-900">
                {uiText("模型管理与分配:")} {provider.name}
              </div>
              <div className="text-xs font-mono text-slate-500">ID: {provider.id}</div>
            </div>
          </div>
        ) : (
          uiText("模型管理与分配")
        )
      }
      footer={
        <>
          <RuiButton variant="secondary" size="md" onClick={onClose}>
            {uiText("取消")}
          </RuiButton>
          <RuiButton
            variant="primary"
            size="md"
            icon="check"
            loading={saving}
            onClick={handleSave}
          >
            {saving ? uiText("保存中...") : uiText("保存并即时生效")}
          </RuiButton>
        </>
      }
    >
      <div className="space-y-3.5">
        {/* Add Custom Model & Remote Fetch */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex-1 min-w-[180px]">
            <RuiInput
              value={customModel}
              placeholder={uiText("手动添加新模型名称...")}
              className="font-mono"
              onChange={(val) => setCustomModel(val)}
            />
          </div>
          <RuiButton variant="secondary" size="md" icon="plus" onClick={handleAddCustom}>
            {uiText("添加")}
          </RuiButton>
          {provider && (
            <RuiButton
              variant="soft"
              size="md"
              icon="refresh-cw"
              loading={fetchingRemote}
              onClick={() => onFetchRemote(provider)}
            >
              {uiText("远端拉取")}
            </RuiButton>
          )}
        </div>

        {/* Search Input */}
        <div className="relative">
          <RuiIcon
            name="search"
            size={14}
            className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <RuiInput
            value={search}
            placeholder={uiText("过滤模型列表...")}
            style={{ paddingLeft: 34 }}
            onChange={(val) => setSearch(val)}
          />
        </div>

        {/* Scrollable Models List */}
        {filteredModels.length === 0 ? (
          <RuiEmpty
            icon="layers"
            description={uiText("暂无匹配模型，可点击「远端拉取」或手动输入添加")}
            className="py-8"
          />
        ) : (
          <div className="max-h-72 overflow-y-auto border border-slate-200/80 rounded-xl divide-y divide-slate-100">
            {filteredModels.map((m) => {
              const isPrimary = primaryModel === m;
              const isFallback = fallbackModels.includes(m);
              return (
                <div
                  key={m}
                  className={`px-3 py-2.5 flex items-center justify-between gap-2 transition ${
                    isPrimary ? 'bg-brand-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                    <input
                      type="radio"
                      name="rui_primary_model_choice"
                      checked={isPrimary}
                      onChange={() => setPrimaryModel(m)}
                      className="accent-indigo-600 cursor-pointer shrink-0"
                    />
                    <span
                      className={`font-mono text-xs truncate ${
                        isPrimary ? 'font-bold text-brand-800' : 'text-slate-800'
                      }`}
                      data-rui-tooltip={m}
                    >
                      {m}
                    </span>
                    {isPrimary && <RuiBadge variant="brand">{uiText("主选")}</RuiBadge>}
                    {isFallback && !isPrimary && <RuiBadge variant="neutral">{uiText("备选")}</RuiBadge>}
                  </label>

                  <RuiButton
                    variant={isFallback ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={isPrimary}
                    onClick={() => toggleFallback(m)}
                  >
                    {isPrimary ? uiText("已设为主选") : isFallback ? uiText("✓ 已设备选") : uiText("+ 设为备选")}
                  </RuiButton>
                </div>
              );
            })}
          </div>
        )}

        {/* Allocation Summary */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5">
          <div className="text-slate-700">
            <span className="font-semibold text-brand-700">{uiText("主选模型:")} </span>
            <span className="font-mono font-bold">{primaryModel || uiText("未选择")}</span>
          </div>
          <div className="text-slate-600 truncate">
            <span className="font-semibold text-slate-700">
              {uiText("备用模型 (")}{fallbackModels.filter((m) => m !== primaryModel).length}):{' '}
            </span>
            <span className="font-mono">
              {fallbackModels.filter((m) => m !== primaryModel).join(', ') || uiText("无")}
            </span>
          </div>
        </div>
      </div>
    </RuiModal>
  );
}
