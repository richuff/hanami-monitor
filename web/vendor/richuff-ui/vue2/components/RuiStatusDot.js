import { cn } from '../../core/dom.js';
export const RuiStatusDot = {
    name: 'RuiStatusDot',
    props: {
        status: { type: String, default: 'live' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('span', {
            class: cn('rui-status-dot', `rui-status-dot--${this.status}`, extraClass),
        });
    },
};
//# sourceMappingURL=RuiStatusDot.js.map