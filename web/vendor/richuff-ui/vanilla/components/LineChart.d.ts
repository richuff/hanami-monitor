import type { ChartSeriesData } from '../../types/index.js';
export interface CreateLineChartOptions {
    labels: readonly string[];
    series: readonly ChartSeriesData[];
    height?: number;
    smooth?: boolean;
    area?: boolean;
    showGrid?: boolean;
    showLegend?: boolean;
    yTicks?: number;
    ariaLabel?: string;
    className?: string;
}
export interface LineChartInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createLineChart({ labels, series, height, smooth, area, showLegend, showGrid, yTicks, ariaLabel, className, }: CreateLineChartOptions): LineChartInstance;
//# sourceMappingURL=LineChart.d.ts.map