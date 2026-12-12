import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiInputNumber({ value, min = Number.NEGATIVE_INFINITY, max = Number.POSITIVE_INFINITY, step = 1, disabled = false, className = '', onChange, }) {
    const clamp = (n) => Math.min(max, Math.max(min, Number(n.toFixed(6))));
    return (_jsxs("div", { className: cn('rui-input-number', disabled ? 'is-disabled' : '', className), children: [_jsx("button", { type: "button", className: "rui-input-number__btn", "aria-label": "\u51CF\u5C11", disabled: disabled || value <= min, onClick: () => onChange?.(clamp(value - step)), children: _jsx(RuiIcon, { name: "minus", size: 13 }) }), _jsx("input", { type: "text", inputMode: "decimal", className: "rui-input-number__input", disabled: disabled, value: String(value), onChange: (e) => {
                    const parsed = Number(e.target.value);
                    if (Number.isFinite(parsed))
                        onChange?.(clamp(parsed));
                } }), _jsx("button", { type: "button", className: "rui-input-number__btn", "aria-label": "\u589E\u52A0", disabled: disabled || value >= max, onClick: () => onChange?.(clamp(value + step)), children: _jsx(RuiIcon, { name: "plus", size: 13 }) })] }));
}
//# sourceMappingURL=RuiInputNumber.js.map