import { defineComponent, h } from 'vue';
import { cn } from '../../core/dom.js';
import { LUCIDE_ICONS, resolveIconName } from '../../icons/lucideRegistry.js';
export const RuiIcon = defineComponent({
    name: 'RuiIcon',
    props: {
        name: { type: String, default: 'sparkles' },
        size: { type: [String, Number], default: '1.08em' },
        strokeWidth: { type: [String, Number], default: 1.75 },
        spin: { type: Boolean, default: false },
        title: { type: String, default: '' },
    },
    setup(props, { attrs }) {
        return () => {
            const iconKey = resolveIconName(props.name);
            const nodes = LUCIDE_ICONS[iconKey] ?? [];
            const extraClass = typeof attrs.class === 'string' ? attrs.class : '';
            return h('svg', {
                xmlns: 'http://www.w3.org/2000/svg',
                viewBox: '0 0 24 24',
                width: String(props.size),
                height: String(props.size),
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': String(props.strokeWidth),
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
                'aria-hidden': props.title ? undefined : 'true',
                class: cn('rui-icon', props.spin ? 'rui-spin' : '', extraClass),
            }, [
                props.title ? h('title', null, props.title) : null,
                ...nodes.map(([tag, nodeAttrs], idx) => h(tag, { ...nodeAttrs, key: idx })),
            ]);
        };
    },
});
//# sourceMappingURL=RuiIcon.js.map