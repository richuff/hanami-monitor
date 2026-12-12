import React from 'react';
import type { CollapseItemData } from '../../types/index.js';
export interface RuiCollapseProps {
    items: readonly CollapseItemData[];
    defaultActiveKeys?: readonly string[];
    accordion?: boolean;
    className?: string;
    onChange?: (keys: string[]) => void;
}
export declare function RuiCollapse({ items, defaultActiveKeys, accordion, className, onChange, }: RuiCollapseProps): React.ReactElement;
//# sourceMappingURL=RuiCollapse.d.ts.map