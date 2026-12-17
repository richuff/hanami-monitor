import type { ChartSeriesData } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiBarChartProps extends Record<string, unknown> {
    labels: readonly string[];
    series: readonly ChartSeriesData[];
    height: number;
    showGrid: boolean;
    showLegend: boolean;
    yTicks: number;
    ariaLabel: string;
}
export interface RuiBarChartData extends Record<string, unknown> {
    gradientId: string;
    unbind: (() => void) | null;
}
export declare const RuiBarChart: Vue2ComponentOptions<RuiBarChartProps, RuiBarChartData>;
//# sourceMappingURL=RuiBarChart.d.ts.map