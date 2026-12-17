import { cn, computePopperPosition } from '../../core/dom.js';
import { RuiButton } from './RuiButton.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiPopconfirm = {
    name: 'RuiPopconfirm',
    props: {
        title: { type: String, required: true },
        confirmText: { type: String, default: '确定' },
        cancelText: { type: String, default: '取消' },
    },
    data() {
        return {
            open: false,
            pos: { top: 0, left: 0, width: 248, dropUp: false },
            cleanup: null,
        };
    },
    watch: {
        open(isOpen) {
            if (isOpen) {
                if (this.$el)
                    this.pos = computePopperPosition(this.$el, { minWidth: 248, maxPopperHeight: 140 });
                const onPointer = (e) => {
                    if (e.target instanceof Node && this.$el?.contains(e.target))
                        return;
                    this.open = false;
                };
                document.addEventListener('mousedown', onPointer);
                this.cleanup = () => document.removeEventListener('mousedown', onPointer);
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
        return h('div', { class: cn('rui-popconfirm', extraClass) }, [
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
                    class: 'rui-popconfirm-panel',
                    style: {
                        left: `${this.pos.left}px`,
                        top: `${this.pos.top}px`,
                        transform: this.pos.dropUp ? 'translateY(-100%)' : 'none',
                    },
                }, [
                    h('div', { class: 'rui-popconfirm-panel__head' }, [
                        h(RuiIcon, {
                            style: { color: '#f59e0b', marginTop: '2px' },
                            props: { name: 'triangle-alert', size: 15 },
                        }),
                        h('span', {}, [this.title]),
                    ]),
                    h('div', { class: 'rui-popconfirm-panel__actions' }, [
                        h(RuiButton, {
                            props: { variant: 'secondary', size: 'sm' },
                            on: {
                                click: () => {
                                    this.open = false;
                                    this.$emit('cancel');
                                },
                            },
                        }, [this.cancelText]),
                        h(RuiButton, {
                            props: { variant: 'primary', size: 'sm' },
                            on: {
                                click: () => {
                                    this.open = false;
                                    this.$emit('confirm');
                                },
                            },
                        }, [this.confirmText]),
                    ]),
                ])
                : null,
        ]);
    },
};
//# sourceMappingURL=RuiPopconfirm.js.map