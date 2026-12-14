import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn, computePopperPosition } from '../../core/dom.js';
import { RuiButton } from './RuiButton.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiPopconfirm({ title, confirmText = '确定', cancelText = '取消', children, className = '', onConfirm, onCancel, }) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState({ top: 0, left: 0, width: 248, dropUp: false });
    const triggerRef = useRef(null);
    const panelRef = useRef(null);
    useEffect(() => {
        if (!open)
            return;
        if (triggerRef.current) {
            setPos(computePopperPosition(triggerRef.current, { minWidth: 248, maxPopperHeight: 140 }));
        }
        const onPointer = (e) => {
            const t = e.target;
            if (!(t instanceof Node))
                return;
            if (triggerRef.current?.contains(t) || panelRef.current?.contains(t))
                return;
            setOpen(false);
        };
        document.addEventListener('mousedown', onPointer);
        return () => document.removeEventListener('mousedown', onPointer);
    }, [open]);
    return (_jsxs("div", { ref: triggerRef, className: cn('rui-popconfirm', className), children: [_jsx("div", { onClick: (e) => {
                    e.stopPropagation();
                    if (!open && triggerRef.current) {
                        setPos(computePopperPosition(triggerRef.current, { minWidth: 248, maxPopperHeight: 140 }));
                    }
                    setOpen((v) => !v);
                }, children: children }), open && typeof document !== 'undefined'
                ? createPortal(_jsxs("div", { ref: panelRef, className: cn('rui-popconfirm-panel', pos.dropUp ? 'is-drop-up' : ''), style: {
                        left: `${pos.left}px`,
                        top: `${pos.top}px`,
                        transform: pos.dropUp ? 'translateY(-100%)' : 'none',
                    }, children: [_jsxs("div", { className: "rui-popconfirm-panel__head", children: [_jsx(RuiIcon, { name: "triangle-alert", size: 15, style: { color: '#f59e0b', marginTop: 2 } }), _jsx("span", { children: title })] }), _jsxs("div", { className: "rui-popconfirm-panel__actions", children: [_jsx(RuiButton, { variant: "secondary", size: "sm", onClick: () => {
                                        setOpen(false);
                                        onCancel?.();
                                    }, children: cancelText }), _jsx(RuiButton, { variant: "primary", size: "sm", onClick: () => {
                                        setOpen(false);
                                        onConfirm?.();
                                    }, children: confirmText })] })] }), document.body)
                : null] }));
}
//# sourceMappingURL=RuiPopconfirm.js.map