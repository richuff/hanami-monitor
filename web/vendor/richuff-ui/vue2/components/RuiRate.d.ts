import type { Vue2ComponentOptions } from '../types.js';
export interface RuiRateProps extends Record<string, unknown> {
    value: number;
    count: number;
    allowClear: boolean;
    disabled: boolean;
}
interface RuiRateData extends Record<string, unknown> {
    hoverIdx: number;
}
export declare const RuiRate: Vue2ComponentOptions<RuiRateProps, RuiRateData>;
export {};
//# sourceMappingURL=RuiRate.d.ts.map