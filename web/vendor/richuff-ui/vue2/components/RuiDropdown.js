import { cn, computePopperPosition } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiDropdown = {
    name: 'RuiDropdown',
    props: {
        items: { type: Array, default: () => [] },
    },
    data() {
        return {
            open: false,
            pos: { top: 0, left: 0, width: 168, dropUp: false },
            cleanup: null,
        };
    },
    watch: {
        open(isOpen) {
            if (isOpen) {
                if (this.$el)
                    this.pos = computePopperPosition(this.$el, { minWidth: 168 });
                const onPointer = (e) => {
                    if (e.target instanceof Node && this.$el?.contains(e.target))
                        return;
                    this.open = false;
                };
                const onKey = (e) => {
                    if (e.key === 'Escape')
                        this.open = false;
                };
                document.addEventListener('mousedown', onPointer);
                document.addEventListener('keydown', onKey);
                this.cleanup = () => {
                    document.removeEventListener('mousedown', onPointer);
                    document.removeEventListener('keydown', onKey);
                };
            }
            else if (this.cleanup) {
                this.cleanup();
                this.cleanup = null;
            }
        },
    },
    beforeDestroy() {
        if (this.cleanup) {
            this.cleanup();
            this.cleanup = null;
        }
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        const menuChildren = [];
        for (const item of this.items) {
            if (item.divided) {
                menuChildren.push(h('div', { key: `div_${item.key}`, class: 'rui-dropdown-menu__divider' }));
            }
            menuChildren.push(h('button', {
                key: item.key,
                class: cn('rui-dropdown-menu__item', item.danger ? 'is-danger' : ''),
                attrs: { type: 'button', disabled: Boolean(item.disabled) },
                on: {
                    click: () => {
                        if (item.disabled)
                            return;
                        this.open = false;
                        this.$emit('select', item.key, item);
                    },
                },
            }, [
                item.icon ? h(RuiIcon, { props: { name: item.icon, size: 14 } }) : null,
                h('span', {}, [item.label]),
            ]));
        }
        return h('div', { class: cn('rui-dropdown', extraClass) }, [
            h('div', {
                on: {
                    click: (e) => {
                        e.stopPropagation();
                        this.open = !this.open;
                    },
                },
            }, this.$slots.default ?? []),
            this.open
                ? h('div', {
                    class: 'rui-dropdown-menu',
                    attrs: { role: 'menu' },
                    style: {
                        left: `${this.pos.left}px`,
                        top: `${this.pos.top}px`,
                        transform: this.pos.dropUp ? 'translateY(-100%)' : 'none',
                    },
                }, menuChildren)
                : null,
        ]);
    },
};
//# sourceMappingURL=RuiDropdown.js.map