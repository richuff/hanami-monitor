import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiSteps = {
    name: 'RuiSteps',
    props: {
        items: { type: Array, default: () => [] },
        current: { type: Number, default: 0 },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { class: cn('rui-steps', extraClass) }, this.items.map((item, idx) => {
            const status = item.status ?? (idx < this.current ? 'finish' : idx === this.current ? 'process' : 'wait');
            return h('div', { key: idx, class: cn('rui-step', `rui-step--${status}`) }, [
                h('span', { class: 'rui-step__icon' }, [
                    status === 'finish'
                        ? h(RuiIcon, { props: { name: 'check', size: 13 } })
                        : status === 'error'
                            ? h(RuiIcon, { props: { name: 'x', size: 13 } })
                            : String(idx + 1),
                ]),
                h('div', {}, [
                    h('div', { class: 'rui-step__title' }, [item.title]),
                    item.description ? h('div', { class: 'rui-step__desc' }, [item.description]) : null,
                ]),
            ]);
        }));
    },
};
//# sourceMappingURL=RuiSteps.js.map