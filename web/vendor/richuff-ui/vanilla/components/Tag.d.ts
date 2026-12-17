import type { BadgeVariant } from '../../types/index.js';
export interface CreateTagOptions {
    label: string;
    variant?: BadgeVariant;
    closable?: boolean;
    className?: string;
    onClose?: () => void;
}
export interface TagInstance {
    el: HTMLSpanElement;
    destroy: () => void;
}
export declare function createTag({ label, variant, closable, className, onClose, }: CreateTagOptions): TagInstance;
//# sourceMappingURL=Tag.d.ts.map