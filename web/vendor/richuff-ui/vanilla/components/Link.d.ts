import type { LinkVariant } from '../../types/index.js';
export interface CreateLinkOptions {
    label: string;
    href?: string;
    target?: string;
    variant?: LinkVariant;
    underline?: boolean;
    disabled?: boolean;
    icon?: string;
    className?: string;
    onClick?: (e: MouseEvent) => void;
}
export interface LinkInstance {
    el: HTMLAnchorElement;
    destroy: () => void;
}
export declare function createLink({ label, href, target, variant, underline, disabled, icon, className, onClick, }: CreateLinkOptions): LinkInstance;
//# sourceMappingURL=Link.d.ts.map