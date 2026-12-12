import React from 'react';
import type { ChartSeriesData } from '../../types/index.js';
export interface RuiLineChartProps {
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
export declare function RuiLineChart({ labels, series, height, smooth, area, showLegend, showGrid, yTicks, ariaLabel, className, }: RuiLineChartProps): React.ReactElement;
//# sourceMappingURL=RuiLineChart.d.ts.map