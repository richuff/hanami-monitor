import type { SelectOptionInput, SelectOptionItem } from '../../types/index.js';
export interface CreateSelectOptions {
    options?: readonly SelectOptionInput[];
    value?: string;
    placeholder?: string;
    searchPlaceholder?: string;
    searchable?: boolean | 'auto';
    fullWidth?: boolean;
    disabled?: boolean;
    className?: string;
    onChange?: (value: string, item: SelectOptionItem) => void;
}
export interface SelectInstance {
    el: HTMLDivElement;
    getValue: () => string;
    setValue: (nextVal: string) => void;
    setOptions: (nextOptions: readonly SelectOptionInput[]) => void;
    open: () => void;
    close: () => void;
    destroy: () => void;
}
export declare function createSelect({ options, value, placeholder, searchPlaceholder, searchable, fullWidth, disabled, className, onChange, }?: CreateSelectOptions): SelectInstance;
//# sourceMappingURL=Select.d.ts.map