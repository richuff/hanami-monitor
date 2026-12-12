import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiRadioGroup({ options, value, direction = 'horizontal', disabled = false, className = '', onChange, }) {
    return (_jsx("div", { role: "radiogroup", className: cn('rui-radio-group', direction === 'vertical' ? 'rui-radio-group--vertical' : '', className), children: options.map((opt) => {
            const isDisabled = Boolean(disabled || opt.disabled);
            const active = opt.value === value;
            return (_jsxs("label", { className: cn('rui-radio', isDisabled ? 'is-disabled' : ''), children: [_jsx("button", { type: "button", role: "radio", "aria-checked": active, disabled: isDisabled, className: cn('rui-radio__circle', active ? 'is-checked' : ''), onClick: () => {
                            if (!isDisabled && !active)
                                onChange?.(opt.value);
                        }, children: _jsx("span", { className: "rui-radio__dot" }) }), _jsx("span", { children: opt.label })] }, opt.value));
        }) }));
}
//# sourceMappingURL=RuiRadioGroup.js.map