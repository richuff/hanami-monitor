import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiDatePicker = {
    name: 'RuiDatePicker',
    props: {
        value: { type: String, default: '' },
        min: { type: String, default: '' },
        max: { type: String, default: '' },
        disabled: { type: Boolean, default: false },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { class: cn('rui-date-picker', extraClass) }, [
            h(RuiIcon, { class: 'rui-date-picker__icon', props: { name: 'clock', size: 14 } }),
            h('input', {
                class: 'rui-date-picker__input',
                attrs: {
                    type: 'date',
                    min: this.min || undefined,
                    max: this.max || undefined,
                    disabled: this.disabled,
                },
                domProps: { value: this.value },
                on: {
                    change: (e) => {
                        const val = e.target.value;
                        this.$emit('input', val);
                        this.$emit('change', val);
                    },
                },
            }),
        ]);
    },
};
//# sourceMappingURL=RuiDatePicker.js.map