import type { CartesianChartGeometry, PieChartGeometry } from '../../core/chart.js';
export interface ChartLegendEntry {
    label: string;
    color: string;
    percent?: string;
    value?: string;
}
export declare function createChartRoot(className: string, variant: 'line' | 'bar' | 'pie'): HTMLDivElement;
export declare function createChartSvg(width: number, height: number, ariaLabel: string): SVGSVGElement;
export declare function svgNode<K extends keyof SVGElementTagNameMap>(tag: K, attrs?: Record<string, string | number>): SVGElementTagNameMap[K];
export declare function createChartLegend(entries: readonly ChartLegendEntry[], variant: 'line' | 'bar' | 'pie'): HTMLDivElement;
export declare function createChartEmpty(): HTMLDivElement;
export declare function renderCartesianSvg(geometry: CartesianChartGeometry, labels: readonly string[], kind: 'line' | 'bar', ariaLabel: string, showGrid?: boolean, gradientId?: string): SVGSVGElement;
export interface PieRenderOptions {
    centerLabel?: string;
    centerValue?: string;
}
export declare function renderPieSvg(geometry: PieChartGeometry, ariaLabel: string, { centerLabel, centerValue }?: PieRenderOptions): SVGSVGElement;
//# sourceMappingURL=chartShared.d.ts.map