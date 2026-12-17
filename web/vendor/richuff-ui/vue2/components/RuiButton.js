import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiButton = {
    name: 'RuiButton',
    props: {
        variant: { type: String, default: 'primary' },
        size: { type: String, default: 'md' },
        icon: { type: String, default: '' },
        loading: { type: Boolean, default: false },
        disabled: { type: Boolean, default: false },
        tooltip: { type: String, default: '' },
        type: { type: String, default: 'button' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('button', {
            class: cn('rui-btn', `rui-btn--${this.variant}`, `rui-btn--${this.size}`, extraClass),
            attrs: {
                type: this.type,
                disabled: Boolean(this.disabled || this.loading),
                'data-tooltip': this.tooltip || undefined,
            },
            on: {
                click: (e) => this.$emit('click', e),
            },
        }, [
            this.loading
                ? h(RuiIcon, { props: { name: 'loader-circle', size: 14, spin: true } })
                : this.icon
                    ? h(RuiIcon, { props: { name: this.icon, size: 14 } })
                    : null,
            ...(this.$slots.default ?? []),
        ]);
    },
};
//# sourceMappingURL=RuiButton.js.map