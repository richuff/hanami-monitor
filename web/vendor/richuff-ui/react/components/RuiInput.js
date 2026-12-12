import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiInput({ value, defaultValue, placeholder = '', disabled = false, textarea = false, rows = 3, type = 'text', showPassword = false, className = '', style, onChange, }) {
    const [passwordVisible, setPasswordVisible] = useState(false);
    if (textarea) {
        return (_jsx("textarea", { className: cn('rui-textarea', className), rows: rows, value: value, defaultValue: defaultValue, placeholder: placeholder, disabled: disabled, style: style, onChange: (e) => onChange?.(e.target.value, e) }));
    }
    const resolvedType = showPassword ? (passwordVisible ? 'text' : 'password') : type;
    if (!showPassword) {
        return (_jsx("input", { type: resolvedType, className: cn('rui-input', className), value: value, defaultValue: defaultValue, placeholder: placeholder, disabled: disabled, style: style, onChange: (e) => onChange?.(e.target.value, e) }));
    }
    return (_jsxs("div", { className: cn('rui-input-wrap', className), style: style, children: [_jsx("input", { type: resolvedType, className: "rui-input rui-input--has-toggle", value: value, defaultValue: defaultValue, placeholder: placeholder, disabled: disabled, onChange: (e) => onChange?.(e.target.value, e) }), _jsx("button", { type: "button", disabled: disabled, className: cn('rui-input__toggle', passwordVisible ? 'is-visible' : ''), "aria-label": passwordVisible ? '隐藏密码' : '显示密码', title: passwordVisible ? '隐藏密码' : '显示密码', onMouseDown: (e) => e.preventDefault(), onClick: () => setPasswordVisible((prev) => !prev), children: _jsx(RuiIcon, { name: "sparkles", size: 14 }) })] }));
}
//# sourceMappingURL=RuiInput.js.map