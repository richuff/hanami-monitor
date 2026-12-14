import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn, computePopperPosition, normalizeSelectOptions } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
function extractOptionsFromChildren(children, group = null) {
    const list = [];
    React.Children.forEach(children, (child) => {
        if (!child || typeof child === 'boolean')
            return;
        if (Array.isArray(child)) {
            list.push(...extractOptionsFromChildren(child, group));
            return;
        }
        if (!React.isValidElement(child))
            return;
        if (child.type === React.Fragment) {
            list.push(...extractOptionsFromChildren(child.props.children, group));
        }
        else if (child.type === 'optgroup') {
            list.push(...extractOptionsFromChildren(child.props.children, child.props.label ?? ''));
        }
        else if (child.type === 'option') {
            const label = typeof child.props.children === 'string'
                ? child.props.children.trim()
                : String(child.props.value ?? '');
            const rawVal = child.props.value !== undefined ? child.props.value : label;
            list.push({
                value: String(rawVal),
                label,
                disabled: Boolean(child.props.disabled),
                group,
            });
        }
    });
    return list;
}
export function RuiSelect({ options, value, defaultValue, onChange, placeholder = globalThis.document?.documentElement.lang === 'en' ? 'Select…' : '请选择...', searchPlaceholder = globalThis.document?.documentElement.lang === 'en' ? 'Filter…' : '快速过滤...', searchable = 'auto', fullWidth = false, disabled = false, className = '', style, tooltip, ariaLabel, children, }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [coords, setCoords] = useState({
        top: 0,
        left: 0,
        width: 210,
        dropUp: false,
    });
    const rootRef = useRef(null);
    const popperRef = useRef(null);
    const searchRef = useRef(null);
    const items = useMemo(() => (Array.isArray(options) ? normalizeSelectOptions(options) : extractOptionsFromChildren(children)), [options, children]);
    const currentValue = value ?? defaultValue ?? '';
    const selected = useMemo(() => items.find((i) => i.value === currentValue) ?? null, [items, currentValue]);
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q)
            return items;
        return items.filter((i) => i.label.toLowerCase().includes(q) ||
            i.value.toLowerCase().includes(q) ||
            Boolean(i.group && i.group.toLowerCase().includes(q)));
    }, [items, query]);
    const updatePosition = useCallback(() => {
        if (!rootRef.current)
            return;
        setCoords(computePopperPosition(rootRef.current, { fullWidth }));
    }, [fullWidth]);
    useEffect(() => {
        if (!open)
            return;
        updatePosition();
        const onPointerDown = (e) => {
            const target = e.target;
            if (!(target instanceof Node))
                return;
            if ((rootRef.current && rootRef.current.contains(target)) ||
                (popperRef.current && popperRef.current.contains(target))) {
                return;
            }
            setOpen(false);
            setQuery('');
        };
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                setOpen(false);
                setQuery('');
                rootRef.current?.querySelector('button')?.focus();
            }
        };
        const onViewport = (e) => {
            if (popperRef.current && e.target instanceof Node && popperRef.current.contains(e.target)) {
                return;
            }
            updatePosition();
        };
        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        window.addEventListener('scroll', onViewport, true);
        window.addEventListener('resize', onViewport);
        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('scroll', onViewport, true);
            window.removeEventListener('resize', onViewport);
        };
    }, [open, updatePosition]);
    const showSearch = searchable === true || (searchable === 'auto' && items.length > 6);
    const entries = [];
    let lastGroup = null;
    for (const item of filtered) {
        if (item.group && item.group !== lastGroup) {
            entries.push({ kind: 'group', label: item.group, key: `grp_${item.group}` });
            lastGroup = item.group;
        }
        entries.push({ kind: 'option', item, key: `opt_${item.group ?? ''}_${item.value}` });
    }
    const portalHost = typeof document !== 'undefined'
        ? (rootRef.current?.closest('dialog[open]') ?? document.body)
        : null;
    const popper = open && portalHost
        ? createPortal(_jsxs("div", { ref: popperRef, role: "listbox", className: "rui-select-popper", style: {
                left: `${coords.left}px`,
                top: `${coords.top}px`,
                width: `${coords.width}px`,
                maxHeight: coords.dropUp ? `${coords.top - 8}px` : `calc(100dvh - ${coords.top + 8}px)`,
                transform: coords.dropUp ? 'translateY(-100%)' : 'none',
                transformOrigin: coords.dropUp ? 'bottom center' : 'top center',
            }, children: [showSearch ? (_jsx("div", { className: "rui-select-popper__search", children: _jsx("input", { ref: searchRef, type: "text", value: query, placeholder: searchPlaceholder, className: "rui-input", style: { padding: '6px 10px', fontSize: '12px' }, onChange: (e) => setQuery(e.target.value), onClick: (e) => e.stopPropagation() }) })) : null, _jsxs("div", { className: "rui-select-popper__list", children: [entries.map((entry) => {
                            if (entry.kind === 'group') {
                                return (_jsx("div", { className: "rui-select-popper__group", children: entry.label }, entry.key));
                            }
                            const { item } = entry;
                            const isSelected = item.value === currentValue;
                            return (_jsxs("div", { role: "option", "aria-selected": isSelected, className: cn('rui-select-popper__item', isSelected ? 'is-selected' : '', item.disabled ? 'is-disabled' : ''), onClick: (e) => {
                                    e.stopPropagation();
                                    if (item.disabled)
                                        return;
                                    setOpen(false);
                                    setQuery('');
                                    onChange?.(item.value, item);
                                }, children: [_jsx("span", { style: {
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                        }, children: item.label }), isSelected ? (_jsx(RuiIcon, { name: "check", size: 13, style: { color: 'var(--rui-brand-primary)' } })) : null] }, entry.key));
                        }), filtered.length === 0 ? (_jsx("div", { className: "rui-select-popper__empty", children: document.documentElement.lang === "en" ? "No matches" : "\u672A\u627E\u5230\u5339\u914D\u9879" })) : null] })] }), portalHost)
        : null;
    return (_jsxs("div", { ref: rootRef, className: cn('rui-select', fullWidth ? 'rui-select--full' : '', className), style: style, children: [_jsxs("button", { type: "button", disabled: disabled, "aria-label": ariaLabel, "data-tooltip": tooltip || selected?.label || undefined, "aria-haspopup": "listbox", "aria-expanded": open, className: cn('rui-select__trigger', open ? 'is-open' : ''), onClick: (e) => {
                    e.stopPropagation();
                    if (disabled)
                        return;
                    if (!open)
                        updatePosition();
                    setOpen((prev) => {
                        const next = !prev;
                        if (next) {
                            setQuery('');
                            setTimeout(() => searchRef.current?.focus(), 10);
                        }
                        return next;
                    });
                }, children: [_jsx("span", { className: cn('rui-select__value', selected ? '' : 'is-placeholder'), children: selected ? selected.label : placeholder }), _jsx(RuiIcon, { name: "chevron-down", size: 14, className: "rui-select__chevron" })] }), popper] }));
}
//# sourceMappingURL=RuiSelect.js.map