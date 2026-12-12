import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiStatusDot } from './RuiStatusDot.js';
export function RuiBadge({ variant = 'neutral', dotStatus = '', className = '', children, ...rest }) {
    return (_jsxs("span", { className: cn('rui-badge', `rui-badge--${variant}`, className), ...rest, children: [dotStatus ? _jsx(RuiStatusDot, { status: dotStatus }) : null, children] }));
}
//# sourceMappingURL=RuiBadge.js.map