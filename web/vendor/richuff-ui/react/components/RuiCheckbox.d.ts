import React from 'react';
export interface RuiCheckboxProps {
    checked?: boolean;
    indeterminate?: boolean;
    label?: React.ReactNode;
    disabled?: boolean;
    className?: string;
    onChange?: (checked: boolean) => void;
}
export declare function RuiCheckbox({ checked, indeterminate, label, disabled, className, onChange, }: RuiCheckboxProps): React.ReactElement;
//# sourceMappingURL=RuiCheckbox.d.ts.map