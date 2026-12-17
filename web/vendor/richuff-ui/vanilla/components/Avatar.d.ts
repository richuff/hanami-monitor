import type { AvatarShape, AvatarSize } from '../../types/index.js';
export interface CreateAvatarOptions {
    src?: string;
    alt?: string;
    text?: string;
    icon?: string;
    size?: AvatarSize;
    shape?: AvatarShape;
    className?: string;
}
export interface AvatarInstance {
    el: HTMLSpanElement;
    destroy: () => void;
}
export declare function createAvatar({ src, alt, text, icon, size, shape, className, }?: CreateAvatarOptions): AvatarInstance;
//# sourceMappingURL=Avatar.d.ts.map