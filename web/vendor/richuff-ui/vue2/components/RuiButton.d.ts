import type { ButtonSize, ButtonVariant } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiButtonProps extends Record<string, unknown> {
    variant: ButtonVariant;
    size: ButtonSize;
    icon: string;
    loading: boolean;
    disabled: boolean;
    tooltip: string;
    type: 'button' | 'submit' | 'reset';
}
export declare const RuiButton: Vue2ComponentOptions<RuiButtonProps>;
//# sourceMappingURL=RuiButton.d.ts.map