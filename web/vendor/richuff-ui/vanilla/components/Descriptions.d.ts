import type { DescriptionItemData } from '../../types/index.js';
export interface CreateDescriptionsOptions {
    title?: string;
    columns?: number;
    items: readonly DescriptionItemData[];
    className?: string;
}
export interface DescriptionsInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createDescriptions({ title, columns, items, className, }: CreateDescriptionsOptions): DescriptionsInstance;
//# sourceMappingURL=Descriptions.d.ts.map