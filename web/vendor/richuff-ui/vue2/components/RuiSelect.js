import { cn, computePopperPosition, normalizeSelectOptions } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiSelect = {
    name: 'RuiSelect',
    props: {
        options: { type: Array, default: () => [] },
        value: { type: [String, Number], default: '' },
        placeholder: { type: String, default: '请选择...' },
        searchPlaceholder: { type: String, default: '快速过滤...' },
        searchable: { type: [Boolean, String], default: 'auto' },
        fullWidth: { type: Boolean, default: false },
        disabled: { type: Boolean, default: false },
        tooltip: { type: String, default: '' },
    },
    data() {
        return {
            open: false,
            query: '',
            coords: { top: 0, left: 0, width: 210, dropUp: false },
            cleanupListeners: null,
        };
    },
    watch: {
        open(isOpen) {
            if (isOpen) {
                if (this.$el) {
                    this.coords = computePopperPosition(this.$el, { fullWidth: this.fullWidth });
                }
                const onPointerDown = (e) => {
                    if (e.target instanceof Node && this.$el && this.$el.contains(e.target))
                        return;
                    this.open = false;
                    this.query = '';
                };
                const onKeyDown = (e) => {
                    if (e.key === 'Escape') {
                        this.open = false;
                        this.query = '';
                    }
                };
                const onViewport = () => {
                    if (this.$el && this.open) {
                        this.coords = computePopperPosition(this.$el, { fullWidth: this.fullWidth });
                    }
                };
                document.addEventListener('mousedown', onPointerDown);
                document.addEventListener('keydown', onKeyDown);
                window.addEventListener('scroll', onViewport, true);
                window.addEventListener('resize', onViewport);
                this.cleanupListeners = () => {
                    document.removeEventListener('mousedown', onPointerDown);
                    document.removeEventListener('keydown', onKeyDown);
                    window.removeEventListener('scroll', onViewport, true);
                    window.removeEventListener('resize', onViewport);
                };
            }
            else if (this.cleanupListeners) {
                this.cleanupListeners();
                this.cleanupListeners = null;
            }
        },
    },
    beforeDestroy() {
        if (this.cleanupListeners) {
            this.cleanupListeners();
            this.cleanupListeners = null;
        }
    },
    render(h) {
        const items = normalizeSelectOptions(this.options);
        const currentValue = String(this.value);
        const selected = items.find((i) => i.value === currentValue) ?? null;
        const q = this.query.trim().toLowerCase();
        const filtered = q
            ? items.filter((i) => i.label.toLowerCase().includes(q) ||
                i.value.toLowerCase().includes(q) ||
                Boolean(i.group && i.group.toLowerCase().includes(q)))
            : items;
        const showSearch = this.searchable === true || (this.searchable === 'auto' && items.length > 6);
        const entries = [];
        let lastGroup = null;
        for (const item of filtered) {
            if (item.group && item.group !== lastGroup) {
                entries.push({ kind: 'group', label: item.group, key: `grp_${item.group}` });
                lastGroup = item.group;
            }
            entries.push({ kind: 'option', item, key: `opt_${item.group ?? ''}_${item.value}` });
        }
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { class: cn('rui-select', this.fullWidth ? 'rui-select--full' : '', extraClass) }, [
            h('button', {
                class: cn('rui-select__trigger', this.open ? 'is-open' : ''),
                attrs: {
                    type: 'button',
                    disabled: this.disabled,
                    'data-tooltip': this.tooltip || selected?.label || undefined,
                    'aria-haspopup': 'listbox',
                    'aria-expanded': String(this.open),
                },
                on: {
                    click: (e) => {
                        e.stopPropagation();
                        if (!this.disabled) {
                            if (!this.open && this.$el) {
                                this.coords = computePopperPosition(this.$el, { fullWidth: this.fullWidth });
                            }
                            this.open = !this.open;
                        }
                    },
                },
            }, [
                h('span', { class: cn('rui-select__value', selected ? '' : 'is-placeholder') }, [selected ? selected.label : this.placeholder]),
                h(RuiIcon, {
                    class: 'rui-select__chevron',
                    props: { name: 'chevron-down', size: 14 },
                }),
            ]),
            this.open
                ? h('div', {
                    class: 'rui-select-popper',
                    attrs: { role: 'listbox' },
                    style: {
                        left: `${this.coords.left}px`,
                        top: `${this.coords.top}px`,
                        width: `${this.coords.width}px`,
                        transform: this.coords.dropUp ? 'translateY(-100%)' : 'none',
                        transformOrigin: this.coords.dropUp ? 'bottom center' : 'top center',
                    },
                }, [
                    showSearch
                        ? h('div', { class: 'rui-select-popper__search' }, [
                            h('input', {
                                class: 'rui-input',
                                style: { padding: '6px 10px', fontSize: '12px' },
                                attrs: { type: 'text', placeholder: this.searchPlaceholder },
                                domProps: { value: this.query },
                                on: {
                                    input: (e) => {
                                        this.query = e.target.value;
                                    },
                                    click: (e) => e.stopPropagation(),
                                },
                            }),
                        ])
                        : null,
                    h('div', { class: 'rui-select-popper__list' }, [
                        ...entries.map((entry) => {
                            if (entry.kind === 'group') {
                                return h('div', { key: entry.key, class: 'rui-select-popper__group' }, [
                                    entry.label,
                                ]);
                            }
                            const { item } = entry;
                            const isSelected = item.value === currentValue;
                            return h('div', {
                                key: entry.key,
                                class: cn('rui-select-popper__item', isSelected ? 'is-selected' : '', item.disabled ? 'is-disabled' : ''),
                                attrs: { role: 'option', 'aria-selected': String(isSelected) },
                                on: {
                                    click: (e) => {
                                        e.stopPropagation();
                                        if (item.disabled)
                                            return;
                                        this.open = false;
                                        this.query = '';
                                        this.$emit('input', item.value);
                                        this.$emit('change', item.value, item);
                                    },
                                },
                            }, [
                                h('span', {
                                    style: {
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    },
                                }, [item.label]),
                                isSelected
                                    ? h(RuiIcon, {
                                        style: { color: 'var(--rui-brand-primary)' },
                                        props: { name: 'check', size: 13 },
                                    })
                                    : null,
                            ]);
                        }),
                        filtered.length === 0
                            ? h('div', { class: 'rui-select-popper__empty' }, ['未找到匹配项'])
                            : null,
                    ]),
                ])
                : null,
        ]);
    },
};
//# sourceMappingURL=RuiSelect.js.map