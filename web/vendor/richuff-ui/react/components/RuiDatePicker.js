import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiDatePicker({ value, min, max, disabled = false, className = '', onChange, }) {
    return (_jsxs("div", { className: cn('rui-date-picker', className), children: [_jsx(RuiIcon, { name: "clock", size: 14, className: "rui-date-picker__icon" }), _jsx("input", { type: "date", className: "rui-date-picker__input", value: value, min: min, max: max, disabled: disabled, onChange: (e) => onChange?.(e.target.value) })] }));
}
//# sourceMappingURL=RuiDatePicker.js.map