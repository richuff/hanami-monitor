import type { SpaceAlign, SpaceSize } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiSpaceProps extends Record<string, unknown> {
    direction: 'horizontal' | 'vertical';
    size: SpaceSize;
    wrap: boolean;
    align: SpaceAlign;
}
export declare const RuiSpace: Vue2ComponentOptions<RuiSpaceProps>;
//# sourceMappingURL=RuiSpace.d.ts.map