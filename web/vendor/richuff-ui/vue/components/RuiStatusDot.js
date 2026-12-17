import { defineComponent, h } from 'vue';
import { cn } from '../../core/dom.js';
export const RuiStatusDot = defineComponent({
    name: 'RuiStatusDot',
    props: {
        status: { type: String, default: 'live' },
    },
    setup(props, { attrs }) {
        return () => {
            const extraClass = typeof attrs.class === 'string' ? attrs.class : '';
            return h('span', { class: cn('rui-status-dot', `rui-status-dot--${props.status}`, extraClass) });
        };
    },
});
//# sourceMappingURL=RuiStatusDot.js.map