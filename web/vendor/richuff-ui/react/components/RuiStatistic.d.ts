import React from 'react';
import type { TrendDirection } from '../../types/index.js';
export interface RuiStatisticProps {
    label: string;
    value: string | number;
    prefix?: string;
    suffix?: string;
    trend?: string;
    trendDirection?: TrendDirection;
    className?: string;
}
export declare function RuiStatistic({ label, value, prefix, suffix, trend, trendDirection, className, }: RuiStatisticProps): React.ReactElement;
//# sourceMappingURL=RuiStatistic.d.ts.map