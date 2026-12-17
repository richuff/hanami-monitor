import type { TabItemInput } from '../../types/index.js';
export interface CreateTabsOptions {
    items?: readonly TabItemInput[];
    value?: string;
    className?: string;
    onChange?: (value: string) => void;
}
export interface TabsInstance {
    el: HTMLDivElement;
    getValue: () => string;
    setValue: (value: string) => void;
    destroy: () => void;
}
export declare function createTabs({ items, value, className, onChange, }?: CreateTabsOptions): TabsInstance;
//# sourceMappingURL=Tabs.d.ts.map