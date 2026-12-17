import { defineComponent, h } from 'vue';
import { cn } from '../../core/dom.js';
export const RuiCard = defineComponent({
    name: 'RuiCard',
    props: {
        title: { type: String, default: '' },
        variant: { type: String, default: 'default' },
        interactive: { type: Boolean, default: false },
    },
    setup(props, { slots, attrs }) {
        return () => {
            const variantClass = props.variant === 'soft'
                ? 'rui-card--soft'
                : props.variant === 'recessed'
                    ? 'rui-card--recessed'
                    : '';
            const extraClass = typeof attrs.class === 'string' ? attrs.class : '';
            return h('div', { class: cn('rui-card', variantClass, props.interactive ? 'rui-card--interactive' : '', extraClass) }, [
                props.title || slots['header-extra']
                    ? h('div', { class: 'rui-card__header' }, [
                        props.title ? h('h3', { class: 'rui-card__title' }, props.title) : h('span'),
                        slots['header-extra'] ? slots['header-extra']() : null,
                    ])
                    : null,
                h('div', { class: 'rui-card__body' }, slots.default ? slots.default() : undefined),
            ]);
        };
    },
});
//# sourceMappingURL=RuiCard.js.map