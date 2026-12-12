import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiEmpty({ description = '暂无相关数据', icon = 'inbox', action, className = '', }) {
    return (_jsxs("div", { className: cn('rui-empty', className), children: [_jsx(RuiIcon, { name: icon, size: 28, className: "rui-empty__icon" }), _jsx("p", { className: "rui-empty__desc", children: description }), action ?? null] }));
}
//# sourceMappingURL=RuiEmpty.js.map