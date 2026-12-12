import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiSpace({ direction = 'horizontal', size = 'md', wrap = true, align = 'center', className = '', children, ...rest }) {
    return (_jsx("div", { className: cn('rui-space', direction === 'vertical' ? 'rui-space--vertical' : '', wrap ? 'rui-space--wrap' : '', `rui-space--${size}`, `rui-space--align-${align}`, className), ...rest, children: children }));
}
//# sourceMappingURL=RuiSpace.js.map