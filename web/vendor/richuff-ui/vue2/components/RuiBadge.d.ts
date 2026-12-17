import type { BadgeVariant, StatusDotType } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiBadgeProps extends Record<string, unknown> {
    variant: BadgeVariant;
    dotStatus: StatusDotType | '';
}
export declare const RuiBadge: Vue2ComponentOptions<RuiBadgeProps>;
//# sourceMappingURL=RuiBadge.d.ts.map