import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiCheckbox({ checked = false, indeterminate = false, label, ariaLabel, disabled = false, className = '', onChange, }) {
    return (_jsxs("label", { className: cn('rui-checkbox', disabled ? 'is-disabled' : '', className), children: [_jsx("button", { type: "button", role: "checkbox", "aria-label": ariaLabel, "aria-checked": indeterminate ? 'mixed' : checked, disabled: disabled, className: cn('rui-checkbox__box', checked ? 'is-checked' : '', !checked && indeterminate ? 'is-indeterminate' : ''), onClick: () => {
                    if (!disabled)
                        onChange?.(!checked);
                }, children: checked ? (_jsx(RuiIcon, { name: "check", size: 12, strokeWidth: 2.5 })) : indeterminate ? (_jsx(RuiIcon, { name: "minus", size: 12, strokeWidth: 2.5 })) : null }), label ? _jsx("span", { children: label }) : null] }));
}
//# sourceMappingURL=RuiCheckbox.js.map