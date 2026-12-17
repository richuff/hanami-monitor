import type { RadioOptionItem } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiRadioGroupProps extends Record<string, unknown> {
    options: readonly RadioOptionItem[];
    value: string;
    direction: 'horizontal' | 'vertical';
    disabled: boolean;
}
export declare const RuiRadioGroup: Vue2ComponentOptions<RuiRadioGroupProps>;
//# sourceMappingURL=RuiRadioGroup.d.ts.map