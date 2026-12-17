import { cn } from '../../core/dom.js';
export const RuiSwitch = {
    name: 'RuiSwitch',
    props: {
        value: { type: Boolean, default: false },
        label: { type: String, default: '' },
        disabled: { type: Boolean, default: false },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('label', { class: cn('rui-switch', this.disabled ? 'rui-switch--disabled' : '', extraClass) }, [
            h('button', {
                class: cn('rui-switch__track', this.value ? 'is-checked' : ''),
                attrs: {
                    type: 'button',
                    role: 'switch',
                    'aria-checked': String(Boolean(this.value)),
                    disabled: this.disabled,
                },
                on: {
                    click: () => {
                        if (this.disabled)
                            return;
                        const next = !this.value;
                        this.$emit('input', next);
                        this.$emit('change', next);
                    },
                },
            }, [h('span', { class: 'rui-switch__thumb' })]),
            this.label ? h('span', {}, [this.label]) : null,
        ]);
    },
};
//# sourceMappingURL=RuiSwitch.js.map