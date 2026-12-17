import { Teleport, computed, defineComponent, h, nextTick, onBeforeUnmount, ref, watch, } from 'vue';
import { cn, computePopperPosition, normalizeSelectOptions } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiSelect = defineComponent({
    name: 'RuiSelect',
    props: {
        options: { type: Array, default: () => [] },
        modelValue: { type: [String, Number], default: '' },
        placeholder: { type: String, default: '请选择...' },
        searchPlaceholder: { type: String, default: '快速过滤...' },
        searchable: { type: [Boolean, String], default: 'auto' },
        fullWidth: { type: Boolean, default: false },
        disabled: { type: Boolean, default: false },
        tooltip: { type: String, default: '' },
    },
    emits: {
        'update:modelValue': (_value) => true,
        change: (_value, _item) => true,
    },
    setup(props, { emit, attrs }) {
        const open = ref(false);
        const query = ref('');
        const coords = ref({ top: 0, left: 0, width: 210, dropUp: false });
        const rootRef = ref(null);
        const popperRef = ref(null);
        const searchRef = ref(null);
        const items = computed(() => normalizeSelectOptions(props.options));
        const currentValue = computed(() => String(props.modelValue));
        const selected = computed(() => items.value.find((i) => i.value === currentValue.value) ?? null);
        const filtered = computed(() => {
            const q = query.value.trim().toLowerCase();
            if (!q)
                return items.value;
            return items.value.filter((i) => i.label.toLowerCase().includes(q) ||
                i.value.toLowerCase().includes(q) ||
                Boolean(i.group && i.group.toLowerCase().includes(q)));
        });
        const showSearch = computed(() => props.searchable === true || (props.searchable === 'auto' && items.value.length > 6));
        const updatePosition = () => {
            if (!rootRef.value)
                return;
            coords.value = computePopperPosition(rootRef.value, { fullWidth: props.fullWidth });
        };
        const close = () => {
            open.value = false;
            query.value = '';
        };
        const onPointerDown = (e) => {
            const target = e.target;
            if (!(target instanceof Node))
                return;
            if ((rootRef.value && rootRef.value.contains(target)) ||
                (popperRef.value && popperRef.value.contains(target))) {
                return;
            }
            close();
        };
        const onKeyDown = (e) => {
            if (e.key === 'Escape')
                close();
        };
        const onViewport = (e) => {
            if (popperRef.value && e.target instanceof Node && popperRef.value.contains(e.target))
                return;
            if (open.value)
                updatePosition();
        };
        watch(open, async (isOpen) => {
            if (isOpen) {
                updatePosition();
                document.addEventListener('mousedown', onPointerDown);
                document.addEventListener('keydown', onKeyDown);
                window.addEventListener('scroll', onViewport, true);
                window.addEventListener('resize', onViewport);
                await nextTick();
                searchRef.value?.focus();
            }
            else {
                document.removeEventListener('mousedown', onPointerDown);
                document.removeEventListener('keydown', onKeyDown);
                window.removeEventListener('scroll', onViewport, true);
                window.removeEventListener('resize', onViewport);
            }
        });
        onBeforeUnmount(() => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('scroll', onViewport, true);
            window.removeEventListener('resize', onViewport);
        });
        return () => {
            const entries = [];
            let lastGroup = null;
            for (const item of filtered.value) {
                if (item.group && item.group !== lastGroup) {
                    entries.push({ kind: 'group', label: item.group, key: `grp_${item.group}` });
                    lastGroup = item.group;
                }
                entries.push({ kind: 'option', item, key: `opt_${item.group ?? ''}_${item.value}` });
            }
            const extraClass = typeof attrs.class === 'string' ? attrs.class : '';
            return h('div', { ref: rootRef, class: cn('rui-select', props.fullWidth ? 'rui-select--full' : '', extraClass) }, [
                h('button', {
                    type: 'button',
                    disabled: props.disabled,
                    'data-tooltip': props.tooltip || selected.value?.label || undefined,
                    'aria-haspopup': 'listbox',
                    'aria-expanded': String(open.value),
                    class: cn('rui-select__trigger', open.value ? 'is-open' : ''),
                    onClick: (e) => {
                        e.stopPropagation();
                        if (!props.disabled)
                            open.value = !open.value;
                    },
                }, [
                    h('span', { class: cn('rui-select__value', selected.value ? '' : 'is-placeholder') }, selected.value ? selected.value.label : props.placeholder),
                    h(RuiIcon, { name: 'chevron-down', size: 14, class: 'rui-select__chevron' }),
                ]),
                open.value
                    ? h(Teleport, { to: 'body' }, [
                        h('div', {
                            ref: popperRef,
                            role: 'listbox',
                            class: 'rui-select-popper',
                            style: {
                                left: `${coords.value.left}px`,
                                top: `${coords.value.top}px`,
                                width: `${coords.value.width}px`,
                                transform: coords.value.dropUp ? 'translateY(-100%)' : 'none',
                                transformOrigin: coords.value.dropUp ? 'bottom center' : 'top center',
                            },
                        }, [
                            showSearch.value
                                ? h('div', { class: 'rui-select-popper__search' }, [
                                    h('input', {
                                        ref: searchRef,
                                        type: 'text',
                                        value: query.value,
                                        placeholder: props.searchPlaceholder,
                                        class: 'rui-input',
                                        style: { padding: '6px 10px', fontSize: '12px' },
                                        onInput: (e) => {
                                            query.value = e.target.value;
                                        },
                                        onClick: (e) => e.stopPropagation(),
                                    }),
                                ])
                                : null,
                            h('div', { class: 'rui-select-popper__list' }, [
                                ...entries.map((entry) => {
                                    if (entry.kind === 'group') {
                                        return h('div', { key: entry.key, class: 'rui-select-popper__group' }, entry.label);
                                    }
                                    const { item } = entry;
                                    const isSelected = item.value === currentValue.value;
                                    return h('div', {
                                        key: entry.key,
                                        role: 'option',
                                        'aria-selected': String(isSelected),
                                        class: cn('rui-select-popper__item', isSelected ? 'is-selected' : '', item.disabled ? 'is-disabled' : ''),
                                        onClick: (e) => {
                                            e.stopPropagation();
                                            if (item.disabled)
                                                return;
                                            close();
                                            emit('update:modelValue', item.value);
                                            emit('change', item.value, item);
                                        },
                                    }, [
                                        h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, item.label),
                                        isSelected
                                            ? h(RuiIcon, { name: 'check', size: 13, style: { color: 'var(--rui-brand-primary)' } })
                                            : null,
                                    ]);
                                }),
                                filtered.value.length === 0
                                    ? h('div', { class: 'rui-select-popper__empty' }, '未找到匹配项')
                                    : null,
                            ]),
                        ]),
                    ])
                    : null,
            ]);
        };
    },
});
//# sourceMappingURL=RuiSelect.js.map