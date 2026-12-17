export interface CreateDatePickerOptions {
    value?: string;
    min?: string;
    max?: string;
    disabled?: boolean;
    className?: string;
    onChange?: (value: string) => void;
}
export interface DatePickerInstance {
    el: HTMLDivElement;
    getValue: () => string;
    setValue: (value: string) => void;
    destroy: () => void;
}
export declare function createDatePicker({ value, min, max, disabled, className, onChange, }?: CreateDatePickerOptions): DatePickerInstance;
//# sourceMappingURL=DatePicker.d.ts.map