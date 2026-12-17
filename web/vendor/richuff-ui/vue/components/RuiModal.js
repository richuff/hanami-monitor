import { Teleport, defineComponent, h, onBeforeUnmount, onMounted } from 'vue';
import { RuiButton } from './RuiButton.js';
export const RuiModal = defineComponent({
    name: 'RuiModal',
    props: {
        open: { type: Boolean, default: false },
        title: { type: String, default: '' },
        closeOnBackdrop: { type: Boolean, default: true },
    },
    emits: {
        'update:open': (_open) => true,
        close: () => true,
    },
    setup(props, { slots, emit }) {
        const close = () => {
            emit('update:open', false);
            emit('close');
        };
        const onKey = (e) => {
            if (e.key === 'Escape' && props.open)
                close();
        };
        onMounted(() => document.addEventListener('keydown', onKey));
        onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
        return () => {
            if (!props.open)
                return null;
            return h(Teleport, { to: 'body' }, [
                h('div', {
                    class: 'rui-modal-backdrop',
                    onMousedown: (e) => {
                        if (props.closeOnBackdrop && e.target === e.currentTarget)
                            close();
                    },
                }, [
                    h('div', { class: 'rui-modal', role: 'dialog', 'aria-modal': 'true' }, [
                        h('div', { class: 'rui-modal__header' }, [
                            h('h3', { class: 'rui-modal__title' }, props.title),
                            h(RuiButton, {
                                variant: 'ghost',
                                size: 'sm',
                                icon: 'x',
                                style: { padding: '5px' },
                                'aria-label': '关闭弹窗',
                                onClick: close,
                            }),
                        ]),
                        h('div', { class: 'rui-modal__body' }, slots.default ? slots.default() : undefined),
                        slots.footer ? h('div', { class: 'rui-modal__footer' }, slots.footer()) : null,
                    ]),
                ]),
            ]);
        };
    },
});
//# sourceMappingURL=RuiModal.js.map