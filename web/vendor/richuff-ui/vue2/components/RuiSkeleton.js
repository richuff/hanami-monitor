import { cn } from '../../core/dom.js';
export const RuiSkeleton = {
    name: 'RuiSkeleton',
    props: {
        width: { type: String, default: '100%' },
        height: { type: String, default: '16px' },
        rounded: { type: String, default: '8px' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', {
            class: cn('rui-skeleton', extraClass),
            style: { width: this.width, height: this.height, borderRadius: this.rounded },
        });
    },
};
//# sourceMappingURL=RuiSkeleton.js.map