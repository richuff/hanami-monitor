import React from 'react';
import type { ToastApi, TooltipOptions } from '../types/index.js';
export interface RuiTooltipProviderProps extends TooltipOptions {
    children?: React.ReactNode;
}
export declare function useTooltip(options?: TooltipOptions): void;
export declare function RuiTooltipProvider({ children, ...options }: RuiTooltipProviderProps): React.ReactNode;
export declare function useToast(): ToastApi;
//# sourceMappingURL=hooks.d.ts.map