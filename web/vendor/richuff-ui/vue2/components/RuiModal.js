import { RuiButton } from './RuiButton.js';
export const RuiModal = {
    name: 'RuiModal',
    props: {
        value: { type: Boolean, default: false },
        title: { type: String, default: '' },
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
            class: 'rui-modal-backdrop',
            on: {
                mousedown: (e) => {
                    if (this.closeOnBackdrop && e.target === e.currentTarget)
                        close();
                },
            },
        }, [
            h('div', { class: 'rui-modal', attrs: { role: 'dialog', 'aria-modal': 'true' } }, [
                h('div', { class: 'rui-modal__header' }, [
                    h('h3', { class: 'rui-modal__title' }, [this.title]),
                    h(RuiButton, {
                        style: { padding: '5px' },
                        attrs: { 'aria-label': '关闭弹窗' },
                        props: { variant: 'ghost', size: 'sm', icon: 'x' },
                        on: { click: close },
                    }),
                ]),
                h('div', { class: 'rui-modal__body' }, this.$slots.default ?? []),
                this.$slots.footer
                    ? h('div', { class: 'rui-modal__footer' }, this.$slots.footer)
                    : null,
            ]),
        ]);
    },
};
//# sourceMappingURL=RuiModal.js.map