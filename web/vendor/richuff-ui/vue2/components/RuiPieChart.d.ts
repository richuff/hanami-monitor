import type { PieChartDataItem } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiPieChartProps extends Record<string, unknown> {
    data: readonly PieChartDataItem[];
    height: number;
    donut: boolean;
    innerRadius: number;
    showLegend: boolean;
    showPercent: boolean;
    centerLabel: string;
    centerValue: string;
    ariaLabel: string;
}
export interface RuiPieChartData extends Record<string, unknown> {
    unbind: (() => void) | null;
}
export declare const RuiPieChart: Vue2ComponentOptions<RuiPieChartProps, RuiPieChartData>;
//# sourceMappingURL=RuiPieChart.d.ts.map