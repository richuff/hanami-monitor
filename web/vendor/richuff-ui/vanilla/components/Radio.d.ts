import type { RadioOptionItem } from '../../types/index.js';
export interface CreateRadioGroupOptions {
    options: readonly RadioOptionItem[];
    value?: string;
    direction?: 'horizontal' | 'vertical';
    disabled?: boolean;
    className?: string;
    onChange?: (value: string) => void;
}
export interface RadioGroupInstance {
    el: HTMLDivElement;
    getValue: () => string;
    setValue: (value: string) => void;
    destroy: () => void;
}
export declare function createRadioGroup({ options, value, direction, disabled, className, onChange, }: CreateRadioGroupOptions): RadioGroupInstance;
//# sourceMappingURL=Radio.d.ts.map