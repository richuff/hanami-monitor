import { cn } from '../../core/dom.js';
export const RuiDivider = {
    name: 'RuiDivider',
    props: {
        orientation: { type: String, default: 'horizontal' },
        align: { type: String, default: 'center' },
        dashed: { type: Boolean, default: false },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        if (this.orientation === 'vertical') {
            return h('span', {
                attrs: { role: 'separator' },
                class: cn('rui-divider--vertical', this.dashed ? 'rui-divider--dashed' : '', extraClass),
            });
        }
        const hasText = Boolean(this.$slots.default && this.$slots.default.length > 0);
        return h('div', {
            attrs: { role: 'separator' },
            class: cn('rui-divider', this.dashed ? 'rui-divider--dashed' : '', hasText ? `rui-divider--${this.align}` : '', extraClass),
        }, hasText ? [h('span', { class: 'rui-divider__text' }, this.$slots.default)] : []);
    },
};
//# sourceMappingURL=RuiDivider.js.map