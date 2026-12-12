import React from 'react';
import type { BadgeVariant } from '../../types/index.js';
export interface RuiTagProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    closable?: boolean;
    onClose?: () => void;
}
export declare function RuiTag({ variant, closable, className, children, onClose, ...rest }: RuiTagProps): React.ReactElement;
//# sourceMappingURL=RuiTag.d.ts.map