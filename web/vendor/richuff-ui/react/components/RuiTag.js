import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiTag({ variant = 'neutral', closable = false, className = '', children, onClose, ...rest }) {
    return (_jsxs("span", { className: cn('rui-tag', `rui-tag--${variant}`, className), ...rest, children: [_jsx("span", { children: children }), closable ? (_jsx("button", { type: "button", className: "rui-tag__close", "aria-label": "\u5173\u95ED\u6807\u7B7E", onClick: (e) => {
                    e.stopPropagation();
                    onClose?.();
                }, children: _jsx(RuiIcon, { name: "x", size: 12 }) })) : null] }));
}
//# sourceMappingURL=RuiTag.js.map