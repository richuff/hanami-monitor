import type { SpaceAlign, SpaceSize } from '../../types/index.js';
export interface CreateSpaceOptions {
    direction?: 'horizontal' | 'vertical';
    size?: SpaceSize;
    wrap?: boolean;
    align?: SpaceAlign;
    children?: readonly Node[];
    className?: string;
}
export interface SpaceInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createSpace({ direction, size, wrap, align, children, className, }?: CreateSpaceOptions): SpaceInstance;
//# sourceMappingURL=Space.d.ts.map