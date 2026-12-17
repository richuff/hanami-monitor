import type { StepItemData } from '../../types/index.js';
export interface CreateStepsOptions {
    items: readonly StepItemData[];
    current?: number;
    className?: string;
}
export interface StepsInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createSteps({ items, current, className }: CreateStepsOptions): StepsInstance;
//# sourceMappingURL=Steps.d.ts.map