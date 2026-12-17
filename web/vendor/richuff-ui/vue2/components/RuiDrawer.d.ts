import type { DrawerPlacement } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiDrawerProps extends Record<string, unknown> {
    value: boolean;
    title: string;
    placement: DrawerPlacement;
    closeOnBackdrop: boolean;
}
interface RuiDrawerData extends Record<string, unknown> {
    cleanupKey: (() => void) | null;
}
export declare const RuiDrawer: Vue2ComponentOptions<RuiDrawerProps, RuiDrawerData>;
export {};
//# sourceMappingURL=RuiDrawer.d.ts.map