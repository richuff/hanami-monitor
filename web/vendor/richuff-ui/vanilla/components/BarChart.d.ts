import type { ChartSeriesData } from '../../types/index.js';
export interface CreateBarChartOptions {
    labels: readonly string[];
    series: readonly ChartSeriesData[];
    height?: number;
    showGrid?: boolean;
    showLegend?: boolean;
    yTicks?: number;
    ariaLabel?: string;
    className?: string;
}
export interface BarChartInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createBarChart({ labels, series, height, showLegend, showGrid, yTicks, ariaLabel, className, }: CreateBarChartOptions): BarChartInstance;
//# sourceMappingURL=BarChart.d.ts.map