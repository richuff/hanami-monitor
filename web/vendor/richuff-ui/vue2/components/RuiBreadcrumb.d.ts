import type { BreadcrumbItemData } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiBreadcrumbProps extends Record<string, unknown> {
    items: readonly BreadcrumbItemData[];
    separator: string;
}
export declare const RuiBreadcrumb: Vue2ComponentOptions<RuiBreadcrumbProps>;
//# sourceMappingURL=RuiBreadcrumb.d.ts.map