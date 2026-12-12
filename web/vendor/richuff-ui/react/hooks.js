import { useEffect } from 'react';
import { initTooltip } from '../core/tooltip.js';
import { toast } from '../core/toast.js';
export function useTooltip(options) {
    useEffect(() => {
        const controller = initTooltip(options);
        return () => controller.destroy();
    }, []);
}
export function RuiTooltipProvider({ children, ...options }) {
    useTooltip(options);
    return children ?? null;
}
export function useToast() {
    return toast;
}
//# sourceMappingURL=hooks.js.map