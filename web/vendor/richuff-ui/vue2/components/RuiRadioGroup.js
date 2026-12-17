import { cn } from '../../core/dom.js';
export const RuiRadioGroup = {
    name: 'RuiRadioGroup',
    props: {
        options: { type: Array, default: () => [] },
        value: { type: String, default: '' },
        direction: { type: String, default: 'horizontal' },
        disabled: { type: Boolean, default: false },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', {
            attrs: { role: 'radiogroup' },
            class: cn('rui-radio-group', this.direction === 'vertical' ? 'rui-radio-group--vertical' : '', extraClass),
        }, this.options.map((opt) => {
            const isDisabled = Boolean(this.disabled || opt.disabled);
            const active = opt.value === this.value;
            return h('label', { key: opt.value, class: cn('rui-radio', isDisabled ? 'is-disabled' : '') }, [
                h('button', {
                    class: cn('rui-radio__circle', active ? 'is-checked' : ''),
                    attrs: {
                        type: 'button',
                        role: 'radio',
                        'aria-checked': String(active),
                        disabled: isDisabled,
                    },
                    on: {
                        click: () => {
                            if (isDisabled || active)
                                return;
                            this.$emit('input', opt.value);
                            this.$emit('change', opt.value);
                        },
                    },
                }, [h('span', { class: 'rui-radio__dot' })]),
                h('span', {}, [opt.label]),
            ]);
        }));
    },
};
//# sourceMappingURL=RuiRadioGroup.js.map