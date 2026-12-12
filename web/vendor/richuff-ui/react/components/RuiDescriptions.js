import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiDescriptions({ title = '', columns = 2, items, className = '', }) {
    return (_jsxs("div", { className: cn('rui-descriptions', className), children: [title ? _jsx("div", { className: "rui-descriptions__title", children: title }) : null, _jsx("div", { className: "rui-descriptions__grid", style: { ['--rui-desc-cols']: String(Math.max(1, columns)) }, children: items.map((item, idx) => (_jsxs("div", { className: "rui-descriptions__cell", style: item.span && item.span > 1 ? { gridColumn: `span ${item.span}` } : undefined, children: [_jsx("span", { className: "rui-descriptions__label", children: item.label }), _jsx("span", { className: "rui-descriptions__value", children: item.value })] }, idx))) })] }));
}
//# sourceMappingURL=RuiDescriptions.js.map