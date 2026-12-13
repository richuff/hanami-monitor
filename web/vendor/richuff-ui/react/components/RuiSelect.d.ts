import React from 'react';
import type { SelectOptionInput, SelectOptionItem } from '../../types/index.js';
export interface RuiSelectProps {
    options?: readonly SelectOptionInput[];
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    searchPlaceholder?: string;
    searchable?: boolean | 'auto';
    fullWidth?: boolean;
    disabled?: boolean;
    className?: string;
    style?: React.CSSProperties;
    tooltip?: string;
    ariaLabel?: string;
    children?: React.ReactNode;
    onChange?: (value: string, item: SelectOptionItem) => void;
}
export declare function RuiSelect({ options, value, defaultValue, onChange, placeholder, searchPlaceholder, searchable, fullWidth, disabled, className, style, tooltip, ariaLabel, children, }: RuiSelectProps): React.ReactElement;
//# sourceMappingURL=RuiSelect.d.ts.map