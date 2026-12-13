import type { ChartSeriesData, ChartValueFormatter, PieChartDataItem } from '../types/index.js';
export declare const CHART_COLORS: readonly string[];
export declare function resolveChartColor(index: number, explicit?: string): string;
export declare function formatCompactNumber(value: number): string;
export declare function formatPercent(ratio: number): string;
export declare function nextChartId(prefix?: string): string;
export interface ChartScale {
    min: number;
    max: number;
    step: number;
    ticks: number[];
}
export declare function niceScale(minValue: number, maxValue: number, count?: number): ChartScale;
export interface CartesianPoint {
    x: number;
    y: number;
    value: number;
}
export interface CartesianBar {
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    value: number;
}
export interface CartesianSeriesGeometry {
    name: string;
    color: string;
    values: readonly number[];
    points: CartesianPoint[];
    linePath: string;
    areaPath: string;
    bars: CartesianBar[];
}
export interface CartesianTick {
    value: number;
    y: number;
    label: string;
}
export interface CartesianXLabel {
    index: number;
    x: number;
    label: string;
    anchor?: 'start' | 'middle' | 'end';
}
export interface CartesianPlotBox {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
}
export interface CartesianChartGeometry {
    width: number;
    height: number;
    plot: CartesianPlotBox;
    ticks: CartesianTick[];
    xLabels: CartesianXLabel[];
    series: CartesianSeriesGeometry[];
    baselineY: number;
    band: number;
    barWidth: number;
}
export interface CartesianChartOptions {
    width?: number;
    height?: number;
    yTicks?: number;
    smooth?: boolean;
    area?: boolean;
    mode?: 'line' | 'bar';
    formatValue?: ChartValueFormatter;
}
export declare function buildCartesianGeometry(labels: readonly string[], series: readonly ChartSeriesData[], options?: CartesianChartOptions): CartesianChartGeometry;
export interface PieSliceGeometry {
    name: string;
    value: number;
    color: string;
    percent: number;
    path: string;
}
export interface PieChartGeometry {
    width: number;
    height: number;
    cx: number;
    cy: number;
    radius: number;
    innerRadius: number;
    total: number;
    slices: PieSliceGeometry[];
}
export interface PieChartOptions {
    width?: number;
    height?: number;
    donut?: boolean;
    innerRadius?: number;
    padAngle?: number;
}
export declare function buildPieGeometry(data: readonly PieChartDataItem[], options?: PieChartOptions): PieChartGeometry;
//# sourceMappingURL=chart.d.ts.map