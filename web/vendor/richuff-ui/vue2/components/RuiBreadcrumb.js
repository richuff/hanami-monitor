import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiBreadcrumb = {
    name: 'RuiBreadcrumb',
    props: {
        items: { type: Array, default: () => [] },
        separator: { type: String, default: '/' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        const children = [];
        this.items.forEach((item, idx) => {
            const isLast = idx === this.items.length - 1;
            if (isLast) {
                children.push(h('span', { key: `item_${idx}`, class: 'rui-breadcrumb__item is-current' }, [
                    item.icon ? h(RuiIcon, { props: { name: item.icon, size: 13 } }) : null,
                    h('span', {}, [item.label]),
                ]));
            }
            else {
                children.push(h('a', {
                    key: `item_${idx}`,
                    class: 'rui-breadcrumb__item',
                    attrs: { href: item.href ?? '#' },
                    on: {
                        click: (e) => {
                            if (!item.href)
                                e.preventDefault();
                            this.$emit('select', item, idx);
                        },
                    },
                }, [
                    item.icon ? h(RuiIcon, { props: { name: item.icon, size: 13 } }) : null,
                    h('span', {}, [item.label]),
                ]));
                children.push(h('span', { key: `sep_${idx}`, class: 'rui-breadcrumb__sep' }, [this.separator]));
            }
        });
        return h('nav', { attrs: { 'aria-label': 'Breadcrumb' }, class: cn('rui-breadcrumb', extraClass) }, children);
    },
};
//# sourceMappingURL=RuiBreadcrumb.js.map