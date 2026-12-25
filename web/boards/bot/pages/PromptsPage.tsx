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
        label: p.label,
        icon: p.icon,
      })),
    [state.promptTabs],
  );

  const activePromptMeta = useMemo(
    () => state.promptTabs.find((p) => p.key === state.currentKey),
    [state.promptTabs, state.currentKey],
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
        <div className="flex-1 flex flex-col min-h-0 space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 shrink-0 bot-nowrap">
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-1.5 truncate">
                <RuiIcon name="pen-tool" size={17} className="text-brand-600 shrink-0" />
                <span className="truncate">{uiText("人设与提示词")}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 bot-mobile-hide">
                {uiText("保存后自动写入文件并立即热重载生效，无需重启容器（支持 Ctrl+S 快捷保存）。")}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 bot-nowrap">
              <RuiButton
                variant="secondary"
                size="sm"
                icon="rotate-ccw"
                tooltip={uiText("重新载入")}
                aria-label={uiText("重新载入")}
                onClick={() => scope.loadPrompts()}
              >
                <span className="bot-mobile-hide">{uiText("重载")}</span>
              </RuiButton>
              <RuiButton
                variant="primary"
                size="sm"
                icon="save"
                loading={state.saving}
                onClick={() => scope.saveCurrentPrompt()}
              >
                {state.saving ? uiText("保存中...") : uiText("保存")}
              </RuiButton>
            </div>
          </div>

          {/* Prompt Sub-tabs */}
          <div className="shrink-0 overflow-x-auto bot-no-scrollbar pb-0.5">
            <RuiTabs
              items={tabItems}
              value={state.currentKey}
              onChange={(val) => {
                scope.currentPromptKey = val as typeof scope.currentPromptKey;
              }}
            />
          </div>

          {/* Full-Height Dynamic Markdown Editor */}
          <div className="prompt-editor relative flex-1 flex flex-col min-h-[260px] sm:min-h-[380px]">
            <div className="hidden sm:block absolute top-3 right-3 z-10 pointer-events-none">
              <RuiBadge variant="neutral" className="font-mono">
                {activePromptMeta?.file || 'Markdown'}
              </RuiBadge>
            </div>
            <textarea
              value={state.content}
              onChange={(e) => {
                scope.prompts[state.currentKey] = e.target.value;
              }}
              placeholder={uiText("加载中...")}
              className="w-full flex-1 min-h-[260px] sm:min-h-[380px] p-3 sm:p-4 sm:pr-28 rounded-xl bg-white border border-slate-200 text-slate-800 font-mono text-[13px] sm:text-sm leading-relaxed focus:outline-none soft-focus shadow-xs resize-y"
            />
          </div>

          {/* Footer Meta */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pt-0.5 shrink-0 bot-nowrap">
            <span>
              <strong className="font-mono text-slate-800">{state.content.length}</strong> {uiText("字符")}
            </span>
            <span className="font-mono text-slate-500 truncate">
              {activePromptMeta?.file || ''}
            </span>
          </div>
        </div>
      </RuiCard>
    </div>
  );
}
