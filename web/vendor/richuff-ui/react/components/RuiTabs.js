import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiTabs({ items, value, className = '', onChange, }) {
    return (_jsx("div", { className: cn('rui-tabs', className), role: "tablist", children: items.map((item) => {
            const val = typeof item === 'string' ? item : item.value;
            const label = typeof item === 'string' ? item : item.label;
            const icon = typeof item === 'string' ? undefined : item.icon;
            const active = val === value;
            return (_jsxs("button", { type: "button", role: "tab", "aria-selected": active, className: cn('rui-tab', active ? 'is-active' : ''), onClick: () => {
                    if (val !== value)
                        onChange?.(val);
                }, children: [icon ? _jsx(RuiIcon, { name: icon, size: 13 }) : null, _jsx("span", { children: label })] }, val));
        }) }));
}
//# sourceMappingURL=RuiTabs.js.map