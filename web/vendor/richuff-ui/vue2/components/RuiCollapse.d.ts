import type { CollapseItemData } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiCollapseProps extends Record<string, unknown> {
    items: readonly CollapseItemData[];
    defaultActiveKeys: readonly string[];
    accordion: boolean;
}
interface RuiCollapseData extends Record<string, unknown> {
    openKeys: string[];
}
export declare const RuiCollapse: Vue2ComponentOptions<RuiCollapseProps, RuiCollapseData>;
export {};
//# sourceMappingURL=RuiCollapse.d.ts.map