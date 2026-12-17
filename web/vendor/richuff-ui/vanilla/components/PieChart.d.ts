import type { PieChartDataItem } from '../../types/index.js';
export interface CreatePieChartOptions {
    data: readonly PieChartDataItem[];
    height?: number;
    donut?: boolean;
    innerRadius?: number;
    showLegend?: boolean;
    showPercent?: boolean;
    centerLabel?: string;
    centerValue?: string;
    ariaLabel?: string;
    className?: string;
}
export interface PieChartInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createPieChart({ data, height, donut, innerRadius, showLegend, showPercent, centerLabel, centerValue, ariaLabel, className, }: CreatePieChartOptions): PieChartInstance;
//# sourceMappingURL=PieChart.d.ts.map