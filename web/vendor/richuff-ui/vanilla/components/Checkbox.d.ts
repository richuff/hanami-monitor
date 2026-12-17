export interface CreateCheckboxOptions {
    checked?: boolean;
    indeterminate?: boolean;
    label?: string;
    disabled?: boolean;
    className?: string;
    onChange?: (checked: boolean) => void;
}
export interface CheckboxInstance {
    el: HTMLLabelElement;
    isChecked: () => boolean;
    setChecked: (checked: boolean) => void;
    destroy: () => void;
}
export declare function createCheckbox({ checked, indeterminate, label, disabled, className, onChange, }?: CreateCheckboxOptions): CheckboxInstance;
//# sourceMappingURL=Checkbox.d.ts.map