import React from 'react';
import type { CartesianChartGeometry, PieChartGeometry } from '../../core/chart.js';
export declare function useChartWidth(ref: React.RefObject<HTMLDivElement | null>): number;
export interface ChartLegendEntry {
    label: string;
    color: string;
    percent?: string;
    value?: string;
}
export interface ChartLegendProps {
    entries: readonly ChartLegendEntry[];
    variant: 'line' | 'bar' | 'pie';
}
export declare function ChartLegend({ entries, variant }: ChartLegendProps): React.ReactElement;
export declare function ChartEmpty(): React.ReactElement;
export interface CartesianChartSvgProps {
    geometry: CartesianChartGeometry;
    labels: readonly string[];
    kind: 'line' | 'bar';
    showGrid?: boolean;
    ariaLabel: string;
    gradientId: string;
}
export declare function CartesianChartSvg({ geometry, labels, kind, showGrid, ariaLabel, gradientId, }: CartesianChartSvgProps): React.ReactElement;
export interface PieChartSvgProps {
    geometry: PieChartGeometry;
    ariaLabel: string;
    centerLabel?: string;
    centerValue?: string;
}
export declare function PieChartSvg({ geometry, ariaLabel, centerLabel, centerValue, }: PieChartSvgProps): React.ReactElement;
//# sourceMappingURL=chartKit.d.ts.map