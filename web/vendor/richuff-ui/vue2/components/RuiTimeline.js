import { cn } from '../../core/dom.js';
import { RuiStatusDot } from './RuiStatusDot.js';
export const RuiTimeline = {
    name: 'RuiTimeline',
    props: {
        items: { type: Array, default: () => [] },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { class: cn('rui-timeline', extraClass) }, this.items.map((item, idx) => h('div', { key: idx, class: 'rui-timeline__item' }, [
            h('div', { class: 'rui-timeline__rail' }, [
                h(RuiStatusDot, { props: { status: item.status ?? 'live' } }),
                h('span', { class: 'rui-timeline__line' }),
            ]),
            h('div', { class: 'rui-timeline__content' }, [
                h('div', { class: 'rui-timeline__title' }, [item.title]),
                item.description ? h('div', { class: 'rui-timeline__desc' }, [item.description]) : null,
                h('div', { class: 'rui-timeline__time' }, [item.timestamp]),
            ]),
        ])));
    },
};
//# sourceMappingURL=RuiTimeline.js.map