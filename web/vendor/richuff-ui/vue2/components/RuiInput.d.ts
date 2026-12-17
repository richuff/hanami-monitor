import type { Vue2ComponentOptions } from '../types.js';
export interface RuiInputProps extends Record<string, unknown> {
    value: string | number;
    placeholder: string;
    disabled: boolean;
    textarea: boolean;
    rows: number;
    type: string;
    showPassword: boolean;
}
type RuiInputState = {
    passwordVisible: boolean;
};
export declare const RuiInput: Vue2ComponentOptions<RuiInputProps, RuiInputState>;
export {};
//# sourceMappingURL=RuiInput.d.ts.map