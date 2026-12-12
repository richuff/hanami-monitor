import React from 'react';
export interface RuiSliderProps {
    value: number;
    min?: number;
    max?: number;
    step?: number;
    showValue?: boolean;
    disabled?: boolean;
    className?: string;
    onChange?: (value: number) => void;
}
export declare function RuiSlider({ value, min, max, step, showValue, disabled, className, onChange, }: RuiSliderProps): React.ReactElement;
//# sourceMappingURL=RuiSlider.d.ts.map