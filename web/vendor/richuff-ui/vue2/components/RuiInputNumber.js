import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiInputNumber = {
    name: 'RuiInputNumber',
    props: {
        value: { type: Number, default: 0 },
        min: { type: Number, default: Number.NEGATIVE_INFINITY },
        max: { type: Number, default: Number.POSITIVE_INFINITY },
        step: { type: Number, default: 1 },
        disabled: { type: Boolean, default: false },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        const commit = (raw) => {
            const clamped = Math.min(this.max, Math.max(this.min, Number(raw.toFixed(6))));
            this.$emit('input', clamped);
            this.$emit('change', clamped);
        };
        return h('div', { class: cn('rui-input-number', this.disabled ? 'is-disabled' : '', extraClass) }, [
            h('button', {
                class: 'rui-input-number__btn',
                attrs: {
                    type: 'button',
                    'aria-label': '减少',
                    disabled: this.disabled || this.value <= this.min,
                },
                on: { click: () => commit(this.value - this.step) },
            }, [h(RuiIcon, { props: { name: 'minus', size: 13 } })]),
            h('input', {
                class: 'rui-input-number__input',
                attrs: { type: 'text', inputmode: 'decimal', disabled: this.disabled },
                domProps: { value: String(this.value) },
                on: {
                    change: (e) => {
                        const parsed = Number(e.target.value);
                        if (Number.isFinite(parsed))
                            commit(parsed);
                    },
                },
            }),
            h('button', {
                class: 'rui-input-number__btn',
                attrs: {
                    type: 'button',
                    'aria-label': '增加',
                    disabled: this.disabled || this.value >= this.max,
                },
                on: { click: () => commit(this.value + this.step) },
            }, [h(RuiIcon, { props: { name: 'plus', size: 13 } })]),
        ]);
    },
};
//# sourceMappingURL=RuiInputNumber.js.map