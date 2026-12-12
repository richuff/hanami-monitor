import React from 'react';
export interface RuiInputProps {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    disabled?: boolean;
    textarea?: boolean;
    rows?: number;
    type?: string;
    showPassword?: boolean;
    className?: string;
    style?: React.CSSProperties;
    onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}
export declare function RuiInput({ value, defaultValue, placeholder, disabled, textarea, rows, type, showPassword, className, style, onChange, }: RuiInputProps): React.ReactElement;
//# sourceMappingURL=RuiInput.d.ts.map