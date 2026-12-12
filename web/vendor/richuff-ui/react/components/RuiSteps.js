import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiSteps({ items, current = 0, className = '', }) {
    return (_jsx("div", { className: cn('rui-steps', className), children: items.map((item, idx) => {
            const status = item.status ?? (idx < current ? 'finish' : idx === current ? 'process' : 'wait');
            return (_jsxs("div", { className: cn('rui-step', `rui-step--${status}`), children: [_jsx("span", { className: "rui-step__icon", children: status === 'finish' ? (_jsx(RuiIcon, { name: "check", size: 13 })) : status === 'error' ? (_jsx(RuiIcon, { name: "x", size: 13 })) : (idx + 1) }), _jsxs("div", { children: [_jsx("div", { className: "rui-step__title", children: item.title }), item.description ? _jsx("div", { className: "rui-step__desc", children: item.description }) : null] })] }, idx));
        }) }));
}
//# sourceMappingURL=RuiSteps.js.map