import React from 'react';
import type { RadioOptionItem } from '../../types/index.js';
export interface RuiRadioGroupProps {
    options: readonly RadioOptionItem[];
    value: string;
    direction?: 'horizontal' | 'vertical';
    disabled?: boolean;
    className?: string;
    onChange?: (value: string) => void;
}
export declare function RuiRadioGroup({ options, value, direction, disabled, className, onChange, }: RuiRadioGroupProps): React.ReactElement;
//# sourceMappingURL=RuiRadioGroup.d.ts.map