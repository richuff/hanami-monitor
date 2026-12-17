import type { ButtonSize, ButtonVariant } from '../../types/index.js';
export interface CreateButtonOptions {
    label?: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    icon?: string;
    loading?: boolean;
    disabled?: boolean;
    tooltip?: string;
    className?: string;
    type?: 'button' | 'submit' | 'reset';
    onClick?: (event: MouseEvent) => void;
}
export interface ButtonInstance {
    el: HTMLButtonElement;
    setLoading: (loading: boolean, nextLabel?: string) => void;
    setLabel: (nextLabel: string) => void;
    destroy: () => void;
}
export declare function createButton({ label, variant, size, icon, loading, disabled, tooltip, className, type, onClick, }?: CreateButtonOptions): ButtonInstance;
//# sourceMappingURL=Button.d.ts.map