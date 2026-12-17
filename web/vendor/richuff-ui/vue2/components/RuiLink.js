import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiLink = {
    name: 'RuiLink',
    props: {
        href: { type: String, default: '#' },
        target: { type: String, default: '' },
        variant: { type: String, default: 'primary' },
        underline: { type: Boolean, default: true },
        disabled: { type: Boolean, default: false },
        icon: { type: String, default: '' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('a', {
            class: cn('rui-link', `rui-link--${this.variant}`, this.underline ? 'is-underline' : '', this.disabled ? 'is-disabled' : '', extraClass),
            attrs: {
                href: this.disabled ? undefined : this.href,
                target: this.target || undefined,
                'aria-disabled': this.disabled ? 'true' : undefined,
            },
            on: {
                click: (e) => {
                    if (this.disabled) {
                        e.preventDefault();
                        return;
                    }
                    this.$emit('click', e);
                },
            },
        }, [
            this.icon ? h(RuiIcon, { props: { name: this.icon, size: 14 } }) : null,
            ...(this.$slots.default ?? []),
        ]);
    },
};
//# sourceMappingURL=RuiLink.js.map