import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../core/dom.js';
import { RuiButton } from './RuiButton.js';
export function RuiDrawer({ open, title = '', placement = 'right', footer = null, closeOnBackdrop = true, children, onClose, }) {
    useEffect(() => {
        if (!open)
            return;
        const onKey = (e) => {
            if (e.key === 'Escape')
                onClose?.();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, onClose]);
    if (!open || typeof document === 'undefined')
        return null;
    return createPortal(_jsx("div", { className: cn('rui-drawer-backdrop', `rui-drawer-backdrop--${placement}`), onMouseDown: (e) => {
            if (closeOnBackdrop && e.target === e.currentTarget)
                onClose?.();
        }, children: _jsxs("div", { className: "rui-drawer", role: "dialog", "aria-modal": "true", children: [_jsxs("div", { className: "rui-drawer__header", children: [_jsx("h3", { className: "rui-drawer__title", children: title }), _jsx(RuiButton, { variant: "ghost", size: "sm", icon: "x", style: { padding: 5 }, "aria-label": "\u5173\u95ED\u62BD\u5C49", onClick: () => onClose?.() })] }), _jsx("div", { className: "rui-drawer__body", children: children }), footer ? _jsx("div", { className: "rui-drawer__footer", children: footer }) : null] }) }), document.body);
}
//# sourceMappingURL=RuiDrawer.js.map