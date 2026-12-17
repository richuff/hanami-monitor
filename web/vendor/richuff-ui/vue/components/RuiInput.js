import { defineComponent, h } from 'vue';
import { cn } from '../../core/dom.js';
export const RuiInput = defineComponent({
    name: 'RuiInput',
    props: {
        modelValue: { type: [String, Number], default: '' },
        placeholder: { type: String, default: '' },
        disabled: { type: Boolean, default: false },
        textarea: { type: Boolean, default: false },
        rows: { type: Number, default: 3 },
        type: { type: String, default: 'text' },
    },
    emits: {
        'update:modelValue': (_value) => true,
        change: (_value) => true,
    },
    setup(props, { emit, attrs }) {
        return () => {
            const extraClass = typeof attrs.class === 'string' ? attrs.class : '';
            return h(props.textarea ? 'textarea' : 'input', {
                class: cn(props.textarea ? 'rui-textarea' : 'rui-input', extraClass),
                type: props.textarea ? undefined : props.type,
                rows: props.textarea ? props.rows : undefined,
                value: props.modelValue,
                placeholder: props.placeholder,
                disabled: props.disabled,
                onInput: (e) => {
                    const target = e.target;
                    emit('update:modelValue', target.value);
                },
                onChange: (e) => {
                    const target = e.target;
                    emit('change', target.value);
                },
            });
        };
    },
});
//# sourceMappingURL=RuiInput.js.map