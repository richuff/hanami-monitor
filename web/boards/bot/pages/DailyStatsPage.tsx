import { english, uiText } from '../../../i18n'
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RuiAlert,
  RuiBadge,
  RuiBarChart,
  RuiButton,
  RuiCard,
  RuiEmpty,
  RuiIcon,
  RuiInput,
  RuiLineChart,
  RuiModal,
  RuiPieChart,
  RuiProgress,
  RuiSelect,
  RuiSkeleton,
  RuiStatistic,
  RuiSwitch,
  RuiTable,
  RuiTabs,
  RuiTag,
  toast,
} from '../../../vendor/richuff-ui/react/index.js';
import type {
  BadgeVariant,
  ChartSeriesData,
  PieChartDataItem,
  ProgressStatus,
  SelectOptionItem,
  TabItem,
  TableColumnItem,
  TableRowData,
  TrendDirection,
} from '../../../vendor/richuff-ui/react/index.js';
import { apiRequest } from '../api/client.ts';

interface DailyStatRow {
  date: string;
  label: string;
  requests: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  cached_tokens: number;
  cache_hit_ratio: number;
  avg_tokens_per_request?: number;
  avg_latency_ms?: number;
  provider_switches?: number;
  estimated_cost?: number;
  group_messages: number;
  private_messages: number;
  total_messages: number;
  ai_replies: number;
  tool_calls: number;
  stickers_sent: number;
  errors: number;
}

interface ModelStatItem {
  model: string;
  requests: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  cached_tokens: number;
  cache_hit_ratio?: number;
  avg_latency_ms?: number;
  estimated_cost?: number;
}

interface ScopeStatItem {
  scope: string;
  display_name?: string;
  requests: number;
  prompt_tokens?: number;
  total_tokens: number;
  cached_tokens: number;
  cache_hit_ratio?: number;
}

interface ToolStatItem {
  tool_name: string;
  calls: number;
  successes: number;
  failures: number;
  success_rate: number;
  avg_latency_ms: number;
  max_latency_ms: number;
  total_latency_ms: number;
  last_used: number;
}

interface PricingRule {
  input_per_1m: number;
  cached_per_1m: number;
  output_per_1m: number;
}

interface PricingConfig {
  currency: 'USD' | 'CNY';
  rules: Record<string, PricingRule>;
}

interface DailyStatsResponse {
  days_window: number;
  last_updated: number;
  today: DailyStatRow;
  yesterday: DailyStatRow;
  period_totals: {
    requests: number;
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    cached_tokens: number;
    group_messages: number;
    private_messages: number;
    total_messages: number;
    ai_replies: number;
    tool_calls: number;
    stickers_sent: number;
    errors: number;
    provider_switches?: number;
    avg_latency_ms?: number;
    estimated_cost?: number;
    cache_hit_ratio: number;
  };
  daily: DailyStatRow[];
  by_model: ModelStatItem[];
  by_scope: ScopeStatItem[];
  by_tool?: ToolStatItem[];
  pricing?: PricingConfig;
  embedding: {
    cache_hits: number;
    cache_misses: number;
    total_requests: number;
    cache_hit_ratio: number;
  };
  all_time_llm: {
    total_requests: number;
    total_tokens: number;
    total_prompt_tokens: number;
    total_completion_tokens: number;
    total_cached_tokens: number;
    prompt_cache_hit_ratio: number;
  };
}

type DaysWindow = '7' | '14' | '30';
type TokenChartMode = 'total' | 'completion' | 'cache';
type ActivityChartMode = 'messages' | 'tools' | 'health';
type LatencyChartMode = 'latency' | 'switches' | 'cost';

const LATENCY_CHART_TABS: readonly TabItem[] = [
  { value: 'latency', label: uiText("平均延迟 (ms)") },
  { value: 'switches', label: uiText("供应商切换") },
  { value: 'cost', label: uiText("每日估算费用") },
];

const CURRENCY_OPTIONS: readonly SelectOptionItem[] = [
  { value: 'USD', label: uiText("美元 (USD $)") },
  { value: 'CNY', label: uiText("人民币 (CNY ¥)") },
];

function formatCost(amount: number, currency: 'USD' | 'CNY' = 'USD'): string {
  const sym = currency === 'CNY' ? '¥' : '$';
  if (!Number.isFinite(amount) || amount <= 0) return `${sym}0.00`;
  if (amount < 0.01) return `${sym}${amount.toFixed(4)}`;
  return `${sym}${amount.toFixed(2)}`;
}

const WINDOW_TABS: readonly TabItem[] = [
  { value: '7', label: uiText("近 7 天"), icon: 'calendar' },
  { value: '14', label: uiText("近 14 天"), icon: 'bar-chart-3' },
  { value: '30', label: uiText("近 30 天"), icon: 'trending-up' },
];

const TOKEN_CHART_TABS: readonly TabItem[] = [
  { value: 'total', label: uiText("总量与缓存") },
  { value: 'completion', label: uiText("补全输出") },
  { value: 'cache', label: uiText("命中率 %") },
];

const ACTIVITY_CHART_TABS: readonly TabItem[] = [
  { value: 'messages', label: uiText("消息与回复") },
  { value: 'tools', label: uiText("工具与表情") },
  { value: 'health', label: uiText("请求与异常") },
];

const PIE_COLORS: readonly string[] = [
  '#4F46E5',
  '#7C3AED',
  '#EC4899',
  '#06B6D4',
  '#10B981',
  '#F59E0B',
  '#94A3B8',
];

