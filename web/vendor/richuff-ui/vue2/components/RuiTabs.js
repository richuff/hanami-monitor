import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiTabs = {
    name: 'RuiTabs',
    props: {
        items: { type: Array, default: () => [] },
        value: { type: String, default: '' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { class: cn('rui-tabs', extraClass), attrs: { role: 'tablist' } }, this.items.map((item) => {
            const val = typeof item === 'string' ? item : item.value;
            const label = typeof item === 'string' ? item : item.label;
            const icon = typeof item === 'string' ? undefined : item.icon;
            const active = val === this.value;
            return h('button', {
                key: val,
                class: cn('rui-tab', active ? 'is-active' : ''),
                attrs: {
                    type: 'button',
                    role: 'tab',
                    'aria-selected': String(active),
                },
                on: {
                    click: () => {
                        if (val === this.value)
                            return;
                        this.$emit('input', val);
                        this.$emit('change', val);
                    },
                },
            }, [icon ? h(RuiIcon, { props: { name: icon, size: 13 } }) : null, h('span', {}, [label])]);
        }));
    },
};
//# sourceMappingURL=RuiTabs.js.map