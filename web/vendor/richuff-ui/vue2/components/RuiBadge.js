import { cn } from '../../core/dom.js';
import { RuiStatusDot } from './RuiStatusDot.js';
export const RuiBadge = {
    name: 'RuiBadge',
    props: {
        variant: { type: String, default: 'neutral' },
        dotStatus: { type: String, default: '' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('span', { class: cn('rui-badge', `rui-badge--${this.variant}`, extraClass) }, [
            this.dotStatus ? h(RuiStatusDot, { props: { status: this.dotStatus } }) : null,
            ...(this.$slots.default ?? []),
        ]);
    },
};
//# sourceMappingURL=RuiBadge.js.map