import type { LinkVariant } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiLinkProps extends Record<string, unknown> {
    href: string;
    target: string;
    variant: LinkVariant;
    underline: boolean;
    disabled: boolean;
    icon: string;
}
export declare const RuiLink: Vue2ComponentOptions<RuiLinkProps>;
//# sourceMappingURL=RuiLink.d.ts.map