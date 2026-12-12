import React from 'react';
import type { BadgeVariant, StatusDotType } from '../../types/index.js';
export interface RuiBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    dotStatus?: StatusDotType | '';
}
export declare function RuiBadge({ variant, dotStatus, className, children, ...rest }: RuiBadgeProps): React.ReactElement;
//# sourceMappingURL=RuiBadge.d.ts.map