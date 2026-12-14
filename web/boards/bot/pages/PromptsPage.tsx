import { uiText } from '../../../i18n'
import React, { useEffect, useMemo } from 'react';
import { RuiBadge, RuiButton, RuiCard, RuiIcon, RuiTabs } from '../../../vendor/richuff-ui/react/index.js';
import type { TabItem } from '../../../vendor/richuff-ui/react/index.js';
import { useDashboardScope } from '../context/DashboardContext.tsx';
import { useReactiveSnapshot } from '../bridge/useReactiveSnapshot.ts';

export function PromptsPage(): React.ReactElement {
  const scope = useDashboardScope();

  const state = useReactiveSnapshot(() => ({
    currentKey: scope.currentPromptKey,
    saving: Boolean(scope.promptSaving),
    content: String(scope.prompts[scope.currentPromptKey] || ''),
    promptTabs: [...(scope.promptTabs || [])],
  }));

  const tabItems = useMemo<TabItem[]>(
    () =>
      state.promptTabs.map((p) => ({
        value: p.key,
        label: `${p.label} (${p.file})`,
        icon: p.icon,
      })),
    [state.promptTabs],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!scope.promptSaving) {
          void scope.saveCurrentPrompt();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scope]);

  return (
    <div className="flex-1 flex flex-col min-h-0 ui-tab-enter">
      <RuiCard className="flex-1 rui-card-fill">
        <div className="flex-1 flex flex-col min-h-0 space-y-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 shrink-0">
            <div>
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <RuiIcon name="pen-tool" size={18} className="text-brand-600" />
                <span>{uiText("人设与提示词编辑器")}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {uiText("保存后自动写入文件并立即热重载生效，无需重启容器（支持 Ctrl+S 快捷保存）。")}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <RuiButton
                variant="secondary"
                size="md"
                icon="rotate-ccw"
                onClick={() => scope.loadPrompts()}
              >
                {uiText("重新载入")}
              </RuiButton>
              <RuiButton
                variant="primary"
                size="md"
                icon="save"
                loading={state.saving}
                onClick={() => scope.saveCurrentPrompt()}
              >
                {state.saving ? uiText("保存中...") : uiText("保存并热重载")}
              </RuiButton>
            </div>
          </div>

          {/* Prompt Sub-tabs */}
          <div className="shrink-0 overflow-x-auto pb-0.5">
            <RuiTabs
              items={tabItems}
              value={state.currentKey}
              onChange={(val) => {
                scope.currentPromptKey = val as typeof scope.currentPromptKey;
              }}
            />
          </div>

          {/* Full-Height Dynamic Markdown Editor */}
          <div className="prompt-editor relative flex-1 flex flex-col min-h-[380px]">
            <div className="absolute top-3 right-3 z-10 pointer-events-none">
              <RuiBadge variant="neutral" className="font-mono">
                {uiText("Markdown 语法")}
              </RuiBadge>
            </div>
            <textarea
              value={state.content}
              onChange={(e) => {
                scope.prompts[state.currentKey] = e.target.value;
              }}
              placeholder={uiText("加载中...")}
              className="w-full flex-1 min-h-[380px] p-4 pr-28 rounded-xl bg-white border border-slate-200 text-slate-800 font-mono text-sm leading-relaxed focus:outline-none soft-focus shadow-xs resize-y"
            />
          </div>

          {/* Footer Meta */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1 shrink-0">
            <span>
              {uiText("当前字数：")}
              <strong className="font-mono text-slate-800">{state.content.length}</strong> {uiText("字符")}
            </span>
            <span>{uiText("保存时将同时同步至磁盘文件并实时热重载至内存")}</span>
          </div>
        </div>
      </RuiCard>
    </div>
  );
}
