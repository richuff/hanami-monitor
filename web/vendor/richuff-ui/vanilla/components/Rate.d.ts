export interface CreateRateOptions {
    value?: number;
    count?: number;
    allowClear?: boolean;
    disabled?: boolean;
    className?: string;
    onChange?: (value: number) => void;
}
export interface RateInstance {
    el: HTMLDivElement;
    getValue: () => number;
    setValue: (value: number) => void;
    destroy: () => void;
}
export declare function createRate({ value, count, allowClear, disabled, className, onChange, }?: CreateRateOptions): RateInstance;
//# sourceMappingURL=Rate.d.ts.map