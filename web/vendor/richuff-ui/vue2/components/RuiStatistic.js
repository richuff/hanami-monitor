import { cn } from '../../core/dom.js';
export const RuiStatistic = {
    name: 'RuiStatistic',
    props: {
        label: { type: String, required: true },
        value: { type: [String, Number], required: true },
        prefix: { type: String, default: '' },
        suffix: { type: String, default: '' },
        trend: { type: String, default: '' },
        trendDirection: { type: String, default: 'neutral' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { class: cn('rui-statistic', extraClass) }, [
            h('div', { class: 'rui-statistic__label' }, [this.label]),
            h('div', { class: 'rui-statistic__row' }, [
                this.prefix ? h('span', { class: 'rui-statistic__affix' }, [this.prefix]) : null,
                h('span', { class: 'rui-statistic__value' }, [String(this.value)]),
                this.suffix ? h('span', { class: 'rui-statistic__affix' }, [this.suffix]) : null,
            ]),
            this.trend
                ? h('div', { class: cn('rui-statistic__trend', `rui-statistic__trend--${this.trendDirection}`) }, [this.trend])
                : null,
        ]);
    },
};
//# sourceMappingURL=RuiStatistic.js.map