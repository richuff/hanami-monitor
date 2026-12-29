import { uiText } from '../../../../i18n'
import React, { useEffect, useMemo, useState } from 'react';
import {
  RuiAlert,
  RuiBadge,
  RuiButton,
  RuiIcon,
  RuiInput,
  RuiInputNumber,
  RuiModal,
  RuiSelect,
  RuiSwitch,
  useToast,
} from '../../../../vendor/richuff-ui/react/index.js';
import type { SelectOptionItem } from '../../../../vendor/richuff-ui/react/index.js';
import { apiRequest, parseApiKeysInput, parseFallbackModelsInput } from '../../api/client.ts';
import type {
  ModelProviderItem,
  ProviderPresetItem,
  ProviderTestResult,
  ProviderType,
} from '../../types/dashboard.ts';

export interface ProviderEditModalProps {
  open: boolean;
  editingProvider: ModelProviderItem | null;
  presets: ProviderPresetItem[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

const PROVIDER_TYPE_OPTIONS: readonly SelectOptionItem[] = [
  { value: 'openai_compatible', label: uiText("OpenAI 兼容") },
  { value: 'ollama', label: uiText("本地 Ollama") },
  { value: 'gemini_official', label: uiText("Gemini 官方") },
];

export function ProviderEditModal({
  open,
  editingProvider,
  presets,
  onClose,
  onSaved,
}: ProviderEditModalProps): React.ReactElement {
  const toast = useToast();
  const isEdit = editingProvider !== null;

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [providerType, setProviderType] = useState<ProviderType>('openai_compatible');
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1');
  const [apiKeyText, setApiKeyText] = useState('');
  const [primaryModel, setPrimaryModel] = useState('');
  const [fallbackStr, setFallbackStr] = useState('');
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [timeoutSec, setTimeoutSec] = useState(15);
  const [enabled, setEnabled] = useState(true);
  const [useProxy, setUseProxy] = useState(false);
  const [notes, setNotes] = useState('');

  const [customModelMode, setCustomModelMode] = useState(false);
  const [primaryBadgeSearch, setPrimaryBadgeSearch] = useState('');
  const [primaryBadgeShowAll, setPrimaryBadgeShowAll] = useState(false);
  const [fallbackBadgeSearch, setFallbackBadgeSearch] = useState('');
  const [fallbackBadgeShowAll, setFallbackBadgeShowAll] = useState(false);

  const [testing, setTesting] = useState(false);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<ProviderTestResult | null>(null);

  useEffect(() => {
    if (!open) return;
    setTestResult(null);
    setCustomModelMode(false);
    setPrimaryBadgeSearch('');
    setPrimaryBadgeShowAll(false);
    setFallbackBadgeSearch('');
    setFallbackBadgeShowAll(false);

    if (editingProvider) {
      setId(editingProvider.id);
      setName(editingProvider.name);
      setProviderType(editingProvider.provider_type || 'openai_compatible');
      setBaseUrl(editingProvider.base_url);
      setPrimaryModel(editingProvider.primary_model || '');
      setFallbackStr((editingProvider.fallback_models || []).join(', '));
      const initialModels = [...(editingProvider.models || [])];
      if (editingProvider.primary_model && !initialModels.includes(editingProvider.primary_model)) {
        initialModels.unshift(editingProvider.primary_model);
      }
      setAvailableModels(initialModels);
      setTimeoutSec(editingProvider.timeout || 15);
      setEnabled(editingProvider.enabled !== false);
      setUseProxy(Boolean(editingProvider.use_proxy));
      setNotes(editingProvider.notes || '');
      setApiKeyText('');

      let cancelled = false;
      apiRequest<ModelProviderItem>(`/api/providers/${encodeURIComponent(editingProvider.id)}`, {
        silentError: true,
      })
        .then((detail) => {
          if (cancelled) return;
          if (Array.isArray(detail.api_keys) && detail.api_keys.length > 0) {
            setApiKeyText(detail.api_keys.join('\n'));
          } else {
            setApiKeyText(detail.api_key || '');
          }
        })
        .catch(() => {
          if (!cancelled) setApiKeyText('');
        });
      return () => {
        cancelled = true;
      };
    }

    setId('');
    setName('');
    setProviderType('openai_compatible');
    setBaseUrl('https://api.openai.com/v1');
    setApiKeyText('');
    setPrimaryModel('');
    setFallbackStr('');
    setAvailableModels([]);
    setTimeoutSec(15);
    setEnabled(true);
    setUseProxy(false);
    setNotes('');
    return undefined;
  }, [open, editingProvider]);

  const parsedKeys = useMemo(() => parseApiKeysInput(apiKeyText), [apiKeyText]);
  const selectedFallbacks = useMemo(() => parseFallbackModelsInput(fallbackStr), [fallbackStr]);
  const selectedFallbacksLower = useMemo(
    () => new Set(selectedFallbacks.map((m) => m.toLowerCase())),
    [selectedFallbacks],
  );

  const primarySelectOptions = useMemo<SelectOptionItem[]>(
    () => availableModels.map((m) => ({ value: m, label: m })),
    [availableModels],
  );

  const filteredPrimaryBadges = useMemo(() => {
    const q = primaryBadgeSearch.trim().toLowerCase();
    const list = q ? availableModels.filter((m) => m.toLowerCase().includes(q)) : availableModels;
    return !primaryBadgeShowAll && list.length > 30 ? list.slice(0, 30) : list;
  }, [availableModels, primaryBadgeSearch, primaryBadgeShowAll]);

  const filteredFallbackBadges = useMemo(() => {
    const q = fallbackBadgeSearch.trim().toLowerCase();
    const list = q ? availableModels.filter((m) => m.toLowerCase().includes(q)) : availableModels;
    return !fallbackBadgeShowAll && list.length > 30 ? list.slice(0, 30) : list;
  }, [availableModels, fallbackBadgeSearch, fallbackBadgeShowAll]);

  const applyPreset = (preset: ProviderPresetItem): void => {
    setId(preset.id);
    setName(preset.name);
    setProviderType(preset.provider_type || 'openai_compatible');
    setBaseUrl(preset.base_url);
    setPrimaryModel(preset.primary_model || '');
    setFallbackStr((preset.fallback_models || []).join(', '));
    setNotes(preset.notes || '');
    if (preset.api_key) setApiKeyText(preset.api_key);
    const presetModels = preset.models?.length
      ? preset.models
      : [preset.primary_model, ...(preset.fallback_models || [])].filter(Boolean);
    setAvailableModels((prev) => Array.from(new Set([...prev, ...presetModels])));
    toast.success(`${uiText("已套用预设模板:")} ${preset.name}`);
  };

  const toggleFallbackModel = (modelName: string): void => {
    const lower = modelName.trim().toLowerCase();
    const next = [...selectedFallbacks];
    const idx = next.findIndex((m) => m.toLowerCase() === lower);
    if (idx >= 0) next.splice(idx, 1);
    else next.push(modelName.trim());
    setFallbackStr(next.join(', '));
  };

  const handleTestConnection = async (): Promise<void> => {
    if (!baseUrl.trim()) {
      toast.error(uiText("请先填写 Base URL"));
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await apiRequest<ProviderTestResult>('/api/providers/test_connection', {
        method: 'POST',
        silentError: true,
        body: {
          base_url: baseUrl.trim(),
          api_key: parsedKeys[0] || apiKeyText.trim(),
          model: primaryModel.trim(),
          timeout: timeoutSec || 10,
          use_proxy: useProxy,
        },
      });
      setTestResult(res);
      if (res.success) {
        if (res.models && res.models.length > 0) {
          setAvailableModels((prev) => {
            const combined = Array.from(new Set([...prev, ...(res.models || [])]));
            if (!primaryModel && combined.length > 0) setPrimaryModel(combined[0]);
            return combined;
          });
        }
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setTestResult({ success: false, message, latency_ms: null });
    } finally {
      setTesting(false);
    }
  };

  const handleFetchModels = async (): Promise<void> => {
    if (!baseUrl.trim()) {
      toast.error(uiText("请先填写 Base URL"));
      return;
    }
    setFetchingModels(true);
    try {
      const res = await apiRequest<{ models?: string[] }>('/api/providers/fetch_models_preview', {
        method: 'POST',
        body: {
          base_url: baseUrl.trim(),
          api_key: parsedKeys[0] || apiKeyText.trim(),
          timeout: timeoutSec || 15,
          use_proxy: useProxy,
        },
      });
      if (res.models && res.models.length > 0) {
        const fetched = res.models;
        setAvailableModels((prev) => Array.from(new Set([...prev, ...fetched])));
        if (!primaryModel) setPrimaryModel(fetched[0]);
        toast.success(`${uiText("成功获取到")} ${fetched.length} ${uiText("个可用模型！")}`);
      } else {
        toast.warning(uiText("未能获取到模型列表，请检查端点是否支持 GET /models"));
      }
    } catch {
      // error toast handled by apiRequest
    } finally {
      setFetchingModels(false);
    }
  };

  const handleSave = async (): Promise<void> => {
    const cleanId = id.trim();
    const cleanUrl = baseUrl.trim();
    if (!cleanId) {
      toast.error(uiText("供应商 ID 不能为空"));
      return;
    }
    if (!cleanUrl) {
      toast.error(uiText("Base URL 不能为空"));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        id: cleanId,
        name: name.trim() || cleanId,
        provider_type: providerType,
        base_url: cleanUrl,
        api_key: parsedKeys[0] || '',
        api_keys: parsedKeys,
        primary_model: primaryModel.trim(),
        fallback_models: selectedFallbacks,
        models: availableModels,
        timeout: Math.max(5, Math.min(120, Math.round(timeoutSec || 15))),
        enabled,
        use_proxy: useProxy,
        notes: notes.trim(),
      };

      if (isEdit) {
        await apiRequest(`/api/providers/${encodeURIComponent(cleanId)}`, {
          method: 'PUT',
          body: payload,
        });
        toast.success(uiText("供应商配置已成功更新"));
      } else {
        await apiRequest('/api/providers', {
          method: 'POST',
          body: payload,
        });
        toast.success(uiText("供应商已成功创建"));
      }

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
      open={open}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
            <RuiIcon name="server" size={16} />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 leading-tight truncate">
              {isEdit ? uiText("编辑供应商") : uiText("新增供应商")}
            </div>
            <div className="text-xs font-normal text-slate-500 font-mono truncate">
              {id.trim() ? `ID: ${id.trim()}` : uiText("配置 API 端点、Key 与模型")}
            </div>
          </div>
        </div>
      }
      footer={
        <div className="w-full flex items-center justify-between gap-3 bot-provider-modal-foot">
          <div className="text-xs text-slate-500 font-mono truncate max-w-[260px] bot-provider-modal-foot__model">
            {primaryModel ? (
              <span className="text-brand-700 font-medium">{uiText("主模型:")} {primaryModel}</span>
            ) : (
              <span>{uiText("未指定主模型")}</span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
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
              {isEdit ? uiText("保存修改") : uiText("确认添加")}
            </RuiButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4 bot-provider-modal">
        {/* Preset Quick-Fill Bar */}
        {!isEdit && presets.length > 0 && (
          <div className="p-3 rounded-xl bg-brand-50/70 border border-brand-200/70 space-y-2">
            <div className="text-xs font-semibold text-brand-800 flex items-center gap-1.5">
              <RuiIcon name="zap" size={13} className="text-amber-500" />
              <span>{uiText("一键套用官方预设模板")}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="px-2.5 py-1 bg-white hover:bg-brand-100/70 text-slate-700 hover:text-brand-800 rounded-lg border border-brand-200/80 transition text-xs font-medium cursor-pointer"
                >
                  {preset.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Basic Identity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {uiText("供应商 ID (唯一标识) *")}
            </label>
            <RuiInput
              value={id}
              disabled={isEdit}
              placeholder={uiText("例如: deepseek / siliconflow")}
              className="font-mono"
              onChange={(val) => setId(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{uiText("显示名称 *")}</label>
            <RuiInput
              value={name}
              placeholder={uiText("例如: DeepSeek (官方)")}
              onChange={(val) => setName(val)}
            />
          </div>
        </div>

        {/* Endpoint & Type */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {uiText("Base URL 接口地址 *")}
            </label>
            <RuiInput
              value={baseUrl}
              placeholder={uiText("例如: https://api.deepseek.com/v1")}
              className="font-mono"
              onChange={(val) => setBaseUrl(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{uiText("接口类型")}</label>
            <RuiSelect
              fullWidth
              searchable={false}
              options={PROVIDER_TYPE_OPTIONS}
              value={providerType}
              onChange={(val) => setProviderType(val as ProviderType)}
            />
          </div>
        </div>

        {/* Multi-Key Textarea */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
            <label className="text-xs font-medium text-slate-600 min-w-0">
              {uiText("API Key")}
              {isEdit && <span className="text-slate-500 font-normal ml-1">{uiText("（留空保留原值）")}</span>}
            </label>
            {parsedKeys.length > 1 && (
              <RuiBadge variant="brand">
                {parsedKeys.length} {uiText("Key 轮换")}
              </RuiBadge>
            )}
          </div>
          <RuiInput
            textarea
            rows={2}
            value={apiKeyText}
            placeholder={uiText("支持多个 Key（每行或逗号分隔）")}
            className="font-mono text-xs"
            onChange={(val) => setApiKeyText(val)}
          />
        </div>

        {/* Pre-Save Connection Test & Model Discovery */}
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600">{uiText("连通测速与模型拉取")}</span>
            <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
              <RuiButton
                variant="soft"
                size="sm"
                icon="timer"
                loading={testing}
                className="w-full sm:w-auto justify-center"
                onClick={handleTestConnection}
              >
                {testing ? uiText("测试中...") : uiText("测通")}
              </RuiButton>
              <RuiButton
                variant="secondary"
                size="sm"
                icon="cloud-download"
                loading={fetchingModels}
                className="w-full sm:w-auto justify-center"
                onClick={handleFetchModels}
              >
                {fetchingModels ? uiText("获取中...") : uiText("拉取模型")}
              </RuiButton>
            </div>
          </div>

          {testResult && (
            <RuiAlert
              type={testResult.success ? 'success' : 'error'}
              title={testResult.success ? uiText("连通测试通过") : uiText("连通测试失败")}
              description={testResult.message}
            />
          )}
        </div>

        {/* Primary Model & Timeout */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-3">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-600">
                {uiText("主模型 *")}
              </label>
              {availableModels.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomModelMode((v) => !v)}
                  className="text-xs text-brand-600 hover:text-brand-700 font-medium cursor-pointer"
                >
                  {customModelMode ? uiText("列表选择") : uiText("手动输入")}
                </button>
              )}
            </div>

            {availableModels.length > 0 && !customModelMode ? (
              <RuiSelect
                fullWidth
                searchable
                placeholder={uiText("-- 请选择主选模型 --")}
                searchPlaceholder={uiText("快速过滤模型...")}
                options={primarySelectOptions}
                value={primaryModel}
                onChange={(val) => setPrimaryModel(val)}
              />
            ) : (
              <RuiInput
                value={primaryModel}
                placeholder={uiText("例如: deepseek-chat / gpt-4o")}
                className="font-mono"
                onChange={(val) => setPrimaryModel(val)}
              />
            )}
          </div>

          <div className="flex items-center justify-between gap-2 sm:block">
            <label className="block text-xs font-medium text-slate-600 sm:mb-1.5 shrink-0">{uiText("超时 (秒)")}</label>
            <RuiInputNumber
              value={timeoutSec}
              min={5}
              max={120}
              step={1}
              onChange={(val) => setTimeoutSec(val)}
            />
          </div>
        </div>

        {/* Quick Primary Badges (desktop shortcut; mobile uses searchable RuiSelect above) */}
        {availableModels.length > 0 && (
          <div className="hidden sm:block p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <RuiIcon name="zap" size={13} className="text-brand-600" />
                <span>{uiText("快捷主模型 (共")} {availableModels.length} {uiText("个)")}</span>
              </span>
              <div className="flex items-center gap-2 min-w-0">
                {availableModels.length > 15 && (
                  <RuiInput
                    value={primaryBadgeSearch}
                    placeholder={uiText("过滤模型...")}
                    className="w-32 sm:w-36 font-mono text-xs"
                    style={{ height: 28, padding: '2px 8px' }}
                    onChange={(val) => setPrimaryBadgeSearch(val)}
                  />
                )}
                {availableModels.length > 30 && (
                  <button
                    type="button"
                    onClick={() => setPrimaryBadgeShowAll((v) => !v)}
                    className="text-xs text-brand-600 hover:text-brand-800 font-medium cursor-pointer"
                  >
                    {primaryBadgeShowAll ? uiText("收起") : uiText("全部")}
                  </button>
                )}
              </div>
            </div>
            <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1.5 pr-1">
              {filteredPrimaryBadges.map((m) => {
                const selected = primaryModel === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setPrimaryModel(m);
                      setCustomModelMode(false);
                    }}
                    data-rui-tooltip={m}
                    className={`px-2 py-0.5 rounded-md text-xs font-mono cursor-pointer transition border truncate max-w-full sm:max-w-[260px] ${
                      selected
                        ? 'bg-brand-600 text-white font-semibold border-brand-600 shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Fallback Models */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-600">
            {uiText("备选模型 (逗号隔开)")}
          </label>
          <RuiInput
            value={fallbackStr}
            placeholder={uiText("例如: deepseek-reasoner, gpt-4o-mini")}
            className="font-mono"
            onChange={(val) => setFallbackStr(val)}
          />
          {availableModels.length > 0 && (
            <details className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <summary className="text-xs font-semibold text-slate-700 flex items-center justify-between gap-2 cursor-pointer select-none">
                <span className="flex items-center gap-1.5">
                  <RuiIcon name="list-checks" size={13} className="text-brand-600" />
                  <span>{uiText("点选备选模型 (已选")} {selectedFallbacks.length} {uiText("个)")}</span>
                </span>
                <span className="text-[11px] text-brand-600 font-normal">{uiText("展开 / 收起")}</span>
              </summary>
              <div className="mt-2 space-y-2">
                {(availableModels.length > 15 || availableModels.length > 30) && (
                  <div className="flex items-center gap-2 min-w-0">
                    {availableModels.length > 15 && (
                      <RuiInput
                        value={fallbackBadgeSearch}
                        placeholder={uiText("过滤备选...")}
                        className="flex-1 sm:flex-none sm:w-44 font-mono text-xs"
                        style={{ height: 28, padding: '2px 8px' }}
                        onChange={(val) => setFallbackBadgeSearch(val)}
                      />
                    )}
                    {availableModels.length > 30 && (
                      <button
                        type="button"
                        onClick={() => setFallbackBadgeShowAll((v) => !v)}
                        className="text-xs text-brand-600 hover:text-brand-800 font-medium cursor-pointer shrink-0"
                      >
                        {fallbackBadgeShowAll ? uiText("收起") : uiText("全部")}
                      </button>
                    )}
                  </div>
                )}
                <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1.5 pr-1">
                  {filteredFallbackBadges.map((m) => {
                    const selected = selectedFallbacksLower.has(m.toLowerCase());
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => toggleFallbackModel(m)}
                        data-rui-tooltip={m}
                        className={`px-2 py-0.5 rounded-md text-xs font-mono cursor-pointer transition border flex items-center gap-1 truncate max-w-full sm:max-w-[230px] ${
                          selected
                            ? 'bg-brand-600 text-white font-semibold border-brand-600 shadow-xs'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {selected && <RuiIcon name="check" size={11} className="shrink-0" />}
                        <span className="truncate">{m}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </details>
          )}
        </div>

        {/* Enabled Switch, Proxy Switch & Notes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {uiText("备注说明 (可选)")}
            </label>
            <RuiInput
              value={notes}
              placeholder={uiText("例如: 个人主力高速中转 Key")}
              onChange={(val) => setNotes(val)}
            />
          </div>
          <div className="pb-1">
            <RuiSwitch
              checked={enabled}
              label={uiText("启用该供应商")}
              onChange={(checked) => setEnabled(checked)}
            />
          </div>
          <div className="pb-1">
            <RuiSwitch
              checked={useProxy}
              label={uiText("走 VPS 代理")}
              onChange={(checked) => setUseProxy(checked)}
            />
          </div>
        </div>
      </div>
    </RuiModal>
  );
}
