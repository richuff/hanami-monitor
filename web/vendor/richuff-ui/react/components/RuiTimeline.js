import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiStatusDot } from './RuiStatusDot.js';
export function RuiTimeline({ items, className = '' }) {
    return (_jsx("div", { className: cn('rui-timeline', className), children: items.map((item, idx) => (_jsxs("div", { className: "rui-timeline__item", children: [_jsxs("div", { className: "rui-timeline__rail", children: [_jsx(RuiStatusDot, { status: item.status ?? 'live' }), _jsx("span", { className: "rui-timeline__line" })] }), _jsxs("div", { className: "rui-timeline__content", children: [_jsx("div", { className: "rui-timeline__title", children: item.title }), item.description ? (_jsx("div", { className: "rui-timeline__desc", children: item.description })) : null, _jsx("div", { className: "rui-timeline__time", children: item.timestamp })] })] }, idx))) }));
}
//# sourceMappingURL=RuiTimeline.js.map