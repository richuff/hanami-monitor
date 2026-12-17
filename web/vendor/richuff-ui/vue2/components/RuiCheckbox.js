import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiCheckbox = {
    name: 'RuiCheckbox',
    props: {
        value: { type: Boolean, default: false },
        indeterminate: { type: Boolean, default: false },
        label: { type: String, default: '' },
        disabled: { type: Boolean, default: false },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('label', { class: cn('rui-checkbox', this.disabled ? 'is-disabled' : '', extraClass) }, [
            h('button', {
                class: cn('rui-checkbox__box', this.value ? 'is-checked' : '', !this.value && this.indeterminate ? 'is-indeterminate' : ''),
                attrs: {
                    type: 'button',
                    role: 'checkbox',
                    'aria-checked': this.indeterminate ? 'mixed' : String(Boolean(this.value)),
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
            }, [
                this.value
                    ? h(RuiIcon, { props: { name: 'check', size: 12, strokeWidth: 2.5 } })
                    : this.indeterminate
                        ? h(RuiIcon, { props: { name: 'minus', size: 12, strokeWidth: 2.5 } })
                        : null,
            ]),
            ...(this.label ? [h('span', {}, [this.label])] : (this.$slots.default ?? [])),
        ]);
    },
};
//# sourceMappingURL=RuiCheckbox.js.map