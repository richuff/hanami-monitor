import { defineComponent, h } from 'vue';
import { cn } from '../../core/dom.js';
export const RuiSkeleton = defineComponent({
    name: 'RuiSkeleton',
    props: {
        width: { type: String, default: '100%' },
        height: { type: String, default: '16px' },
        rounded: { type: String, default: '8px' },
    },
    setup(props, { attrs }) {
        return () => {
            const extraClass = typeof attrs.class === 'string' ? attrs.class : '';
            return h('div', {
                class: cn('rui-skeleton', extraClass),
                style: { width: props.width, height: props.height, borderRadius: props.rounded },
            });
        };
    },
});
//# sourceMappingURL=RuiSkeleton.js.map