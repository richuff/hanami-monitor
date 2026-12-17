import type { PopperPosition, SelectOptionInput } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiSelectProps extends Record<string, unknown> {
    options: readonly SelectOptionInput[];
    value: string | number;
    placeholder: string;
    searchPlaceholder: string;
    searchable: boolean | 'auto';
    fullWidth: boolean;
    disabled: boolean;
    tooltip: string;
}
interface RuiSelectData extends Record<string, unknown> {
    open: boolean;
    query: string;
    coords: PopperPosition;
    cleanupListeners: (() => void) | null;
}
export declare const RuiSelect: Vue2ComponentOptions<RuiSelectProps, RuiSelectData>;
export {};
//# sourceMappingURL=RuiSelect.d.ts.map