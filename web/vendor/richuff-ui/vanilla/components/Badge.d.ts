import type { BadgeVariant, StatusDotType } from '../../types/index.js';
export interface CreateBadgeOptions {
    label?: string;
    variant?: BadgeVariant;
    dotStatus?: StatusDotType | '';
    className?: string;
}
export interface BadgeInstance {
    el: HTMLSpanElement;
    setLabel: (next: string) => void;
    destroy: () => void;
}
export declare function createBadge({ label, variant, dotStatus, className, }?: CreateBadgeOptions): BadgeInstance;
//# sourceMappingURL=Badge.d.ts.map