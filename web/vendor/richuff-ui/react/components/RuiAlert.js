import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiButton } from './RuiButton.js';
import { RuiIcon } from './RuiIcon.js';
const ALERT_ICONS = {
    info: 'info',
    success: 'circle-check',
    warning: 'triangle-alert',
    error: 'circle-alert',
};
export function RuiAlert({ title, description = '', type = 'info', closable = false, className = '', onClose, }) {
    return (_jsxs("div", { role: "alert", className: cn('rui-alert', `rui-alert--${type}`, className), children: [_jsx(RuiIcon, { name: ALERT_ICONS[type], size: 16, style: { marginTop: 2 } }), _jsxs("div", { className: "rui-alert__body", children: [_jsx("div", { className: "rui-alert__title", children: title }), description ? _jsx("div", { className: "rui-alert__desc", children: description }) : null] }), closable ? (_jsx(RuiButton, { variant: "ghost", size: "sm", icon: "x", style: { padding: 3 }, "aria-label": "\u5173\u95ED\u63D0\u793A", onClick: () => onClose?.() })) : null] }));
}
//# sourceMappingURL=RuiAlert.js.map