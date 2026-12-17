import { cn } from '../../core/dom.js';
export const RuiDescriptions = {
    name: 'RuiDescriptions',
    props: {
        title: { type: String, default: '' },
        columns: { type: Number, default: 2 },
        items: { type: Array, default: () => [] },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { class: cn('rui-descriptions', extraClass) }, [
            this.title ? h('div', { class: 'rui-descriptions__title' }, [this.title]) : null,
            h('div', {
                class: 'rui-descriptions__grid',
                style: { '--rui-desc-cols': String(Math.max(1, this.columns)) },
            }, this.items.map((item, idx) => h('div', {
                key: idx,
                class: 'rui-descriptions__cell',
                style: item.span && item.span > 1 ? { gridColumn: `span ${item.span}` } : undefined,
            }, [
                h('span', { class: 'rui-descriptions__label' }, [item.label]),
                h('span', { class: 'rui-descriptions__value' }, [item.value]),
            ]))),
        ]);
    },
};
//# sourceMappingURL=RuiDescriptions.js.map