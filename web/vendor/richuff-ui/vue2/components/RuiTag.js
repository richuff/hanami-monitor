import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiTag = {
    name: 'RuiTag',
    props: {
        variant: { type: String, default: 'neutral' },
        closable: { type: Boolean, default: false },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('span', { class: cn('rui-tag', `rui-tag--${this.variant}`, extraClass) }, [
            h('span', {}, this.$slots.default ?? []),
            this.closable
                ? h('button', {
                    class: 'rui-tag__close',
                    attrs: { type: 'button', 'aria-label': '关闭标签' },
                    on: {
                        click: (e) => {
                            e.stopPropagation();
                            this.$emit('close');
                        },
                    },
                }, [h(RuiIcon, { props: { name: 'x', size: 12 } })])
                : null,
        ]);
    },
};
//# sourceMappingURL=RuiTag.js.map