import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn, computePopperPosition } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiDropdown({ items, children, className = '', onSelect, }) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState({ top: 0, left: 0, width: 168, dropUp: false });
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    useLayoutEffect(() => {
        const button = triggerRef.current?.querySelector('button[aria-haspopup="menu"]');
        button?.setAttribute('aria-expanded', String(open));
        if (!open)
            return;
        const position = () => {
            if (triggerRef.current)
                setPos(computePopperPosition(triggerRef.current, { minWidth: 168 }));
        };
        position();
        const close = () => setOpen(false);
        const onPointer = (e) => {
            const t = e.target;
            if (!(t instanceof Node))
                return;
            if (triggerRef.current?.contains(t) || menuRef.current?.contains(t))
                return;
            setOpen(false);
        };
        const onKey = (e) => {
            if (e.key === 'Escape') {
                close();
                if (button instanceof HTMLElement)
                    button.focus({ preventScroll: true });
            }
        };
        window.addEventListener('resize', position);
        window.addEventListener('scroll', close);
        document.addEventListener('pointerdown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('resize', position);
            window.removeEventListener('scroll', close);
            document.removeEventListener('pointerdown', onPointer);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);
    return (_jsxs("div", { ref: triggerRef, className: cn('rui-dropdown', className), children: [_jsx("div", { onClick: (e) => {
                    e.stopPropagation();
                    if (!open && triggerRef.current) {
                        setPos(computePopperPosition(triggerRef.current, { minWidth: 168 }));
                    }
                    setOpen((v) => !v);
                }, children: children }), open && typeof document !== 'undefined'
                ? createPortal(_jsx("div", { ref: menuRef, role: "menu", className: cn('rui-dropdown-menu', pos.dropUp ? 'is-drop-up' : ''), style: {
                        left: `${pos.left}px`,
                        top: `${pos.top}px`,
                        transform: pos.dropUp ? 'translateY(-100%)' : 'none',
                    }, children: items.map((item) => (_jsxs(React.Fragment, { children: [item.divided ? _jsx("div", { className: "rui-dropdown-menu__divider" }) : null, _jsxs("button", { type: "button", disabled: Boolean(item.disabled), className: cn('rui-dropdown-menu__item', item.danger ? 'is-danger' : ''), onClick: () => {
                                    if (item.disabled)
                                        return;
                                    setOpen(false);
                                    onSelect?.(item.key, item);
                                }, children: [item.icon ? _jsx(RuiIcon, { name: item.icon, size: 14 }) : null, _jsx("span", { children: item.label })] })] }, item.key))) }), document.body)
                : null] }));
}
//# sourceMappingURL=RuiDropdown.js.map