import React from 'react';
import type { DropdownItemData } from '../../types/index.js';
export interface RuiDropdownProps {
    items: readonly DropdownItemData[];
    children: React.ReactNode;
    className?: string;
    onSelect?: (key: string, item: DropdownItemData) => void;
}
export declare function RuiDropdown({ items, children, className, onSelect, }: RuiDropdownProps): React.ReactElement;
//# sourceMappingURL=RuiDropdown.d.ts.map