import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiSlider({ value, min = 0, max = 100, step = 1, showValue = true, disabled = false, className = '', onChange, }) {
    const clamped = Math.min(max, Math.max(min, value));
    const pct = max === min ? 0 : ((clamped - min) / (max - min)) * 100;
    return (_jsxs("div", { className: cn('rui-slider', className), children: [_jsx("input", { type: "range", className: "rui-slider__input", min: min, max: max, step: step, value: clamped, disabled: disabled, style: {
                    background: `linear-gradient(to right, var(--rui-brand-primary) ${pct}%, #e2e8f0 ${pct}%)`,
                }, onChange: (e) => onChange?.(Number(e.target.value)) }), showValue ? _jsx("span", { className: "rui-slider__value", children: clamped }) : null] }));
}
//# sourceMappingURL=RuiSlider.js.map