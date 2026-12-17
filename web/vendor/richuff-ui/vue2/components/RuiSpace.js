import { cn } from '../../core/dom.js';
export const RuiSpace = {
    name: 'RuiSpace',
    props: {
        direction: { type: String, default: 'horizontal' },
        size: { type: String, default: 'md' },
        wrap: { type: Boolean, default: true },
        align: { type: String, default: 'center' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', {
            class: cn('rui-space', this.direction === 'vertical' ? 'rui-space--vertical' : '', this.wrap ? 'rui-space--wrap' : '', `rui-space--${this.size}`, `rui-space--align-${this.align}`, extraClass),
        }, this.$slots.default ?? []);
    },
};
//# sourceMappingURL=RuiSpace.js.map