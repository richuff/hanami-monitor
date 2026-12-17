export interface CreateInputNumberOptions {
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    className?: string;
    onChange?: (value: number) => void;
}
export interface InputNumberInstance {
    el: HTMLDivElement;
    getValue: () => number;
    setValue: (value: number) => void;
    destroy: () => void;
}
export declare function createInputNumber({ value, min, max, step, disabled, className, onChange, }?: CreateInputNumberOptions): InputNumberInstance;
//# sourceMappingURL=InputNumber.d.ts.map