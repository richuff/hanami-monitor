import React from 'react';
export interface RuiIconProps extends React.SVGAttributes<SVGSVGElement> {
    name?: string;
    size?: string | number;
    strokeWidth?: string | number;
    spin?: boolean;
    title?: string;
}
export declare function RuiIcon({ name, size, strokeWidth, spin, title, className, style, ...rest }: RuiIconProps): React.ReactElement;
//# sourceMappingURL=RuiIcon.d.ts.map