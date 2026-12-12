import React from 'react';
import type { BreadcrumbItemData } from '../../types/index.js';
export interface RuiBreadcrumbProps {
    items: readonly BreadcrumbItemData[];
    separator?: string;
    className?: string;
    onSelect?: (item: BreadcrumbItemData, index: number) => void;
}
export declare function RuiBreadcrumb({ items, separator, className, onSelect, }: RuiBreadcrumbProps): React.ReactElement;
//# sourceMappingURL=RuiBreadcrumb.d.ts.map