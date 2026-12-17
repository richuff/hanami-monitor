export interface CreateSwitchOptions {
    checked?: boolean;
    label?: string;
    disabled?: boolean;
    className?: string;
    onChange?: (checked: boolean) => void;
}
export interface SwitchInstance {
    el: HTMLLabelElement;
    isChecked: () => boolean;
    setChecked: (checked: boolean) => void;
    destroy: () => void;
}
export declare function createSwitch({ checked, label, disabled, className, onChange, }?: CreateSwitchOptions): SwitchInstance;
//# sourceMappingURL=Switch.d.ts.map