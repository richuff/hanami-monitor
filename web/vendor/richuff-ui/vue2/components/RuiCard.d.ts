import type { CardVariant } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiCardProps extends Record<string, unknown> {
    title: string;
    variant: CardVariant;
    interactive: boolean;
}
export declare const RuiCard: Vue2ComponentOptions<RuiCardProps>;
//# sourceMappingURL=RuiCard.d.ts.map