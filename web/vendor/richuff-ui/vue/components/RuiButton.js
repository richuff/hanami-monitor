import { defineComponent, h } from 'vue';
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiButton = defineComponent({
    name: 'RuiButton',
    props: {
        variant: { type: String, default: 'primary' },
        size: { type: String, default: 'md' },
        icon: { type: String, default: '' },
        loading: { type: Boolean, default: false },
        disabled: { type: Boolean, default: false },
        tooltip: { type: String, default: '' },
        type: { type: String, default: 'button' },
    },
    emits: {
        click: (_e) => true,
    },
    setup(props, { slots, emit, attrs }) {
        return () => {
            const extraClass = typeof attrs.class === 'string' ? attrs.class : '';
            return h('button', {
                type: props.type,
                disabled: Boolean(props.disabled || props.loading),
                'data-tooltip': props.tooltip || undefined,
                class: cn('rui-btn', `rui-btn--${props.variant}`, `rui-btn--${props.size}`, extraClass),
                onClick: (e) => emit('click', e),
            }, [
                props.loading
                    ? h(RuiIcon, { name: 'loader-circle', size: 14, spin: true })
                    : props.icon
                        ? h(RuiIcon, { name: props.icon, size: 14 })
                        : null,
                slots.default ? slots.default() : null,
            ]);
        };
    },
});
//# sourceMappingURL=RuiButton.js.map