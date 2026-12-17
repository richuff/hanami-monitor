import type { AvatarShape, AvatarSize } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiAvatarProps extends Record<string, unknown> {
    src: string;
    alt: string;
    text: string;
    icon: string;
    size: AvatarSize;
    shape: AvatarShape;
}
export declare const RuiAvatar: Vue2ComponentOptions<RuiAvatarProps>;
//# sourceMappingURL=RuiAvatar.d.ts.map