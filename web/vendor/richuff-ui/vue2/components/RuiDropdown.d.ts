import type { DropdownItemData, PopperPosition } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiDropdownProps extends Record<string, unknown> {
    items: readonly DropdownItemData[];
}
interface RuiDropdownData extends Record<string, unknown> {
    open: boolean;
    pos: PopperPosition;
    cleanup: (() => void) | null;
}
export declare const RuiDropdown: Vue2ComponentOptions<RuiDropdownProps, RuiDropdownData>;
export {};
//# sourceMappingURL=RuiDropdown.d.ts.map