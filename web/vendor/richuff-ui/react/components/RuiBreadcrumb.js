import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiBreadcrumb({ items, separator = '/', className = '', onSelect, }) {
    return (_jsx("nav", { "aria-label": "Breadcrumb", className: cn('rui-breadcrumb', className), children: items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (_jsxs(React.Fragment, { children: [isLast ? (_jsxs("span", { className: "rui-breadcrumb__item is-current", children: [item.icon ? _jsx(RuiIcon, { name: item.icon, size: 13 }) : null, _jsx("span", { children: item.label })] })) : (_jsxs("a", { href: item.href ?? '#', className: "rui-breadcrumb__item", onClick: (e) => {
                            if (!item.href)
                                e.preventDefault();
                            onSelect?.(item, idx);
                        }, children: [item.icon ? _jsx(RuiIcon, { name: item.icon, size: 13 }) : null, _jsx("span", { children: item.label })] })), !isLast ? _jsx("span", { className: "rui-breadcrumb__sep", children: separator }) : null] }, idx));
        }) }));
}
//# sourceMappingURL=RuiBreadcrumb.js.map