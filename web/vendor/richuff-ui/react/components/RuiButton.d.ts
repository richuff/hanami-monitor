import React from 'react';
import type { ButtonSize, ButtonVariant } from '../../types/index.js';
export interface RuiButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    icon?: string;
    loading?: boolean;
    tooltip?: string;
}
export declare function RuiButton({ variant, size, icon, loading, disabled, tooltip, className, type, children, ...rest }: RuiButtonProps): React.ReactElement;
//# sourceMappingURL=RuiButton.d.ts.map