import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiSkeleton({ width = '100%', height = '16px', rounded = '8px', className = '', style, }) {
    return (_jsx("div", { className: cn('rui-skeleton', className), style: { width, height, borderRadius: rounded, ...style } }));
}
//# sourceMappingURL=RuiSkeleton.js.map