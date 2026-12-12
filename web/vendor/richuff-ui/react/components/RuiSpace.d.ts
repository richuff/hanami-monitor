import React from 'react';
import type { SpaceAlign, SpaceSize } from '../../types/index.js';
export interface RuiSpaceProps extends React.HTMLAttributes<HTMLDivElement> {
    direction?: 'horizontal' | 'vertical';
    size?: SpaceSize;
    wrap?: boolean;
    align?: SpaceAlign;
}
export declare function RuiSpace({ direction, size, wrap, align, className, children, ...rest }: RuiSpaceProps): React.ReactElement;
//# sourceMappingURL=RuiSpace.d.ts.map