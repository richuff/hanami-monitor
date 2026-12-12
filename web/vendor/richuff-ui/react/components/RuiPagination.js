import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiPagination({ current, total, pageSize = 10, className = '', onChange, }) {
    const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
    const page = Math.max(1, Math.min(totalPages, current));
    return (_jsxs("div", { className: cn('rui-pagination', className), children: [_jsx("button", { type: "button", className: "rui-pagination__btn", "aria-label": "\u4E0A\u4E00\u9875", disabled: page <= 1, onClick: () => onChange?.(page - 1), children: _jsx(RuiIcon, { name: "chevron-left", size: 14 }) }), Array.from({ length: totalPages }, (_, idx) => {
                const p = idx + 1;
                return (_jsx("button", { type: "button", className: cn('rui-pagination__btn', p === page ? 'is-active' : ''), onClick: () => {
                        if (p !== page)
                            onChange?.(p);
                    }, children: p }, p));
            }), _jsx("button", { type: "button", className: "rui-pagination__btn", "aria-label": "\u4E0B\u4E00\u9875", disabled: page >= totalPages, onClick: () => onChange?.(page + 1), children: _jsx(RuiIcon, { name: "chevron-right", size: 14 }) }), _jsxs("span", { className: "rui-pagination__info", children: ["\u5171 ", total, " \u6761"] })] }));
}
//# sourceMappingURL=RuiPagination.js.map