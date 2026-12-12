import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiCard({ title, extra, variant = 'default', interactive = false, className = '', children, ...rest }) {
    const variantClass = variant === 'soft' ? 'rui-card--soft' : variant === 'recessed' ? 'rui-card--recessed' : '';
    return (_jsxs("div", { className: cn('rui-card', variantClass, interactive ? 'rui-card--interactive' : '', className), ...rest, children: [title || extra ? (_jsxs("div", { className: "rui-card__header", children: [title ? _jsx("h3", { className: "rui-card__title", children: title }) : _jsx("span", {}), extra ?? null] })) : null, _jsx("div", { className: "rui-card__body", children: children })] }));
}
//# sourceMappingURL=RuiCard.js.map