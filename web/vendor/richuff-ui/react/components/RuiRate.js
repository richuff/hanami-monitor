import { jsx as _jsx } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiRate({ value, count = 5, allowClear = true, disabled = false, className = '', onChange, }) {
    const [hoverIdx, setHoverIdx] = useState(0);
    const activeCount = hoverIdx || value;
    return (_jsx("div", { role: "radiogroup", className: cn('rui-rate', className), onMouseLeave: () => setHoverIdx(0), children: Array.from({ length: count }, (_, idx) => {
            const starVal = idx + 1;
            return (_jsx("button", { type: "button", disabled: disabled, "aria-label": `${starVal} 星`, className: cn('rui-rate__star', starVal <= activeCount ? 'is-active' : ''), onMouseEnter: () => {
                    if (!disabled)
                        setHoverIdx(starVal);
                }, onClick: () => {
                    if (disabled)
                        return;
                    onChange?.(allowClear && value === starVal ? 0 : starVal);
                }, children: _jsx(RuiIcon, { name: "star", size: 18 }) }, starVal));
        }) }));
}
//# sourceMappingURL=RuiRate.js.map