import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiCollapse({ items, defaultActiveKeys = [], accordion = false, className = '', onChange, }) {
    const [openKeys, setOpenKeys] = useState([...defaultActiveKeys]);
    const toggle = (key) => {
        const exists = openKeys.includes(key);
        let next;
        if (exists)
            next = openKeys.filter((k) => k !== key);
        else
            next = accordion ? [key] : [...openKeys, key];
        setOpenKeys(next);
        onChange?.(next);
    };
    return (_jsx("div", { className: cn('rui-collapse', className), children: items.map((item) => {
            const isOpen = openKeys.includes(item.key);
            return (_jsxs("div", { className: cn('rui-collapse__item', isOpen ? 'is-open' : ''), children: [_jsxs("button", { type: "button", className: "rui-collapse__header", disabled: Boolean(item.disabled), "aria-expanded": isOpen, onClick: () => toggle(item.key), children: [_jsx("span", { children: item.title }), _jsx(RuiIcon, { name: "chevron-down", size: 15, className: "rui-collapse__chevron" })] }), isOpen ? _jsx("div", { className: "rui-collapse__body", children: item.content }) : null] }, item.key));
        }) }));
}
//# sourceMappingURL=RuiCollapse.js.map