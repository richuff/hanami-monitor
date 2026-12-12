import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
const RESULT_ICONS = {
    success: 'circle-check',
    info: 'info',
    warning: 'triangle-alert',
    error: 'circle-x',
};
export function RuiResult({ status = 'success', title, subtitle = '', extra, className = '', }) {
    return (_jsxs("div", { className: cn('rui-result', `rui-result--${status}`, className), children: [_jsx("div", { className: "rui-result__badge", children: _jsx(RuiIcon, { name: RESULT_ICONS[status], size: 24 }) }), _jsx("h3", { className: "rui-result__title", children: title }), subtitle ? _jsx("p", { className: "rui-result__subtitle", children: subtitle }) : null, extra ? _jsx("div", { className: "rui-result__extra", children: extra }) : null] }));
}
//# sourceMappingURL=RuiResult.js.map