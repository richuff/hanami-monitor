import type { Vue2ComponentOptions } from '../types.js';
export interface RuiModalProps extends Record<string, unknown> {
    value: boolean;
    title: string;
    closeOnBackdrop: boolean;
}
interface RuiModalData extends Record<string, unknown> {
    cleanupKey: (() => void) | null;
}
export declare const RuiModal: Vue2ComponentOptions<RuiModalProps, RuiModalData>;
export {};
//# sourceMappingURL=RuiModal.d.ts.map