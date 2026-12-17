import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiEmpty = {
    name: 'RuiEmpty',
    props: {
        description: { type: String, default: '暂无相关数据' },
        icon: { type: String, default: 'inbox' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { class: cn('rui-empty', extraClass) }, [
            h(RuiIcon, { class: 'rui-empty__icon', props: { name: this.icon, size: 28 } }),
            h('p', { class: 'rui-empty__desc' }, [this.description]),
            ...(this.$slots.default ?? []),
        ]);
    },
};
//# sourceMappingURL=RuiEmpty.js.map