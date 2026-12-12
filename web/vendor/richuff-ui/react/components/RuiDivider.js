import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiDivider({ orientation = 'horizontal', align = 'center', dashed = false, className = '', children, }) {
    if (orientation === 'vertical') {
        return (_jsx("span", { role: "separator", className: cn('rui-divider--vertical', dashed ? 'rui-divider--dashed' : '', className) }));
    }
    return (_jsx("div", { role: "separator", className: cn('rui-divider', dashed ? 'rui-divider--dashed' : '', children ? `rui-divider--${align}` : '', className), children: children ? _jsx("span", { className: "rui-divider__text", children: children }) : null }));
}
//# sourceMappingURL=RuiDivider.js.map