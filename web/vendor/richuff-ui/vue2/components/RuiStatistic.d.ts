import type { TrendDirection } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiStatisticProps extends Record<string, unknown> {
    label: string;
    value: string | number;
    prefix: string;
    suffix: string;
    trend: string;
    trendDirection: TrendDirection;
}
export declare const RuiStatistic: Vue2ComponentOptions<RuiStatisticProps>;
//# sourceMappingURL=RuiStatistic.d.ts.map