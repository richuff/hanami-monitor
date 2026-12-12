import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiStatusDot({ status = 'live', className = '', ...rest }) {
    return _jsx("span", { className: cn('rui-status-dot', `rui-status-dot--${status}`, className), ...rest });
}
//# sourceMappingURL=RuiStatusDot.js.map