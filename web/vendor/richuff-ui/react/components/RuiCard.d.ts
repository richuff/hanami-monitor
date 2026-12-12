import React from 'react';
import type { CardVariant } from '../../types/index.js';
export interface RuiCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    title?: React.ReactNode;
    extra?: React.ReactNode;
    variant?: CardVariant;
    interactive?: boolean;
}
export declare function RuiCard({ title, extra, variant, interactive, className, children, ...rest }: RuiCardProps): React.ReactElement;
//# sourceMappingURL=RuiCard.d.ts.map