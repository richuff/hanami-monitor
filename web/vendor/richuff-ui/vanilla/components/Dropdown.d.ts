import type { DropdownItemData } from '../../types/index.js';
export interface CreateDropdownOptions {
    trigger: HTMLElement;
    items: readonly DropdownItemData[];
    className?: string;
    onSelect?: (key: string, item: DropdownItemData) => void;
}
export interface DropdownInstance {
    el: HTMLDivElement;
    close: () => void;
    destroy: () => void;
}
export declare function createDropdown({ trigger, items, className, onSelect, }: CreateDropdownOptions): DropdownInstance;
//# sourceMappingURL=Dropdown.d.ts.map