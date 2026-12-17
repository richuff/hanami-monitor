import type { ChartSeriesData } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiLineChartProps extends Record<string, unknown> {
    labels: readonly string[];
    series: readonly ChartSeriesData[];
    height: number;
    smooth: boolean;
    area: boolean;
    showGrid: boolean;
    showLegend: boolean;
    yTicks: number;
    ariaLabel: string;
}
export interface RuiLineChartData extends Record<string, unknown> {
    gradientId: string;
    unbind: (() => void) | null;
}
export declare const RuiLineChart: Vue2ComponentOptions<RuiLineChartProps, RuiLineChartData>;
//# sourceMappingURL=RuiLineChart.d.ts.map