function formatCompact(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${Math.round(abs)}`;
}

function formatPercent(ratio: number, digits = 1): string {
  if (!Number.isFinite(ratio) || ratio <= 0) return `0.${'0'.repeat(digits)}%`;
  return `${(ratio * 100).toFixed(digits)}%`;
}

function formatUpdatedTime(ts: number): string {
  if (!ts || !Number.isFinite(ts)) return uiText("刚刚更新");
  const ms = ts > 1_000_000_000_000 ? ts : ts * 1000;
  const d = new Date(ms);
  const pad = (v: number): string => String(v).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatDeltaTrend(
  todayVal: number,
  yesterdayVal: number,
  unit = '',
): { text: string; direction: TrendDirection } {
  const diff = todayVal - yesterdayVal;
  if (diff === 0) {
    return { text: uiText("与昨日持平"), direction: 'neutral' };
  }
  const sign = diff > 0 ? '+' : '';
  return {
    text: `${uiText("较昨日")} ${sign}${formatCompact(diff)}${unit}`,
    direction: diff > 0 ? 'up' : 'neutral',
  };
}

function formatPpTrend(
  todayRatio: number,
  yesterdayRatio: number,
): { text: string; direction: TrendDirection } {
  const diffPp = Number(((todayRatio - yesterdayRatio) * 100).toFixed(1));
  if (Math.abs(diffPp) < 0.05) {
    return { text: uiText("命中率与昨日持平"), direction: 'neutral' };
  }
  const sign = diffPp > 0 ? '+' : '';
  return {
    text: `${uiText("较昨日")} ${sign}${diffPp.toFixed(1)} pp`,
    direction: diffPp > 0 ? 'up' : 'neutral',
  };
}

function formatScopeFallback(raw: string): string {
  if (raw === 'group_shared') return uiText("共享群聊上下文");
  if (raw.startsWith('group_')) return `${uiText("群聊")} ${raw.slice(6)}`;
  if (raw.startsWith('private_')) return `${uiText("私聊")} ${raw.slice(8)}`;
  return raw;
}

function resolveScopeKind(raw: string): { label: string; variant: BadgeVariant } {
  if (raw === 'group_shared') return { label: uiText("共享群"), variant: 'brand' };
  if (raw.startsWith('group_')) return { label: uiText("群聊"), variant: 'success' };
  if (raw.startsWith('private_')) return { label: uiText("私聊"), variant: 'warning' };
  return { label: uiText("会话"), variant: 'neutral' };
}

function progressStatusByRatio(ratio: number): ProgressStatus {
  if (ratio >= 0.45) return 'success';
  if (ratio >= 0.15) return 'default';
  return 'warning';
}

function badgeVariantByHitRatio(ratio: number): BadgeVariant {
  if (ratio >= 0.45) return 'success';
  if (ratio >= 0.15) return 'brand';
  return 'neutral';
}

function hasAnyPositiveValue(series: readonly ChartSeriesData[]): boolean {
  return series.some((s) => s.values.some((v) => v > 0));
}

function isRowActive(row: DailyStatRow): boolean {
  return (
    row.requests > 0 ||
    row.total_tokens > 0 ||
    row.total_messages > 0 ||
    row.ai_replies > 0 ||
    row.tool_calls > 0 ||
    row.stickers_sent > 0 ||
    row.errors > 0
  );
}

function buildTopPieData(
  items: readonly { name: string; value: number }[],
  maxPrimary = 5,
): PieChartDataItem[] {
  const positive = items.filter((item) => item.value > 0);
  if (positive.length === 0) return [];
  const primary = positive.slice(0, maxPrimary).map((item, idx) => ({
    name: item.name,
    value: item.value,
    color: PIE_COLORS[idx % (PIE_COLORS.length - 1)],
  }));
  const restSum = positive.slice(maxPrimary).reduce((acc, item) => acc + item.value, 0);
  if (restSum > 0) {
    primary.push({
      name: `${uiText("其余")} ${positive.length - maxPrimary} ${uiText("项")}`,
      value: restSum,
      color: PIE_COLORS[PIE_COLORS.length - 1],
    });
  }
  return primary;
}

export function DailyStatsPage(): React.ReactElement {

  const [daysWindow, setDaysWindow] = useState<DaysWindow>(() => {
    try {
      const saved = localStorage.getItem('hakimi_stats_days');
      if (saved === '7' || saved === '14' || saved === '30') return saved;
    } catch {
      // ignore
    }
    return '14';
  });
  const [tokenMode, setTokenMode] = useState<TokenChartMode>('total');
  const [activityMode, setActivityMode] = useState<ActivityChartMode>('messages');
  const [latencyMode, setLatencyMode] = useState<LatencyChartMode>('latency');
  const [pricingOpen, setPricingOpen] = useState<boolean>(false);
  const [pricingSaving, setPricingSaving] = useState<boolean>(false);
  const [pricingCurrency, setPricingCurrency] = useState<'USD' | 'CNY'>('USD');
  const [pricingRulesDraft, setPricingRulesDraft] = useState<Record<string, PricingRule>>({});
  const [onlyActiveDays, setOnlyActiveDays] = useState<boolean>(() => {
    try {
      return localStorage.getItem('hakimi_stats_only_active') !== '0';
    } catch {
      return true;
    }
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string>('');
  const [data, setData] = useState<DailyStatsResponse | null>(null);
  const [showAllModels, setShowAllModels] = useState<boolean>(false);
  const [showAllScopes, setShowAllScopes] = useState<boolean>(false);
  const [detailDayRow, setDetailDayRow] = useState<DailyStatRow | null>(null);

  const fetchStats = useCallback(
    async (days: DaysWindow) => {
      setLoading(true);
      setLoadError('');
      try {
        const res = await apiRequest<DailyStatsResponse>(`/api/stats/daily?days=${days}`, {
        });
        setAuthError(false);
        setData(res);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : uiText("加载统计数据失败");
        if (msg === 'Unauthorized') {
          setAuthError(true);
        } else {
          setLoadError(msg);
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void fetchStats(daysWindow);
  }, [daysWindow, fetchStats]);

  const dailyRows = useMemo(() => data?.daily ?? [], [data]);
  const labels = useMemo(() => dailyRows.map((d) => d.label), [dailyRows]);
  const todayDate = data?.today?.date ?? '';

  // Token chart series by active mode (avoids scale squashing)
  const tokenSeries = useMemo<ChartSeriesData[]>(() => {
    if (tokenMode === 'completion') {
      return [
        {
          name: uiText("补全输出 Token"),
          color: '#F59E0B',
          values: dailyRows.map((d) => d.completion_tokens),
        },
        {
          name: uiText("均次请求 Token"),
          color: '#7C3AED',
          values: dailyRows.map((d) =>
            d.avg_tokens_per_request ?? (d.requests > 0 ? Math.round(d.total_tokens / d.requests) : 0),
          ),
        },
      ];
    }
    if (tokenMode === 'cache') {
      return [
        {
          name: uiText("KV-Cache 命中率 (%)"),
          color: '#10B981',
          values: dailyRows.map((d) => Number((d.cache_hit_ratio * 100).toFixed(1))),
        },
      ];
    }
    return [
      {
        name: uiText("总 Token"),
        color: '#4F46E5',
        values: dailyRows.map((d) => d.total_tokens),
      },
      {
        name: uiText("KV-Cache 命中"),
        color: '#10B981',
        values: dailyRows.map((d) => d.cached_tokens),
      },
    ];
  }, [dailyRows, tokenMode]);

  // Activity chart series by active mode
  const activitySeries = useMemo<ChartSeriesData[]>(() => {
    if (activityMode === 'tools') {
      return [
        {
          name: uiText("工具调用"),
          color: '#06B6D4',
          values: dailyRows.map((d) => d.tool_calls),
        },
        {
          name: uiText("表情包发送"),
          color: '#EC4899',
          values: dailyRows.map((d) => d.stickers_sent),
        },
      ];
    }
    if (activityMode === 'health') {
      return [
        {
          name: uiText("LLM 请求"),
          color: '#6366F1',
          values: dailyRows.map((d) => d.requests),
        },
        {
          name: uiText("异常次数"),
          color: '#E11D48',
          values: dailyRows.map((d) => d.errors),
        },
      ];
    }
    return [
      {
        name: uiText("群聊消息"),
        color: '#4F46E5',
        values: dailyRows.map((d) => d.group_messages),
      },
      {
        name: uiText("私聊消息"),
        color: '#0EA5E9',
        values: dailyRows.map((d) => d.private_messages),
      },
      {
        name: uiText("AI 回复"),
        color: '#8B5CF6',
        values: dailyRows.map((d) => d.ai_replies),
      },
    ];
  }, [dailyRows, activityMode]);

  // Peak & average summaries for charts
  const tokenPeak = useMemo(() => {
    if (dailyRows.length === 0) return { label: '—', value: 0, dailyAvg: 0 };
    let peak = dailyRows[0];
    let sum = 0;
    for (const row of dailyRows) {
      sum += row.total_tokens;
      if (row.total_tokens > peak.total_tokens) peak = row;
    }
    return {
      label: peak.total_tokens > 0 ? peak.label : '—',
      value: peak.total_tokens,
      dailyAvg: Math.round(sum / dailyRows.length),
    };
  }, [dailyRows]);

  const activityPeak = useMemo(() => {
    if (dailyRows.length === 0) return { label: '—', messages: 0, replies: 0 };
    let peak = dailyRows[0];
    for (const row of dailyRows) {
      if (row.total_messages > peak.total_messages) peak = row;
    }
    return {
      label: peak.total_messages > 0 ? peak.label : '—',
      messages: peak.total_messages,
      replies: peak.ai_replies,
    };
  }, [dailyRows]);

  // Models & Scopes breakdown
  const allTimeTokens = data?.all_time_llm?.total_tokens ?? 0;

  const topModels = useMemo(() => {
    const raw = (data?.by_model ?? []).filter((m) => m.total_tokens > 0 || m.requests > 0);
    const totalSum = raw.reduce((acc, m) => acc + m.total_tokens, 0) || allTimeTokens || 1;
    return raw.slice(0, 6).map((m, idx) => ({
      ...m,
      shortName: m.model.replace(/^models\//, ''),
      sharePercent: (m.total_tokens / totalSum) * 100,
      hitRatio:
        m.cache_hit_ratio ?? (m.prompt_tokens > 0 ? m.cached_tokens / m.prompt_tokens : 0),
      color: PIE_COLORS[idx % (PIE_COLORS.length - 1)],
    }));
  }, [data, allTimeTokens]);

  const modelPieData = useMemo<PieChartDataItem[]>(
    () =>
      buildTopPieData(
        (data?.by_model ?? []).map((m) => ({
          name: m.model.replace(/^models\//, ''),
          value: m.total_tokens,
        })),
        5,
      ),
    [data],
  );

  const topScopes = useMemo(() => {
    const raw = (data?.by_scope ?? []).filter((s) => s.total_tokens > 0 || s.requests > 0);
    const totalSum = raw.reduce((acc, s) => acc + s.total_tokens, 0) || allTimeTokens || 1;
    return raw.slice(0, 6).map((s, idx) => {
      const promptT = s.prompt_tokens ?? 0;
      const hitRatio = s.cache_hit_ratio ?? (promptT > 0 ? s.cached_tokens / promptT : 0);
      return {
        ...s,
        label: s.display_name || formatScopeFallback(s.scope),
        kind: resolveScopeKind(s.scope),
        sharePercent: (s.total_tokens / totalSum) * 100,
        hitRatio,
        color: PIE_COLORS[idx % (PIE_COLORS.length - 1)],
      };
    });
  }, [data, allTimeTokens]);

  const scopePieData = useMemo<PieChartDataItem[]>(
    () =>
      buildTopPieData(
        (data?.by_scope ?? []).map((s) => ({
          name: s.display_name || formatScopeFallback(s.scope),
          value: s.total_tokens,
        })),
        5,
      ),
    [data],
  );

  // Table rows + row highlight indices
  const orderedDailyRows = useMemo(() => {
    const reversed = [...dailyRows].reverse();
    if (!onlyActiveDays) return reversed;
    return reversed.filter((row) => row.date === todayDate || isRowActive(row));
  }, [dailyRows, onlyActiveDays, todayDate]);

  const latencySeries = useMemo<ChartSeriesData[]>(() => {
    if (latencyMode === 'switches') {
      return [
        {
          name: uiText("跨供应商切换次数"),
          color: '#F59E0B',
          values: dailyRows.map((d) => d.provider_switches ?? 0),
        },
      ];
    }
    if (latencyMode === 'cost') {
      return [
        {
          name: `${uiText("每日估算费用 (")}${data?.pricing?.currency ?? 'USD'})`,
          color: '#10B981',
          values: dailyRows.map((d) => Number((d.estimated_cost ?? 0).toFixed(4))),
        },
      ];
    }
    return [
      {
        name: uiText("LLM 平均响应延迟 (ms)"),
        color: '#6366F1',
        values: dailyRows.map((d) => d.avg_latency_ms ?? 0),
      },
    ];
  }, [dailyRows, latencyMode, data?.pricing?.currency]);

  const currency: 'USD' | 'CNY' = data?.pricing?.currency === 'CNY' ? 'CNY' : 'USD';

  const openPricingModal = (): void => {
    const p = data?.pricing;
    setPricingCurrency(p?.currency === 'CNY' ? 'CNY' : 'USD');
    setPricingRulesDraft(
      JSON.parse(
        JSON.stringify(
          p?.rules ?? {
            default: { input_per_1m: 0.15, cached_per_1m: 0.0375, output_per_1m: 0.6 },
            'gemini-flash': { input_per_1m: 0.15, cached_per_1m: 0.0375, output_per_1m: 0.6 },
            'gemini-pro': { input_per_1m: 1.25, cached_per_1m: 0.3125, output_per_1m: 5.0 },
            deepseek: { input_per_1m: 0.27, cached_per_1m: 0.07, output_per_1m: 1.1 },
          },
        ),
      ) as Record<string, PricingRule>,
    );
    setPricingOpen(true);
  };

  const handleSavePricing = async (): Promise<void> => {
    setPricingSaving(true);
    try {
      await apiRequest('/api/stats/pricing', {
        method: 'POST',
        body: { currency: pricingCurrency, rules: pricingRulesDraft },
      });
      toast.success(uiText("模型单价配置已保存并重新估算费用"));
      setPricingOpen(false);
      await fetchStats(daysWindow);
    } catch {
      // apiRequest handles toast
    } finally {
      setPricingSaving(false);
    }
  };

  const handleExportCsv = (): void => {
    if (dailyRows.length === 0) {
      toast.error(uiText("暂无可导出的统计数据"));
      return;
    }
    const headers = [
      uiText("日期"),
      uiText("群聊消息"),
      uiText("私聊消息"),
      uiText("AI回复"),
      uiText("工具调用"),
      uiText("表情包"),
      uiText("LLM请求"),
      uiText("平均延迟(ms)"),
      uiText("供应商切换"),
      uiText("总Token"),
      uiText("缓存命中Token"),
      uiText("缓存命中率"),
      `${uiText("估算费用(")}${currency})`,
      uiText("异常数"),
    ];
    const lines = [
      headers.join(','),
      ...orderedDailyRows.map((r) =>
        [
          r.date,
          r.group_messages,
          r.private_messages,
          r.ai_replies,
          r.tool_calls,
          r.stickers_sent,
          r.requests,
          r.avg_latency_ms ?? 0,
          r.provider_switches ?? 0,
          r.total_tokens,
          r.cached_tokens,
          `${(r.cache_hit_ratio * 100).toFixed(1)}%`,
          (r.estimated_cost ?? 0).toFixed(4),
          r.errors,
        ].join(','),
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hakimi-daily-stats-${daysWindow}d-${todayDate || 'export'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`${uiText("已导出近")} ${daysWindow} ${uiText("天统计报表 CSV")}`);
  };

  const tableColumns = useMemo<TableColumnItem[]>(
    () => [
      { key: 'date', title: uiText("日期"), width: '148px' },
      { key: 'group_messages', title: uiText("群聊消息"), align: 'right' },
      { key: 'private_messages', title: uiText("私聊消息"), align: 'right' },
      { key: 'ai_replies', title: uiText("AI 回复"), align: 'right' },
      { key: 'tool_calls', title: uiText("工具调用"), align: 'right' },
      { key: 'stickers_sent', title: uiText("表情包"), align: 'right' },
      { key: 'requests', title: uiText("LLM 请求"), align: 'right' },
      { key: 'avg_latency', title: uiText("平均延迟"), align: 'right' },
      { key: 'total_tokens', title: uiText("总 Token"), align: 'right' },
      { key: 'cost', title: uiText("估算费用"), align: 'right' },
      { key: 'cache_hit', title: uiText("缓存命中率"), align: 'right' },
      { key: 'errors', title: uiText("异常"), align: 'right' },
    ],
    [],
  );

  const tableRows = useMemo<TableRowData[]>(
    () =>
      orderedDailyRows.map((row) => ({
        date: row.date === todayDate ? `${row.date} ${uiText("· 今日")}` : row.date,
        group_messages: row.group_messages.toLocaleString(),
        private_messages: row.private_messages.toLocaleString(),
        ai_replies: row.ai_replies.toLocaleString(),
        tool_calls: row.tool_calls.toLocaleString(),
        stickers_sent: row.stickers_sent.toLocaleString(),
        requests: row.requests.toLocaleString(),
        avg_latency: (row.avg_latency_ms ?? 0) > 0 ? `${row.avg_latency_ms} ms` : '—',
        total_tokens: row.total_tokens.toLocaleString(),
        cost: (row.estimated_cost ?? 0) > 0 ? formatCost(row.estimated_cost ?? 0, currency) : '—',
        cache_hit: row.prompt_tokens > 0 ? formatPercent(row.cache_hit_ratio) : '—',
        errors: row.errors > 0 ? `⚠ ${row.errors}` : '0',
      })),
    [orderedDailyRows, todayDate, currency],
  );

  const toolColumns = useMemo<TableColumnItem[]>(
    () => [
      { key: 'tool_name', title: uiText("工具 / MCP 名称") },
      { key: 'calls', title: uiText("调用次数"), align: 'right' },
      { key: 'success_rate', title: uiText("成功率"), align: 'right' },
      { key: 'avg_latency', title: uiText("平均耗时"), align: 'right' },
      { key: 'max_latency', title: uiText("峰值耗时"), align: 'right' },
      { key: 'total_latency', title: uiText("累计耗时"), align: 'right' },
    ],
    [],
  );

  const toolRows = useMemo<TableRowData[]>(
    () =>
      (data?.by_tool ?? []).map((t) => ({
        tool_name: t.tool_name,
        calls: t.calls.toLocaleString(),
        success_rate: `${(t.success_rate * 100).toFixed(1)}%`,
        avg_latency: `${t.avg_latency_ms} ms`,
        max_latency: `${t.max_latency_ms} ms`,
        total_latency: t.total_latency_ms >= 1000 ? `${(t.total_latency_ms / 1000).toFixed(1)} s` : `${t.total_latency_ms} ms`,
      })),
    [data?.by_tool],
  );

  // Scoped row highlight CSS for RuiTable (today row & error rows)
  const tableRowHighlightCss = useMemo(() => {
    const rules: string[] = [];
    orderedDailyRows.forEach((row, idx) => {
      const nth = idx + 1;
      if (row.errors > 0) {
        rules.push(
          `.daily-stats-table tbody tr:nth-child(${nth}) { background: rgba(255, 241, 242, 0.85) !important; box-shadow: inset 3px 0 0 #E11D48; }`,
          `.daily-stats-table tbody tr:nth-child(${nth}) td:last-child { color: #BE123C; font-weight: 700; }`,
        );
      } else if (row.date === todayDate) {
        rules.push(
          `.daily-stats-table tbody tr:nth-child(${nth}) { background: rgba(238, 242, 255, 0.72) !important; box-shadow: inset 3px 0 0 #4F46E5; }`,
          `.daily-stats-table tbody tr:nth-child(${nth}) td:first-child { color: #3730A3; font-weight: 700; }`,
        );
      }
    });
    return rules.join('\n');
  }, [orderedDailyRows, todayDate]);

  // Derived KPI metrics
  const today = data?.today;
  const yesterday = data?.yesterday;
  const period = data?.period_totals;

  const todayTokens = today?.total_tokens ?? 0;
  const todayRequests = today?.requests ?? 0;

  const todayMessages = today?.total_messages ?? 0;
  const todayReplies = today?.ai_replies ?? 0;
  const todayReplyRate = todayMessages > 0 ? (todayReplies / todayMessages) * 100 : null;
  const periodReplyRate =
    (period?.total_messages ?? 0) > 0
      ? ((period?.ai_replies ?? 0) / (period?.total_messages ?? 1)) * 100
      : null;

  const todayErrors = today?.errors ?? 0;
  const todayErrorRate =
    todayRequests + todayErrors > 0 ? (todayErrors / (todayRequests + todayErrors)) * 100 : 0;

  const todayHitRatio = today?.cache_hit_ratio ?? 0;
  const yesterdayHitRatio = yesterday?.cache_hit_ratio ?? 0;
  const allTimeHitRatio = data?.all_time_llm?.prompt_cache_hit_ratio ?? 0;
  const embHitRatio = data?.embedding?.cache_hit_ratio ?? 0;

  const tokenTrend = formatDeltaTrend(todayTokens, yesterday?.total_tokens ?? 0);
  const msgTrend = formatDeltaTrend(todayMessages, yesterday?.total_messages ?? 0, english ? "" : " 条");
  const reqTrend = formatDeltaTrend(todayRequests, yesterday?.requests ?? 0, english ? "" : " 次");
  const hitTrend = formatPpTrend(todayHitRatio, yesterdayHitRatio);

  const tokenHasData = hasAnyPositiveValue(tokenSeries);
  const activityHasData = hasAnyPositiveValue(activitySeries);

  const activeDaysCount = useMemo(
    () => dailyRows.filter((row) => isRowActive(row)).length,
    [dailyRows],
  );

  // Full-page Auth Required state
  if (authError && !data) {
    return (
      <div className="space-y-6">
        <RuiCard>
          <div className="space-y-4">
            <RuiAlert
              type="warning"
              title={uiText("花见登录已过期")}
              description={uiText("请重新登录花见。")} />
            <div className="flex flex-wrap items-center gap-3">
              <RuiButton
                variant="secondary"
                size="sm"
                loading={loading}
                onClick={() => void fetchStats(daysWindow)}
              >
                <RuiIcon name="refresh-cw" size={14} />
                <span>{uiText("重新加载")}</span>
              </RuiButton>
            </div>
          </div>
        </RuiCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {tableRowHighlightCss ? <style>{tableRowHighlightCss}</style> : null}

      {/* Header Toolbar */}
      <RuiCard>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-200/60 flex items-center justify-center shrink-0 mt-0.5">
              <RuiIcon name="bar-chart-3" size={19} />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  {uiText("数据统计与趋势")}
                </h2>
                <RuiBadge variant="brand">{uiText("近").trim()} {daysWindow} {uiText("天")}</RuiBadge>
                {data ? (
                  <RuiTag variant="neutral" className="bot-mobile-hide">
                    {uiText("活跃")} {activeDaysCount}/{dailyRows.length} {uiText("天")}
                    {data.last_updated ? <> · {uiText('已更新于')} {formatUpdatedTime(data.last_updated)}</> : null}
                  </RuiTag>
                ) : null}
              </div>
              <p className="text-xs text-slate-500 bot-mobile-hide">
                {uiText("实时聚合每日群聊/私聊收发、AI 回复转化、工具与表情包调用、Token 效率及缓存命中趋势")}
              </p>
            </div>
          </div>

          <div className="stats-actions flex flex-wrap items-center gap-2 shrink-0">
            <RuiTabs
              items={WINDOW_TABS}
              value={daysWindow}
              onChange={(val) => {
                if (val === '7' || val === '14' || val === '30') {
                  setDaysWindow(val);
                }
              }}
            />
            <div className="stats-actions__btns flex items-center gap-1.5">
              <RuiButton variant="secondary" size="sm" aria-label={uiText("单价配置")} onClick={openPricingModal}>
                <RuiIcon name="coins" size={14} />
                <span>{uiText("单价")}</span>
              </RuiButton>
              <RuiButton variant="secondary" size="sm" aria-label={uiText("导出 CSV")} onClick={handleExportCsv}>
                <RuiIcon name="download" size={14} />
                <span>{uiText("导出")}</span>
              </RuiButton>
              <RuiButton
                variant="secondary"
                size="sm"
                loading={loading}
                aria-label={uiText("刷新统计")}
                onClick={() => void fetchStats(daysWindow)}
              >
                <RuiIcon name="refresh-cw" size={14} />
                <span>{uiText("刷新")}</span>
              </RuiButton>
            </div>
          </div>
        </div>
      </RuiCard>

      {loadError ? (
        <RuiAlert
          type="error"
          title={uiText("加载统计数据出现异常")}
          description={loadError}
          closable
          onClose={() => setLoadError('')}
        />
      ) : null}

      {/* Top KPI Cards */}
      {loading && !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((k) => (
              <RuiCard key={k}>
                <div className="space-y-3">
                  <RuiSkeleton width="42%" height="14px" />
                  <RuiSkeleton width="68%" height="28px" />
                  <RuiSkeleton width="85%" height="12px" />
                  <RuiSkeleton width="100%" height="10px" />
                </div>
              </RuiCard>
            ))}
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {[0, 1].map((k) => (
              <RuiCard key={k}>
                <div className="space-y-4">
                  <RuiSkeleton width="45%" height="18px" />
                  <RuiSkeleton width="100%" height="250px" rounded="12px" />
                </div>
              </RuiCard>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* KPI 1: Tokens */}
            <RuiCard interactive>
              <div className="flex flex-col justify-between h-full gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                    <RuiIcon name="cpu" size={16} />
                  </div>
                  <RuiBadge variant="neutral" className="font-mono">
                    {uiText("周期")} {formatCompact(period?.total_tokens ?? 0)}
                  </RuiBadge>
                </div>

                <RuiStatistic
                  label={uiText("今日 Token 消耗")}
                  value={formatCompact(todayTokens)}
                  trend={tokenTrend.text}
                  trendDirection={tokenTrend.direction}
                />

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 gap-2">
                  <span>
                    {uiText("估算费用")} <strong className="font-mono text-slate-800">{formatCost(today?.estimated_cost ?? 0, currency)}</strong>
                  </span>
                  <span>
                    {uiText("周期")} <strong className="font-mono text-slate-800">{formatCost(period?.estimated_cost ?? 0, currency)}</strong>
                  </span>
                </div>
              </div>
            </RuiCard>

            {/* KPI 2: Messages & Reply Conversion */}
            <RuiCard interactive>
              <div className="flex flex-col justify-between h-full gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                    <RuiIcon name="messages-square" size={16} />
                  </div>
                  <RuiBadge variant="neutral" className="font-mono">
                    {uiText("周期")} {(period?.total_messages ?? 0).toLocaleString()} {english ? "" : "条"}
                  </RuiBadge>
                </div>

                <RuiStatistic
                  label={uiText("今日消息收发")}
                  value={todayMessages.toLocaleString()}
                  suffix={`${uiText('群聊')} ${today?.group_messages ?? 0} · ${uiText('私聊')} ${today?.private_messages ?? 0}`}
                  trend={msgTrend.text}
                  trendDirection={msgTrend.direction}
                />

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 gap-2">
                  <span>
                    {uiText("回复转化")}{' '}
                    <strong className="font-mono text-slate-800">
                      {todayReplyRate !== null ? `${Math.min(999, todayReplyRate).toFixed(0)}%` : '—'}
                    </strong>
                  </span>
                  <span>
                    {uiText("周期均转")}{' '}
                    <strong className="font-mono text-slate-800">
                      {periodReplyRate !== null ? `${Math.min(999, periodReplyRate).toFixed(0)}%` : '—'}
                    </strong>
                  </span>
                </div>
              </div>
            </RuiCard>

            {/* KPI 3: Requests, Capabilities & Error Rate */}
            <RuiCard interactive>
              <div className="flex flex-col justify-between h-full gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                    <RuiIcon name="activity" size={16} />
                  </div>
                  <RuiBadge variant={todayErrors > 0 ? 'danger' : 'success'}>
                    {todayErrors > 0 ? `${uiText("今日异常")} ${todayErrors}` : uiText("运行零异常")}
                  </RuiBadge>
                </div>

                <RuiStatistic
                  label={uiText("今日 LLM 请求")}
                  value={todayRequests.toLocaleString()}
                  suffix={`${uiText('AI 回复')} ${todayReplies}`}
                  trend={reqTrend.text}
                  trendDirection={reqTrend.direction}
                />

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 gap-2">
                  <span>
                    {uiText("错误率")}{' '}
                    <strong
                      className={`font-mono ${todayErrorRate > 0 ? 'text-rose-600' : 'text-emerald-600'}`}
                    >
                      {todayErrorRate.toFixed(1)}%
                    </strong>
                  </span>
                  <span className="font-mono text-slate-700">
                    {uiText("工具")} {today?.tool_calls ?? 0} {uiText("· 表情")} {today?.stickers_sent ?? 0}
                  </span>
                </div>
              </div>
            </RuiCard>

            {/* KPI 4: Cache Hit Rates with Dual RuiProgress */}
            <RuiCard interactive>
              <div className="flex flex-col justify-between h-full gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <RuiIcon name="zap" size={16} />
                  </div>
                  <RuiBadge variant={badgeVariantByHitRatio(todayHitRatio)}>
                    {uiText("累计")} {formatPercent(allTimeHitRatio)}
                  </RuiBadge>
                </div>

                <RuiStatistic
                  label={uiText("今日 KV-Cache 命中率")}
                  value={(todayHitRatio * 100).toFixed(1)}
                  suffix="%"
                  trend={hitTrend.text}
                  trendDirection={hitTrend.direction}
                />

                <div className="pt-2.5 border-t border-slate-100 space-y-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>{uiText("Prompt KV 缓存")}</span>
                      <span className="font-mono text-slate-700">
                        {formatCompact(today?.cached_tokens ?? 0)} / {formatCompact(today?.prompt_tokens ?? 0)}
                      </span>
                    </div>
                    <RuiProgress
                      percent={todayHitRatio * 100}
                      status={progressStatusByRatio(todayHitRatio)}
                      showText={false}
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>{uiText("向量 Embedding 缓存")}</span>
                      <span className="font-mono text-slate-700">
                        {formatPercent(embHitRatio)} ({data?.embedding?.cache_hits ?? 0}/
                        {data?.embedding?.total_requests ?? 0})
                      </span>
                    </div>
                    <RuiProgress
                      percent={embHitRatio * 100}
                      status={progressStatusByRatio(embHitRatio)}
                      showText={false}
                    />
                  </div>
                </div>
              </div>
            </RuiCard>
          </div>

          {/* Primary Charts: Daily Token & Daily Activity */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <RuiCard
              title={
                <div className="flex items-center gap-2">
                  <span>{uiText("每日 Token 趋势")}</span>
                  <RuiBadge variant="neutral">{uiText("折线面积图")}</RuiBadge>
                </div>
              }
              extra={
                <RuiTabs
                  items={TOKEN_CHART_TABS}
                  value={tokenMode}
                  onChange={(val) => {
                    if (val === 'total' || val === 'completion' || val === 'cache') {
                      setTokenMode(val);
                    }
                  }}
                />
              }
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {tokenMode === 'total'
                      ? uiText("对比每日总 Token 消耗与 Prompt KV-Cache 命中量")
                      : tokenMode === 'completion'
                        ? uiText("独立纵轴展示每日补全输出与均次请求 Token，避免被海量输入压扁")
                        : uiText("追踪每日 Prompt KV-Cache 命中百分比变化（%）")}
                  </span>
                  <span className="font-mono text-slate-700 shrink-0">
                    {uiText("峰值")} {tokenPeak.label} ({formatCompact(tokenPeak.value)}{uiText(") · 日均")}{' '}
                    {formatCompact(tokenPeak.dailyAvg)}
                  </span>
                </div>

                {labels.length > 0 && tokenHasData ? (
                  <RuiLineChart
                    labels={labels}
                    series={tokenSeries}
                    height={270}
                    smooth
                    area
                    ariaLabel={uiText("每日 Token 消耗趋势")}
                  />
                ) : (
                  <RuiEmpty
                    icon="trending-up"
                    description={
                      tokenMode === 'cache'
                        ? uiText("所选周期内暂无缓存命中记录，连续多轮对话后将自动绘制命中率曲线")
                        : uiText("所选周期内暂无 Token 消耗记录，产生对话后将自动绘制每日趋势")
                    }
                  />
                )}
              </div>
            </RuiCard>

            <RuiCard
              title={
                <div className="flex items-center gap-2">
                  <span>{uiText("每日交互与调用分布")}</span>
                  <RuiBadge variant="neutral">{uiText("分组柱状图")}</RuiBadge>
                </div>
              }
              extra={
                <RuiTabs
                  items={ACTIVITY_CHART_TABS}
                  value={activityMode}
                  onChange={(val) => {
                    if (val === 'messages' || val === 'tools' || val === 'health') {
                      setActivityMode(val);
                    }
                  }}
                />
              }
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {activityMode === 'messages'
                      ? uiText("按日统计群聊消息、私聊消息与 AI 实际回复次数")
                      : activityMode === 'tools'
                        ? uiText("独立展示每日工具/MCP 调用与表情包自动发送次数")
                        : uiText("监控每日大模型请求量与异常失败次数")}
                  </span>
                  <span className="font-mono text-slate-700 shrink-0">
                    {activityMode === 'messages'
                      ? `${uiText("消息峰值")} ${activityPeak.label} (${activityPeak.messages}${english ? ")" : " 条)"}`
                      : activityMode === 'tools'
                        ? `${uiText("周期工具")} ${period?.tool_calls ?? 0} ${uiText("· 表情")} ${period?.stickers_sent ?? 0}`
                        : `${uiText("周期请求")} ${(period?.requests ?? 0).toLocaleString()} ${uiText("· 异常")} ${period?.errors ?? 0}`}
                  </span>
                </div>

                {labels.length > 0 && activityHasData ? (
                  <RuiBarChart
                    labels={labels}
                    series={activitySeries}
                    height={270}
                    ariaLabel={uiText("每日消息交互分布")}
                  />
                ) : (
                  <RuiEmpty
                    icon={activityMode === 'tools' ? 'wrench' : 'bar-chart-3'}
                    description={
                      activityMode === 'tools'
                        ? uiText("所选周期内暂无工具调用或表情包记录，触发工具与表情后将自动统计")
                        : uiText("所选周期内暂无交互记录，群聊或私聊互动后将自动统计")
                    }
                  />
                )}
              </div>
            </RuiCard>
          </div>

          {/* Breakdown Donuts + Top Leaderboards */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Models Breakdown & Ranking */}
            <RuiCard
              title={
                <div className="flex items-center gap-2">
                  <span>{uiText("模型消耗占比与排行")}</span>
                  {topModels.length > 0 && <RuiBadge variant="brand">Top {topModels.length}</RuiBadge>}
                </div>
              }
              extra={
                <span className="text-xs font-mono text-slate-600">
                  {uiText("累计")} {(data?.all_time_llm?.total_requests ?? 0).toLocaleString()} {uiText("次请求")}
                </span>
              }
            >
              {modelPieData.length > 0 ? (
                <div className="space-y-5">
                  <RuiPieChart
                    data={modelPieData}
                    height={160}
                    donut
                    centerLabel={uiText("累计 Token")}
                    centerValue={formatCompact(allTimeTokens)}
                    ariaLabel={uiText("模型 Token 消耗占比")}
                    className="daily-stats-pie"
                  />

                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-500 bot-nowrap">
                      <span>{uiText("模型明细排行")}</span>
                      {topModels.length > 3 && (
                        <button
                          type="button"
                          onClick={() => setShowAllModels((v) => !v)}
                          className="text-brand-600 hover:text-brand-700 font-medium cursor-pointer shrink-0"
                        >
                          {showAllModels ? uiText("收起") : `${uiText("全部")} (${topModels.length})`}
                        </button>
                      )}
                    </div>
                    <div className="space-y-2">
                      {(showAllModels ? topModels : topModels.slice(0, 3)).map((item, idx) => (
                        <div
                          key={item.model}
                          className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/60 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 bot-nowrap">
                            <div className="flex items-center gap-1.5 min-w-0 flex-1 bot-nowrap">
                              <span
                                className="w-4 h-4 rounded text-[10px] font-bold text-white flex items-center justify-center shrink-0 font-mono"
                                style={{ backgroundColor: item.color }}
                              >
                                {idx + 1}
                              </span>
                              <span
                                className="text-xs font-semibold text-slate-800 truncate font-mono"
                                data-rui-tooltip={item.model}
                              >
                                {item.shortName}
                              </span>
                            </div>
                            <RuiBadge variant={badgeVariantByHitRatio(item.hitRatio)} className="shrink-0">
                              {formatPercent(item.hitRatio, 0)}
                            </RuiBadge>
                          </div>
                          <div className="flex items-center gap-2 bot-nowrap">
                            <div className="flex-1 min-w-0">
                              <RuiProgress
                                percent={item.sharePercent}
                                status="default"
                                showText={false}
                              />
                            </div>
                            <span className="text-[11px] font-mono text-slate-600 shrink-0 tabular-nums">
                              {item.requests.toLocaleString()}{uiText("次")} · <strong className="text-slate-900">{formatCompact(item.total_tokens)}</strong> ({item.sharePercent.toFixed(0)}%)
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <RuiEmpty icon="pie-chart" description={uiText("暂无模型消耗数据，模型调用产生后将展示占比与排行")} />
              )}
            </RuiCard>

            {/* Scopes Breakdown & Ranking */}
            <RuiCard
              title={
                <div className="flex items-center gap-2">
                  <span>{uiText("高频会话 / 群聊分布")}</span>
                  <RuiBadge variant="success">{data?.by_scope?.length ?? 0} {uiText("个会话")}</RuiBadge>
                </div>
              }
              extra={
                <span className="text-xs font-mono text-slate-600">
                  {uiText("向量命中")} {formatPercent(embHitRatio)}
                </span>
              }
            >
              {scopePieData.length > 0 ? (
                <div className="space-y-5">
                  <RuiPieChart
                    data={scopePieData}
                    height={160}
                    donut
                    centerLabel={uiText("活跃会话")}
                    centerValue={String(data?.by_scope?.length ?? 0)}
                    ariaLabel={uiText("会话 Token 分布")}
                    className="daily-stats-pie"
                  />

                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-500 bot-nowrap">
                      <span>{uiText("高频会话排行")}</span>
                      {topScopes.length > 3 && (
                        <button
                          type="button"
                          onClick={() => setShowAllScopes((v) => !v)}
                          className="text-brand-600 hover:text-brand-700 font-medium cursor-pointer shrink-0"
                        >
                          {showAllScopes ? uiText("收起") : `${uiText("全部")} (${topScopes.length})`}
                        </button>
                      )}
                    </div>
                    <div className="space-y-2">
                      {(showAllScopes ? topScopes : topScopes.slice(0, 3)).map((item, idx) => (
                        <div
                          key={item.scope}
                          className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/60 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 bot-nowrap">
                            <div className="flex items-center gap-1.5 min-w-0 flex-1 bot-nowrap">
                              <span
                                className="w-4 h-4 rounded text-[10px] font-bold text-white flex items-center justify-center shrink-0 font-mono"
                                style={{ backgroundColor: item.color }}
                              >
                                {idx + 1}
                              </span>
                              <span
                                className="text-xs font-semibold text-slate-800 truncate"
                                data-rui-tooltip={item.scope}
                              >
                                {item.label}
                              </span>
                              <RuiTag variant={item.kind.variant} className="shrink-0">{item.kind.label}</RuiTag>
                            </div>
                            <RuiBadge variant={badgeVariantByHitRatio(item.hitRatio)} className="shrink-0">
                              {formatPercent(item.hitRatio, 0)}
                            </RuiBadge>
                          </div>
                          <div className="flex items-center gap-2 bot-nowrap">
                            <div className="flex-1 min-w-0">
                              <RuiProgress
                                percent={item.sharePercent}
                                status="success"
                                showText={false}
                              />
                            </div>
                            <span className="text-[11px] font-mono text-slate-600 shrink-0 tabular-nums">
                              {item.requests.toLocaleString()}{uiText("次")} · <strong className="text-slate-900">{formatCompact(item.total_tokens)}</strong> ({item.sharePercent.toFixed(0)}%)
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <RuiEmpty icon="users" description={uiText("暂无会话分布数据，不同群聊/私聊产生对话后将展示分布与排行")} />
              )}
            </RuiCard>
          </div>

          {/* Latency, Failover Switches & Tool Leaderboard */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <RuiCard
              title={
                <div className="flex items-center gap-2">
                  <span>{uiText("每日响应延迟与供应商切换")}</span>
                  <RuiBadge variant="neutral">{uiText("性能监控")}</RuiBadge>
                </div>
              }
              extra={
                <RuiTabs
                  items={LATENCY_CHART_TABS}
                  value={latencyMode}
                  onChange={(val) => {
                    if (val === 'latency' || val === 'switches' || val === 'cost') {
                      setLatencyMode(val);
                    }
                  }}
                />
              }
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {latencyMode === 'latency'
                      ? uiText("记录每日 LLM 调用平均响应耗时 (ms)，及时发现供应商慢响应")
                      : latencyMode === 'switches'
                        ? uiText("监控每日因故障/超时触发跨供应商自动切换的次数")
                        : `${uiText("按配置模型单价自动估算每日费用（周期共")} ${formatCost(period?.estimated_cost ?? 0, currency)}）`}
                  </span>
                  <span className="font-mono text-slate-700 shrink-0">
                    {uiText("今日均耗")} {(today?.avg_latency_ms ?? 0) > 0 ? `${today?.avg_latency_ms} ms` : '—'} {uiText("· 切换")}{' '}
                    {period?.provider_switches ?? 0} {english ? "" : "次"}
                  </span>
                </div>
                {labels.length > 0 && hasAnyPositiveValue(latencySeries) ? (
                  <RuiLineChart
                    labels={labels}
                    series={latencySeries}
                    height={250}
                    smooth
                    area
                    ariaLabel={uiText("每日响应延迟与切换趋势")}
                  />
                ) : (
                  <RuiEmpty
                    icon="clock"
                    description={uiText("当前周期暂无延迟或切换记录，新的大模型调用产生后将自动绘制曲线")}
                  />
                )}
              </div>
            </RuiCard>

            <RuiCard
              title={
                <div className="flex items-center gap-2">
                  <span>{uiText("原生工具与 MCP 耗时榜")}</span>
                  <RuiBadge variant="brand">{toolRows.length} {uiText("个工具")}</RuiBadge>
                </div>
              }
              extra={
                <span className="text-xs font-mono text-slate-600 bot-mobile-hide">
                  {uiText("按调用次数与平均耗时排序")}
                </span>
              }
            >
              <div className="bot-d-only">
                <RuiTable
                  columns={toolColumns}
                  data={toolRows}
                  striped
                  emptyText={uiText("暂无工具调用耗时记录，AI 触发工具或 MCP 后将自动统计")}
                />
              </div>
              <div className="bot-m-only bot-m-cards">
                {toolRows.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">
                    {uiText("暂无工具调用耗时记录，AI 触发工具或 MCP 后将自动统计")}
                  </p>
                ) : (
                  (data?.by_tool ?? []).map((t) => (
                    <div key={t.tool_name} className="bot-m-card">
                      <div className="bot-m-card__row1">
                        <span className="bot-m-card__title font-mono">{t.tool_name}</span>
                        <span className="bot-m-card__val">{t.avg_latency_ms} ms</span>
                      </div>
                      <div className="bot-m-card__row2">
                        <span>{t.calls.toLocaleString()} {english ? "calls" : "次调用"}</span>
                        <span className={t.success_rate < 0.99 ? 'text-amber-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                          {uiText("成功")} {(t.success_rate * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </RuiCard>
          </div>

          {/* Daily Detail Table */}
          <RuiCard
            title={
              <div className="flex flex-wrap items-center gap-2">
                <span>{uiText("每日运行数据明细")}</span>
                <RuiBadge variant="neutral">
                  {uiText("显示")} {tableRows.length} / {dailyRows.length} {uiText("天")}
                </RuiBadge>
              </div>
            }
            extra={
              <div className="flex flex-wrap items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-brand-600" />
                    {uiText("今日")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-rose-600" />
                    {uiText("含异常")}
                  </span>
                </div>
                <RuiSwitch
                  checked={onlyActiveDays}
                  label={uiText("仅看有数据日期")}
                  onChange={setOnlyActiveDays}
                />
              </div>
            }
          >
            <div className="bot-d-only">
              <RuiTable
                columns={tableColumns}
                data={tableRows}
                striped
                className="daily-stats-table"
                emptyText={
                  onlyActiveDays
                    ? uiText("所选周期内暂无活跃数据，可关闭「仅看有数据日期」查看全部日期")
                    : uiText("暂无每日统计记录")
                }
              />
            </div>
            <div className="bot-m-only bot-m-cards">
              {orderedDailyRows.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  {onlyActiveDays
                    ? uiText("所选周期内暂无活跃数据，可关闭「仅看有数据日期」查看全部日期")
                    : uiText("暂无每日统计记录")}
                </p>
              ) : (
                orderedDailyRows.map((row) => (
                  <button
                    key={row.date}
                    type="button"
                    onClick={() => setDetailDayRow(row)}
                    className={
                      'bot-m-card w-full text-left cursor-pointer' +
                      (row.errors > 0 ? ' is-err' : row.date === todayDate ? ' is-today' : '')
                    }
                  >
                    <div className="bot-m-card__row1">
                      <span className="bot-m-card__title font-mono">
                        {row.date}
                        {row.date === todayDate ? (
                          <span className="bot-m-pill is-brand">{uiText("今日")}</span>
                        ) : null}
                        {row.errors > 0 ? (
                          <span className="bot-m-pill is-err">⚠ {row.errors}</span>
                        ) : null}
                      </span>
                      <span className="bot-m-card__val">{formatCompact(row.total_tokens)} tok</span>
                    </div>
                    <div className="bot-m-card__row2">
                      <span>
                        {uiText("消息")} {(row.group_messages + row.private_messages).toLocaleString()} · {uiText("回复")} {row.ai_replies.toLocaleString()}
                      </span>
                      <span>
                        {row.requests.toLocaleString()} {english ? "req" : "次"}
                        {(row.estimated_cost ?? 0) > 0 ? ` · ${formatCost(row.estimated_cost ?? 0, currency)}` : ''}
                        {' ›'}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </RuiCard>
        </>
      )}

      {/* Pricing Config Modal */}
      <RuiModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
        title={
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
              <RuiIcon name="coins" size={15} />
            </div>
            <span>{uiText("模型费用单价配置（每 1M Tokens）")}</span>
          </div>
        }
        footer={
          <div className="bot-modal-foot w-full flex items-center justify-end gap-2.5">
            <RuiButton variant="secondary" size="sm" onClick={() => setPricingOpen(false)}>
              {uiText("取消")}
            </RuiButton>
            <RuiButton variant="primary" size="sm" loading={pricingSaving} onClick={() => void handleSavePricing()}>
              {uiText("保存并重算")}
            </RuiButton>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
            <span className="text-xs font-medium text-slate-700 shrink-0">{uiText("结算货币")}</span>
            <div className="w-36 sm:w-44 min-w-0">
              <RuiSelect
                options={CURRENCY_OPTIONS}
                value={pricingCurrency}
                fullWidth
                onChange={(v) => setPricingCurrency(v === 'CNY' ? 'CNY' : 'USD')}
              />
            </div>
          </div>

          <div className="space-y-3">
            {Object.entries(pricingRulesDraft).map(([ruleKey, rule]) => (
              <div
                key={ruleKey}
                className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-2"
              >
                <div className="text-xs font-semibold text-slate-800 font-mono">{ruleKey}</div>
                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1 min-w-0">
                    <span className="text-xs text-slate-500 block truncate">{uiText("输入 /1M")}</span>
                    <RuiInput
                      type="number"
                      value={String(rule.input_per_1m)}
                      onChange={(val) =>
                        setPricingRulesDraft((prev) => ({
                          ...prev,
                          [ruleKey]: { ...rule, input_per_1m: Number(val) || 0 },
                        }))
                      }
                    />
                  </label>
                  <label className="space-y-1 min-w-0">
                    <span className="text-xs text-slate-500 block truncate">{uiText("缓存 /1M")}</span>
                    <RuiInput
                      type="number"
                      value={String(rule.cached_per_1m)}
                      onChange={(val) =>
                        setPricingRulesDraft((prev) => ({
                          ...prev,
                          [ruleKey]: { ...rule, cached_per_1m: Number(val) || 0 },
                        }))
                      }
                    />
                  </label>
                  <label className="space-y-1 min-w-0">
                    <span className="text-xs text-slate-500 block truncate">{uiText("输出 /1M")}</span>
                    <RuiInput
                      type="number"
                      value={String(rule.output_per_1m)}
                      onChange={(val) =>
                        setPricingRulesDraft((prev) => ({
                          ...prev,
                          [ruleKey]: { ...rule, output_per_1m: Number(val) || 0 },
                        }))
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      </RuiModal>

      {/* Mobile Daily Row Detail Modal */}
      <RuiModal
        open={detailDayRow !== null}
        onClose={() => setDetailDayRow(null)}
        title={
          detailDayRow ? (
            <div className="flex items-center gap-2 font-mono">
              <span>{detailDayRow.date}</span>
              {detailDayRow.date === todayDate && <RuiBadge variant="brand">{uiText("今日")}</RuiBadge>}
            </div>
          ) : (
            uiText("当日详情")
          )
        }
        footer={
          <div className="w-full flex justify-end">
            <RuiButton variant="secondary" size="sm" onClick={() => setDetailDayRow(null)}>
              {uiText("关闭")}
            </RuiButton>
          </div>
        }
      >
        {detailDayRow && (
          <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-[11px] font-sans text-slate-500">{uiText("总 Token")}</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{formatCompact(detailDayRow.total_tokens)}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-[11px] font-sans text-slate-500">{uiText("估算费用")}</div>
              <div className="text-sm font-bold text-brand-700 mt-0.5">{formatCost(detailDayRow.estimated_cost ?? 0, currency)}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-[11px] font-sans text-slate-500">{uiText("输入 / 缓存 / 输出")}</div>
              <div className="text-xs font-semibold text-slate-800 mt-0.5">
                {formatCompact(detailDayRow.prompt_tokens)} / {formatCompact(detailDayRow.cached_tokens)} / {formatCompact(detailDayRow.completion_tokens)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-[11px] font-sans text-slate-500">{uiText("KV-Cache 命中")}</div>
              <div className="text-sm font-bold text-emerald-700 mt-0.5">{formatPercent(detailDayRow.cache_hit_ratio ?? 0)}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-[11px] font-sans text-slate-500">{uiText("消息 (群 / 私)")}</div>
              <div className="text-xs font-semibold text-slate-800 mt-0.5">
                {detailDayRow.group_messages} / {detailDayRow.private_messages}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-[11px] font-sans text-slate-500">{uiText("AI 回复 / 请求")}</div>
              <div className="text-xs font-semibold text-slate-800 mt-0.5">
                {detailDayRow.ai_replies} / {detailDayRow.requests}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-[11px] font-sans text-slate-500">{uiText("工具 / 表情")}</div>
              <div className="text-xs font-semibold text-slate-800 mt-0.5">
                {detailDayRow.tool_calls} / {detailDayRow.stickers_sent}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-[11px] font-sans text-slate-500">{uiText("延迟 / 异常")}</div>
              <div className="text-xs font-semibold text-slate-800 mt-0.5">
                {detailDayRow.avg_latency_ms ? `${detailDayRow.avg_latency_ms}ms` : '-'} ·{' '}
                <span className={detailDayRow.errors > 0 ? 'text-rose-600' : 'text-emerald-600'}>
                  {detailDayRow.errors}
                </span>
              </div>
            </div>
          </div>
        )}
      </RuiModal>
    </div>
  );
}
