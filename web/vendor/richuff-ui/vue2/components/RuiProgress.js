import { cn } from '../../core/dom.js';
export const RuiProgress = {
    name: 'RuiProgress',
    props: {
        percent: { type: Number, default: 0 },
        status: { type: String, default: 'default' },
        showText: { type: Boolean, default: true },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        const clamped = Math.max(0, Math.min(100, Math.round(this.percent)));
        return h('div', {
            class: cn('rui-progress', this.status !== 'default' ? `rui-progress--${this.status}` : '', extraClass),
        }, [
            h('div', { class: 'rui-progress__track' }, [
                h('div', { class: 'rui-progress__bar', style: { width: `${clamped}%` } }),
            ]),
            this.showText ? h('span', { class: 'rui-progress__label' }, [`${clamped}%`]) : null,
        ]);
    },
};
//# sourceMappingURL=RuiProgress.js.map