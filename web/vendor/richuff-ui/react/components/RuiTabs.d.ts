import React from 'react';
import type { TabItemInput } from '../../types/index.js';
export interface RuiTabsProps {
    items: readonly TabItemInput[];
    value: string;
    className?: string;
    onChange?: (value: string) => void;
}
export declare function RuiTabs({ items, value, className, onChange, }: RuiTabsProps): React.ReactElement;
//# sourceMappingURL=RuiTabs.d.ts.map