import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiSwitch({ checked = false, label, disabled = false, className = '', onChange, }) {
    return (_jsxs("label", { className: cn('rui-switch', disabled ? 'rui-switch--disabled' : '', className), children: [_jsx("button", { type: "button", role: "switch", "aria-checked": checked, disabled: disabled, className: cn('rui-switch__track', checked ? 'is-checked' : ''), onClick: () => {
                    if (!disabled)
                        onChange?.(!checked);
                }, children: _jsx("span", { className: "rui-switch__thumb" }) }), label ? _jsx("span", { children: label }) : null] }));
}
//# sourceMappingURL=RuiSwitch.js.map