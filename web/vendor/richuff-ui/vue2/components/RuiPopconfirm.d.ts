import type { PopperPosition } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiPopconfirmProps extends Record<string, unknown> {
    title: string;
    confirmText: string;
    cancelText: string;
}
interface RuiPopconfirmData extends Record<string, unknown> {
    open: boolean;
    pos: PopperPosition;
    cleanup: (() => void) | null;
}
export declare const RuiPopconfirm: Vue2ComponentOptions<RuiPopconfirmProps, RuiPopconfirmData>;
export {};
//# sourceMappingURL=RuiPopconfirm.d.ts.map