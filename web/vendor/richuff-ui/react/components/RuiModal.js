import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { RuiButton } from './RuiButton.js';
export function RuiModal({ open, onClose, title = '', footer = null, closeOnBackdrop = true, children, }) {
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
    return createPortal(_jsx("div", { className: "rui-modal-backdrop", onMouseDown: (e) => {
            if (closeOnBackdrop && e.target === e.currentTarget)
                onClose?.();
        }, children: _jsxs("div", { className: "rui-modal", role: "dialog", "aria-modal": "true", children: [_jsxs("div", { className: "rui-modal__header", children: [_jsx("h3", { className: "rui-modal__title", children: title }), _jsx(RuiButton, { variant: "ghost", size: "sm", icon: "x", style: { padding: '5px' }, "aria-label": "\u5173\u95ED\u5F39\u7A97", onClick: () => onClose?.() })] }), _jsx("div", { className: "rui-modal__body", children: children }), footer ? _jsx("div", { className: "rui-modal__footer", children: footer }) : null] }) }), document.body);
}
//# sourceMappingURL=RuiModal.js.map