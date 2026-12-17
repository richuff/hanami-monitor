import type { TrendDirection } from '../../types/index.js';
export interface CreateStatisticOptions {
    label: string;
    value: string | number;
    prefix?: string;
    suffix?: string;
    trend?: string;
    trendDirection?: TrendDirection;
    className?: string;
}
export interface StatisticInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createStatistic({ label, value, prefix, suffix, trend, trendDirection, className, }: CreateStatisticOptions): StatisticInstance;
//# sourceMappingURL=Statistic.d.ts.map