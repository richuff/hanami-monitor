import type { BreadcrumbItemData } from '../../types/index.js';
export interface CreateBreadcrumbOptions {
    items: readonly BreadcrumbItemData[];
    separator?: string;
    className?: string;
    onSelect?: (item: BreadcrumbItemData, index: number) => void;
}
export interface BreadcrumbInstance {
    el: HTMLElement;
    destroy: () => void;
}
export declare function createBreadcrumb({ items, separator, className, onSelect, }: CreateBreadcrumbOptions): BreadcrumbInstance;
//# sourceMappingURL=Breadcrumb.d.ts.map