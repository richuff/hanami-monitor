import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiButton({ variant = 'primary', size = 'md', icon = '', loading = false, disabled = false, tooltip, className = '', type = 'button', children, ...rest }) {
    return (_jsxs("button", { type: type, disabled: Boolean(disabled || loading), "data-tooltip": tooltip || undefined, className: cn('rui-btn', `rui-btn--${variant}`, `rui-btn--${size}`, className), ...rest, children: [loading ? (_jsx(RuiIcon, { name: "loader-circle", size: 14, spin: true })) : icon ? (_jsx(RuiIcon, { name: icon, size: 14 })) : null, children] }));
}
//# sourceMappingURL=RuiButton.js.map