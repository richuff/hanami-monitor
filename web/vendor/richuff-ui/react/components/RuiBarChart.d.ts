import React from 'react';
import type { ChartSeriesData } from '../../types/index.js';
export interface RuiBarChartProps {
    labels: readonly string[];
    series: readonly ChartSeriesData[];
    height?: number;
    showGrid?: boolean;
    showLegend?: boolean;
    yTicks?: number;
    ariaLabel?: string;
    className?: string;
}
export declare function RuiBarChart({ labels, series, height, showLegend, showGrid, yTicks, ariaLabel, className, }: RuiBarChartProps): React.ReactElement;
//# sourceMappingURL=RuiBarChart.d.ts.map