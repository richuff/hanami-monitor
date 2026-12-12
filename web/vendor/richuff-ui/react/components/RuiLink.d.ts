import React from 'react';
import type { LinkVariant } from '../../types/index.js';
export interface RuiLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    variant?: LinkVariant;
    underline?: boolean;
    disabled?: boolean;
    icon?: string;
}
export declare function RuiLink({ variant, underline, disabled, icon, href, className, children, onClick, ...rest }: RuiLinkProps): React.ReactElement;
//# sourceMappingURL=RuiLink.d.ts.map