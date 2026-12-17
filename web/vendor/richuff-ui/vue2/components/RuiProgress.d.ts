import type { ProgressStatus } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiProgressProps extends Record<string, unknown> {
    percent: number;
    status: ProgressStatus;
    showText: boolean;
}
export declare const RuiProgress: Vue2ComponentOptions<RuiProgressProps>;
//# sourceMappingURL=RuiProgress.d.ts.map