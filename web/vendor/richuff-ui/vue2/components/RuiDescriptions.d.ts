import type { DescriptionItemData } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiDescriptionsProps extends Record<string, unknown> {
    title: string;
    columns: number;
    items: readonly DescriptionItemData[];
}
export declare const RuiDescriptions: Vue2ComponentOptions<RuiDescriptionsProps>;
//# sourceMappingURL=RuiDescriptions.d.ts.map