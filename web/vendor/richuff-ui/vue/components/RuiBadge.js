import { defineComponent, h } from 'vue';
import { cn } from '../../core/dom.js';
import { RuiStatusDot } from './RuiStatusDot.js';
export const RuiBadge = defineComponent({
    name: 'RuiBadge',
    props: {
        variant: { type: String, default: 'neutral' },
        dotStatus: { type: String, default: '' },
    },
    setup(props, { slots, attrs }) {
        return () => {
            const extraClass = typeof attrs.class === 'string' ? attrs.class : '';
            return h('span', { class: cn('rui-badge', `rui-badge--${props.variant}`, extraClass) }, [
                props.dotStatus ? h(RuiStatusDot, { status: props.dotStatus }) : null,
                slots.default ? slots.default() : null,
            ]);
        };
    },
});
//# sourceMappingURL=RuiBadge.js.map