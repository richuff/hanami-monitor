import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiCollapse = {
    name: 'RuiCollapse',
    props: {
        items: { type: Array, default: () => [] },
        defaultActiveKeys: { type: Array, default: () => [] },
        accordion: { type: Boolean, default: false },
    },
    data() {
        return { openKeys: [] };
    },
    mounted() {
        this.openKeys = [...this.defaultActiveKeys];
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { class: cn('rui-collapse', extraClass) }, this.items.map((item) => {
            const isOpen = this.openKeys.includes(item.key);
            return h('div', { key: item.key, class: cn('rui-collapse__item', isOpen ? 'is-open' : '') }, [
                h('button', {
                    class: 'rui-collapse__header',
                    attrs: {
                        type: 'button',
                        disabled: Boolean(item.disabled),
                        'aria-expanded': String(isOpen),
                    },
                    on: {
                        click: () => {
                            if (item.disabled)
                                return;
                            if (isOpen)
                                this.openKeys = this.openKeys.filter((k) => k !== item.key);
                            else
                                this.openKeys = this.accordion ? [item.key] : [...this.openKeys, item.key];
                            this.$emit('change', [...this.openKeys]);
                        },
                    },
                }, [
                    h('span', {}, [item.title]),
                    h(RuiIcon, {
                        class: 'rui-collapse__chevron',
                        props: { name: 'chevron-down', size: 15 },
                    }),
                ]),
                isOpen ? h('div', { class: 'rui-collapse__body' }, [item.content]) : null,
            ]);
        }));
    },
};
//# sourceMappingURL=RuiCollapse.js.map