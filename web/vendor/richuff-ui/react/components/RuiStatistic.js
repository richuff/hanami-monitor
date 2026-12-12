import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
export function RuiStatistic({ label, value, prefix = '', suffix = '', trend = '', trendDirection = 'neutral', className = '', }) {
    return (_jsxs("div", { className: cn('rui-statistic', className), children: [_jsx("div", { className: "rui-statistic__label", children: label }), _jsxs("div", { className: "rui-statistic__row", children: [prefix ? _jsx("span", { className: "rui-statistic__affix", children: prefix }) : null, _jsx("span", { className: "rui-statistic__value", children: value }), suffix ? _jsx("span", { className: "rui-statistic__affix", children: suffix }) : null] }), trend ? (_jsx("div", { className: cn('rui-statistic__trend', `rui-statistic__trend--${trendDirection}`), children: trend })) : null] }));
}
//# sourceMappingURL=RuiStatistic.js.map