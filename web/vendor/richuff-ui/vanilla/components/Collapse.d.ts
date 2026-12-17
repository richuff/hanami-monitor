import type { CollapseItemData } from '../../types/index.js';
export interface CreateCollapseOptions {
    items: readonly CollapseItemData[];
    activeKeys?: readonly string[];
    accordion?: boolean;
    className?: string;
    onChange?: (keys: string[]) => void;
}
export interface CollapseInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createCollapse({ items, activeKeys, accordion, className, onChange, }: CreateCollapseOptions): CollapseInstance;
//# sourceMappingURL=Collapse.d.ts.map