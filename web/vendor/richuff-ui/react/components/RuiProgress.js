import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiProgress({ percent, status = 'default', showText = true, className = '', }) {
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    return (_jsxs("div", { className: cn('rui-progress', status !== 'default' ? `rui-progress--${status}` : '', className), children: [_jsx("div", { className: "rui-progress__track", children: _jsx("div", { className: "rui-progress__bar", style: { width: `${clamped}%` } }) }), showText ? _jsxs("span", { className: "rui-progress__label", children: [clamped, "%"] }) : null] }));
}
//# sourceMappingURL=RuiProgress.js.map