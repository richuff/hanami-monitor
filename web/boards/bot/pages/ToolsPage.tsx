import { uiText } from '../../../i18n';
import React, { useMemo, useState } from 'react';
import {
  RuiBadge,
  RuiButton,
  RuiCard,
  RuiEmpty,
  RuiIcon,
  RuiInput,
  RuiModal,
  RuiPopconfirm,
  RuiSwitch,
  RuiTag,
} from '../../../vendor/richuff-ui/react/index.js';
import { useDashboardScope } from '../context/DashboardContext.tsx';
import { useReactiveSnapshot } from '../bridge/useReactiveSnapshot.ts';

interface NativeToolItem {
  name: string;
  category?: string;
  description?: string;
  enabled?: boolean;
  inputSchema?: {
    properties?: Record<string, { type?: string; description?: string }>;
    required?: string[];
  };
}

interface McpToolItem {
  name: string;
  description?: string;
}

interface McpServerItem {
  id: string;
  name: string;
  description?: string;
  type: string;
  command?: string;
  args?: string[];
  url?: string;
  enabled?: boolean;
  connected?: boolean;
  tools?: McpToolItem[];
  last_error?: string | null;
}

export function ToolsPage(): React.ReactElement {
  const scope = useDashboardScope() as any;
  const [nativeSearch, setNativeSearch] = useState('');
  const [nativeCategory, setNativeCategory] = useState('all');
  const [detailNative, setDetailNative] = useState<NativeToolItem | null>(null);
  const [detailMcpId, setDetailMcpId] = useState<string | null>(null);
  const [mcpToolSearch, setMcpToolSearch] = useState('');

  const state = useReactiveSnapshot(() => ({
    subTab: String(scope.toolsSubTab || 'mcp') as 'mcp' | 'native',
    nativeTools: (Array.isArray(scope.nativeTools) ? [...scope.nativeTools] : []) as NativeToolItem[],
    mcpServers: (Array.isArray(scope.mcpServers) ? [...scope.mcpServers] : []) as McpServerItem[],
    pingingId: String(scope.pingingId || ''),
    togglingMcpId: scope.togglingMcpId as string | null,
  }));

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const t of state.nativeTools) {
      if (t.category) set.add(t.category);
    }
    return ['all', ...Array.from(set)];
  }, [state.nativeTools]);

  const filteredNative = useMemo(() => {
    const q = nativeSearch.trim().toLowerCase();
    return state.nativeTools.filter((t) => {
      if (nativeCategory !== 'all' && t.category !== nativeCategory) return false;
      if (!q) return true;
      return (
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.category || '').toLowerCase().includes(q) ||
        String(t.description || '').toLowerCase().includes(q)
      );
    });
  }, [state.nativeTools, nativeCategory, nativeSearch]);

  const detailMcp = useMemo(
    () => (detailMcpId ? state.mcpServers.find((s) => s.id === detailMcpId) || null : null),
    [detailMcpId, state.mcpServers],
  );

  const filteredDetailMcpTools = useMemo(() => {
    const list = detailMcp?.tools || [];
    const q = mcpToolSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.description || '').toLowerCase().includes(q),
    );
  }, [detailMcp, mcpToolSearch]);

  const nativeSchemaEntries = useMemo(() => {
    const props = detailNative?.inputSchema?.properties || {};
    const req = new Set(detailNative?.inputSchema?.required || []);
    return Object.entries(props).map(([key, val]) => ({
      key,
      type: val?.type || 'any',
      description: val?.description || '',
      required: req.has(key),
    }));
  }, [detailNative]);

  return (
    <div className="space-y-4 ui-tab-enter">
      {/* Compact Header Card */}
      <RuiCard className="bot-compact-card">
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-1.5">
                <RuiIcon name="wrench" size={17} className="text-brand-600 shrink-0" />
                <span>{uiText('工具与 MCP')}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 bot-mobile-hide">
                {uiText('管理原生内置工具与外部 MCP 服务，支持开关启停与在线调试。')}
              </p>
            </div>

            <div className="bot-tools-actions flex flex-wrap items-center gap-2 shrink-0">
              <div className="bot-tools-subtabs p-0.5 rounded-xl bg-slate-100 border border-slate-200/80 flex text-xs">
                <button
                  type="button"
                  onClick={() => {
                    scope.toolsSubTab = 'mcp';
                  }}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                    state.subTab === 'mcp'
                      ? 'bg-white text-brand-700 font-semibold shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <RuiIcon name="network" size={13} className="shrink-0" />
                  <span>{uiText('MCP 服务')} ({state.mcpServers.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    scope.toolsSubTab = 'native';
                  }}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                    state.subTab === 'native'
                      ? 'bg-white text-brand-700 font-semibold shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <RuiIcon name="box" size={13} className="shrink-0" />
                  <span>{uiText('内置工具')} ({state.nativeTools.length})</span>
                </button>
              </div>

              <RuiButton
                variant="secondary"
                size="sm"
                icon="play"
                onClick={() => scope.openToolTestModal()}
              >
                {uiText('在线调试')}
              </RuiButton>
              <RuiButton
                variant="primary"
                size="sm"
                icon="plus"
                onClick={() => scope.openMcpServerModal(null)}
              >
                {uiText('新增 MCP')}
              </RuiButton>
            </div>
          </div>
        </div>
      </RuiCard>

      {/* VIEW 1: MCP Servers */}
      {state.subTab === 'mcp' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.mcpServers.length === 0 ? (
            <div className="md:col-span-2">
              <RuiCard>
                <RuiEmpty
                  icon="network"
                  description={uiText('暂无 MCP 服务，点击「新增 MCP」添加')}
                />
              </RuiCard>
            </div>
          ) : (
            state.mcpServers.map((s) => {
              const tools = s.tools || [];
              const previewTools = tools.slice(0, 4);
              const extraCount = Math.max(0, tools.length - previewTools.length);
              const cmdLine =
                s.type === 'stdio'
                  ? `${s.command || ''} ${(s.args || []).join(' ')}`.trim()
                  : s.url || '';
              return (
                <RuiCard key={s.id} className="bot-compact-card">
                  <div className="flex flex-col justify-between h-full gap-2.5">
                    <div className="space-y-2">
                      {/* Top row */}
                      <div className="flex items-start justify-between gap-2 bot-nowrap">
                        <div className="min-w-0 flex-1 space-y-1">
                          <h4 className="text-sm font-bold text-slate-900 leading-snug break-words">
                            {s.name}
                          </h4>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <RuiTag variant={s.type === 'stdio' ? 'success' : 'brand'}>
                              {String(s.type || '').toUpperCase()}
                            </RuiTag>
                            <span className="text-[11px] font-mono text-slate-500 truncate">
                              {s.id}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 pt-0.5 bot-nowrap">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              s.connected && s.enabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                            }`}
                          />
                          <RuiSwitch
                            checked={Boolean(s.enabled)}
                            disabled={state.togglingMcpId === s.id}
                            onChange={() => scope.toggleMcpServer(s)}
                          />
                        </div>
                      </div>

                      {s.description && (
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {s.description}
                        </p>
                      )}

                      {cmdLine && (
                        <div
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] font-mono text-slate-600 truncate"
                          data-rui-tooltip={cmdLine}
                        >
                          <span className="text-slate-400 mr-1">$</span>
                          {cmdLine}
                        </div>
                      )}

                      {/* Compact Tools preview + open full modal */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 bot-nowrap">
                          <span className="font-medium">
                            {uiText('已注册工具')} ({tools.length})
                          </span>
                          {tools.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setMcpToolSearch('');
                                setDetailMcpId(s.id);
                              }}
                              className="text-brand-600 hover:text-brand-700 font-medium cursor-pointer shrink-0"
                            >
                              {uiText('查看全部')} →
                            </button>
                          )}
                        </div>
                        {tools.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {previewTools.map((t) => (
                              <button
                                key={t.name}
                                type="button"
                                onClick={() => scope.openToolTestModal(t.name, s.id)}
                                data-rui-tooltip={t.description || t.name}
                                className="px-2 py-0.5 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 text-[11px] font-mono cursor-pointer truncate max-w-[160px]"
                              >
                                {t.name}
                              </button>
                            ))}
                            {extraCount > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setMcpToolSearch('');
                                  setDetailMcpId(s.id);
                                }}
                                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium cursor-pointer"
                              >
                                +{extraCount} {uiText('更多')}
                              </button>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400">
                            {s.connected ? uiText('未导出工具') : uiText('未连接，点击测通启动')}
                          </p>
                        )}
                      </div>

                      {s.last_error && (
                        <button
                          type="button"
                          onClick={() => {
                            setMcpToolSearch('');
                            setDetailMcpId(s.id);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700 truncate cursor-pointer"
                        >
                          {s.last_error}
                        </button>
                      )}
                    </div>

                    {/* Single-row compact footer */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 bot-nowrap">
                      <RuiBadge
                        variant={s.connected ? 'success' : 'neutral'}
                        dotStatus={s.connected ? 'live' : undefined}
                      >
                        {s.connected ? uiText('已就绪') : uiText('未连接')}
                      </RuiBadge>
                      <div className="flex items-center gap-1 shrink-0 bot-nowrap">
                        <RuiButton
                          variant="ghost"
                          size="sm"
                          icon="info"
                          tooltip={uiText('查看详情与全部工具')}
                          aria-label={uiText('查看详情与全部工具')}
                          onClick={() => {
                            setMcpToolSearch('');
                            setDetailMcpId(s.id);
                          }}
                        />
                        <RuiButton
                          variant="secondary"
                          size="sm"
                          icon="refresh-cw"
                          loading={state.pingingId === s.id}
                          tooltip={uiText('测试连接')}
                          aria-label={uiText('测试连接')}
                          onClick={() => scope.pingMcpServer(s)}
                        >
                          <span className="bot-mobile-hide">{uiText('测通')}</span>
                        </RuiButton>
                        <RuiButton
                          variant="ghost"
                          size="sm"
                          icon="pencil"
                          tooltip={uiText('编辑服务')}
                          aria-label={uiText('编辑服务')}
                          onClick={() => scope.openMcpServerModal(s)}
                        />
                        <RuiPopconfirm
                          title={`${uiText('确定删除 MCP 服务 [')}${s.name}]？`}
                          confirmText={uiText('删除')}
                          cancelText={uiText('取消')}
                          onConfirm={() => scope.deleteMcpServer(s.id)}
                        >
                          <RuiButton
                            variant="ghost"
                            size="sm"
                            icon="trash-2"
                            tooltip={uiText('删除服务')}
                            aria-label={uiText('删除服务')}
                            className="hover:!text-rose-600 hover:!bg-rose-50"
                          />
                        </RuiPopconfirm>
                      </div>
                    </div>
                  </div>
                </RuiCard>
              );
            })
          )}
        </div>
      )}

      {/* VIEW 2: Built-in Native Tools (Search + Category filter + Compact Cards + Detail Modal) */}
      {state.subTab === 'native' && (
        <div className="space-y-3">
          <RuiCard className="bot-compact-card">
            <div className="space-y-2.5">
              <div className="relative">
                <RuiIcon
                  name="search"
                  size={14}
                  className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <RuiInput
                  value={nativeSearch}
                  placeholder={uiText('搜索内置工具名称或功能...')}
                  style={{ paddingLeft: 34 }}
                  onChange={(val) => setNativeSearch(val)}
                />
              </div>
              <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto bot-no-scrollbar pb-0.5">
                {categories.map((cat) => {
                  const active = nativeCategory === cat;
                  const count =
                    cat === 'all'
                      ? state.nativeTools.length
                      : state.nativeTools.filter((t) => t.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNativeCategory(cat)}
                      className={`px-2.5 py-1 rounded-lg text-xs border transition cursor-pointer shrink-0 whitespace-nowrap ${
                        active
                          ? 'bg-brand-50 border-brand-300 text-brand-700 font-semibold'
                          : 'bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cat === 'all' ? uiText('全部') : cat} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          </RuiCard>

          {filteredNative.length === 0 ? (
            <RuiCard>
              <RuiEmpty icon="box" description={uiText('未找到匹配的内置工具')} />
            </RuiCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredNative.map((t) => (
                <RuiCard key={t.name} interactive className="bot-compact-card">
                  <div className="flex flex-col gap-2">
                    {/* Row 1: Name + Switch */}
                    <div className="flex items-center justify-between gap-2 bot-nowrap">
                      <button
                        type="button"
                        onClick={() => setDetailNative(t)}
                        className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer bot-nowrap"
                      >
                        <span
                          className="text-xs font-bold font-mono text-slate-900 truncate"
                          data-rui-tooltip={t.name}
                        >
                          {t.name}
                        </span>
                      </button>
                      <RuiSwitch
                        checked={Boolean(t.enabled)}
                        onChange={() => scope.toggleNativeTool(t)}
                      />
                    </div>

                    {/* Row 2: 1-line description */}
                    <p
                      onClick={() => setDetailNative(t)}
                      className="text-xs text-slate-500 line-clamp-1 leading-relaxed cursor-pointer"
                    >
                      {t.description || uiText('暂无说明')}
                    </p>

                    {/* Row 3: Category + compact actions */}
                    <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2 bot-nowrap">
                      <RuiTag variant="brand" className="truncate max-w-[150px]">
                        {t.category || uiText('原生')}
                      </RuiTag>
                      <div className="flex items-center gap-1 shrink-0 bot-nowrap">
                        <RuiButton
                          variant="ghost"
                          size="sm"
                          icon="info"
                          tooltip={uiText('查看入参详情')}
                          aria-label={uiText('查看入参详情')}
                          onClick={() => setDetailNative(t)}
                        />
                        <RuiButton
                          variant="soft"
                          size="sm"
                          icon="play"
                          tooltip={uiText('在线试运行')}
                          aria-label={uiText('在线试运行')}
                          onClick={() => scope.openToolTestModal(t.name)}
                        >
                          <span className="bot-mobile-hide">{uiText('试运行')}</span>
                        </RuiButton>
                      </div>
                    </div>
                  </div>
                </RuiCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Detail Modal: Native Tool Schema & Description */}
      <RuiModal
        open={detailNative !== null}
        onClose={() => setDetailNative(null)}
        title={
          detailNative ? (
            <div className="min-w-0">
              <div className="text-sm font-bold font-mono text-slate-900 truncate">
                {detailNative.name}
              </div>
              <div className="text-xs font-normal text-slate-500 mt-0.5">
                {detailNative.category || uiText('内置工具')} ·{' '}
                {detailNative.enabled ? uiText('已启用') : uiText('已停用')}
              </div>
            </div>
          ) : (
            uiText('工具详情')
          )
        }
        footer={
          detailNative ? (
            <div className="bot-modal-foot flex items-center justify-end gap-2 w-full">
              <RuiButton variant="secondary" size="md" onClick={() => setDetailNative(null)}>
                {uiText('关闭')}
              </RuiButton>
              <RuiButton
                variant="primary"
                size="md"
                icon="play"
                onClick={() => {
                  const name = detailNative.name;
                  setDetailNative(null);
                  scope.openToolTestModal(name);
                }}
              >
                {uiText('在线试运行')}
              </RuiButton>
            </div>
          ) : undefined
        }
      >
        {detailNative && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 leading-relaxed">
              {detailNative.description || uiText('暂无详细说明')}
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-slate-700">
                {uiText('入参定义')} ({nativeSchemaEntries.length})
              </div>
              {nativeSchemaEntries.length === 0 ? (
                <div className="text-slate-400 py-2">{uiText('该工具无需入参')}</div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                  {nativeSchemaEntries.map((p) => (
                    <div key={p.key} className="p-2.5 bg-white space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono font-bold text-slate-900">{p.key}</span>
                        <RuiTag variant="neutral">{p.type}</RuiTag>
                        {p.required && <RuiBadge variant="danger">{uiText('必填')}</RuiBadge>}
                      </div>
                      {p.description && <p className="text-slate-500 leading-relaxed">{p.description}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </RuiModal>

      {/* Detail Modal: MCP Server Full Info & Searchable Tools */}
      <RuiModal
        open={detailMcp !== null}
        onClose={() => setDetailMcpId(null)}
        title={
          detailMcp ? (
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">{detailMcp.name}</div>
              <div className="text-xs font-normal font-mono text-slate-500 truncate">
                {detailMcp.type.toUpperCase()} · {detailMcp.id}
              </div>
            </div>
          ) : (
            uiText('MCP 服务详情')
          )
        }
        footer={
          detailMcp ? (
            <div className="bot-modal-foot flex items-center justify-end gap-2 w-full">
              <RuiButton variant="secondary" size="md" onClick={() => setDetailMcpId(null)}>
                {uiText('关闭')}
              </RuiButton>
              <RuiButton
                variant="primary"
                size="md"
                icon="pencil"
                onClick={() => {
                  const target = detailMcp;
                  setDetailMcpId(null);
                  scope.openMcpServerModal(target);
                }}
              >
                {uiText('编辑配置')}
              </RuiButton>
            </div>
          ) : undefined
        }
      >
        {detailMcp && (
          <div className="space-y-3 text-xs">
            {detailMcp.description && (
              <p className="text-slate-600 leading-relaxed">{detailMcp.description}</p>
            )}

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-mono text-[11px] text-slate-700 break-all">
              $ {detailMcp.type === 'stdio' ? `${detailMcp.command || ''} ${(detailMcp.args || []).join(' ')}` : detailMcp.url}
            </div>

            {detailMcp.last_error && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 break-all">
                {detailMcp.last_error}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">
                  {uiText('已注册工具')} ({(detailMcp.tools || []).length})
                </span>
              </div>
              {(detailMcp.tools || []).length > 6 && (
                <RuiInput
                  value={mcpToolSearch}
                  placeholder={uiText('过滤该服务下的工具...')}
                  onChange={(val) => setMcpToolSearch(val)}
                />
              )}
              {filteredDetailMcpTools.length === 0 ? (
                <div className="text-slate-400 py-3 text-center">{uiText('暂无匹配工具')}</div>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200/80 rounded-xl">
                  {filteredDetailMcpTools.map((t) => (
                    <div
                      key={t.name}
                      className="p-2.5 bg-white flex items-start justify-between gap-2 bot-nowrap"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="font-mono font-bold text-slate-900 truncate">{t.name}</div>
                        {t.description && (
                          <div className="text-[11px] text-slate-500 line-clamp-2">{t.description}</div>
                        )}
                      </div>
                      <RuiButton
                        variant="soft"
                        size="sm"
                        icon="play"
                        aria-label={uiText('调试此工具')}
                        onClick={() => {
                          const sid = detailMcp.id;
                          setDetailMcpId(null);
                          scope.openToolTestModal(t.name, sid);
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </RuiModal>
    </div>
  );
}
