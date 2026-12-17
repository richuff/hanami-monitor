import type { StepItemData } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiStepsProps extends Record<string, unknown> {
    items: readonly StepItemData[];
    current: number;
}
export declare const RuiSteps: Vue2ComponentOptions<RuiStepsProps>;
//# sourceMappingURL=RuiSteps.d.ts.map