import { cn } from '../../core/dom.js';
import { RuiButton } from './RuiButton.js';
export const RuiDrawer = {
    name: 'RuiDrawer',
    props: {
        value: { type: Boolean, default: false },
        title: { type: String, default: '' },
        placement: { type: String, default: 'right' },
        closeOnBackdrop: { type: Boolean, default: true },
    },
    data() {
        return { cleanupKey: null };
    },
    mounted() {
        const onKey = (e) => {
            if (e.key === 'Escape' && this.value) {
                this.$emit('input', false);
                this.$emit('close');
            }
        };
        document.addEventListener('keydown', onKey);
        this.cleanupKey = () => document.removeEventListener('keydown', onKey);
    },
    beforeDestroy() {
        if (this.cleanupKey) {
            this.cleanupKey();
            this.cleanupKey = null;
        }
    },
    render(h) {
        if (!this.value)
            return null;
        const close = () => {
            this.$emit('input', false);
            this.$emit('close');
        };
        return h('div', {
            class: cn('rui-drawer-backdrop', `rui-drawer-backdrop--${this.placement}`),
            on: {
                mousedown: (e) => {
                    if (this.closeOnBackdrop && e.target === e.currentTarget)
                        close();
                },
            },
        }, [
            h('div', { class: 'rui-drawer', attrs: { role: 'dialog', 'aria-modal': 'true' } }, [
                h('div', { class: 'rui-drawer__header' }, [
                    h('h3', { class: 'rui-drawer__title' }, [this.title]),
                    h(RuiButton, {
                        style: { padding: '5px' },
                        attrs: { 'aria-label': '关闭抽屉' },
                        props: { variant: 'ghost', size: 'sm', icon: 'x' },
                        on: { click: close },
                    }),
                ]),
                h('div', { class: 'rui-drawer__body' }, this.$slots.default ?? []),
                this.$slots.footer ? h('div', { class: 'rui-drawer__footer' }, this.$slots.footer) : null,
            ]),
        ]);
    },
};
//# sourceMappingURL=RuiDrawer.js.map