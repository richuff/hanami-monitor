import { cn } from '../../core/dom.js';
export const RuiSlider = {
    name: 'RuiSlider',
    props: {
        value: { type: Number, default: 50 },
        min: { type: Number, default: 0 },
        max: { type: Number, default: 100 },
        step: { type: Number, default: 1 },
        showValue: { type: Boolean, default: true },
        disabled: { type: Boolean, default: false },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        const clamped = Math.min(this.max, Math.max(this.min, this.value));
        const pct = this.max === this.min ? 0 : ((clamped - this.min) / (this.max - this.min)) * 100;
        return h('div', { class: cn('rui-slider', extraClass) }, [
            h('input', {
                class: 'rui-slider__input',
                style: {
                    background: `linear-gradient(to right, var(--rui-brand-primary) ${pct}%, #e2e8f0 ${pct}%)`,
                },
                attrs: {
                    type: 'range',
                    min: String(this.min),
                    max: String(this.max),
                    step: String(this.step),
                    disabled: this.disabled,
                },
                domProps: { value: String(clamped) },
                on: {
                    input: (e) => {
                        const next = Number(e.target.value);
                        this.$emit('input', next);
                        this.$emit('change', next);
                    },
                },
            }),
            this.showValue ? h('span', { class: 'rui-slider__value' }, [String(clamped)]) : null,
        ]);
    },
};
//# sourceMappingURL=RuiSlider.js.map