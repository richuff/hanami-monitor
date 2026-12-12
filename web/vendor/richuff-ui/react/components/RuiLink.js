import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiLink({ variant = 'primary', underline = true, disabled = false, icon = '', href = '#', className = '', children, onClick, ...rest }) {
    return (_jsxs("a", { href: disabled ? undefined : href, "aria-disabled": disabled || undefined, className: cn('rui-link', `rui-link--${variant}`, underline ? 'is-underline' : '', disabled ? 'is-disabled' : '', className), onClick: (e) => {
            if (disabled) {
                e.preventDefault();
                return;
            }
            onClick?.(e);
        }, ...rest, children: [icon ? _jsx(RuiIcon, { name: icon, size: 14 }) : null, children] }));
}
//# sourceMappingURL=RuiLink.js.map