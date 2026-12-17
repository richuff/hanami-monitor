import type { DividerAlign, DividerOrientation } from '../../types/index.js';
export interface CreateDividerOptions {
    label?: string;
    orientation?: DividerOrientation;
    align?: DividerAlign;
    dashed?: boolean;
    className?: string;
}
export interface DividerInstance {
    el: HTMLElement;
    destroy: () => void;
}
export declare function createDivider({ label, orientation, align, dashed, className, }?: CreateDividerOptions): DividerInstance;
//# sourceMappingURL=Divider.d.ts.map