import type { PopperPosition, PopperPositionOptions, SelectOptionInput, SelectOptionItem } from '../types/index.js';
export interface CreateSvgOptions {
    className?: string;
    size?: string | number;
    strokeWidth?: string | number;
    title?: string;
    spin?: boolean;
}
export declare function cn(...parts: Array<string | false | null | undefined>): string;
export declare function getZoom(): number;
export declare function computePopperPosition(triggerEl: HTMLElement, { minWidth, fullWidth, maxPopperHeight, gap }?: PopperPositionOptions): PopperPosition;
export declare function normalizeSelectOptions(options?: readonly SelectOptionInput[]): SelectOptionItem[];
export declare function createSvgElement(name: string, { className, size, strokeWidth, title, spin }?: CreateSvgOptions): SVGSVGElement;
//# sourceMappingURL=dom.d.ts.map