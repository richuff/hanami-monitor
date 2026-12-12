import React from 'react';
import type { PieChartDataItem } from '../../types/index.js';
export interface RuiPieChartProps {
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
export declare function RuiPieChart({ data, height, donut, innerRadius, showLegend, showPercent, centerLabel, centerValue, ariaLabel, className, }: RuiPieChartProps): React.ReactElement;
//# sourceMappingURL=RuiPieChart.d.ts.map