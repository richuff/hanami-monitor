import React from 'react';
export interface RuiInputNumberProps {
    value: number;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    className?: string;
    onChange?: (value: number) => void;
}
export declare function RuiInputNumber({ value, min, max, step, disabled, className, onChange, }: RuiInputNumberProps): React.ReactElement;
//# sourceMappingURL=RuiInputNumber.d.ts.map