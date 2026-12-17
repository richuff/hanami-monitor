import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiInput = {
    name: 'RuiInput',
    props: {
        value: { type: [String, Number], default: '' },
        placeholder: { type: String, default: '' },
        disabled: { type: Boolean, default: false },
        textarea: { type: Boolean, default: false },
        rows: { type: Number, default: 3 },
        type: { type: String, default: 'text' },
        showPassword: { type: Boolean, default: false },
    },
    data() {
        return { passwordVisible: false };
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        const resolvedType = this.showPassword
            ? (this.passwordVisible ? 'text' : 'password')
            : this.type;
        const inputEl = h(this.textarea ? 'textarea' : 'input', {
            class: cn(this.textarea ? 'rui-textarea' : 'rui-input', !this.textarea && this.showPassword ? 'rui-input--has-toggle' : '', !this.textarea && this.showPassword ? '' : extraClass),
            attrs: {
                type: this.textarea ? undefined : resolvedType,
                rows: this.textarea ? this.rows : undefined,
                placeholder: this.placeholder,
                disabled: this.disabled,
            },
            domProps: {
                value: String(this.value),
            },
            on: {
                input: (e) => {
                    const target = e.target;
                    this.$emit('input', target.value);
                },
                change: (e) => {
                    const target = e.target;
                    this.$emit('change', target.value);
                },
            },
        });
        if (this.textarea || !this.showPassword) {
            return inputEl;
        }
        const toggleBtn = h('button', {
            class: cn('rui-input__toggle', this.passwordVisible ? 'is-visible' : ''),
            attrs: {
                type: 'button',
                disabled: this.disabled,
                'aria-label': this.passwordVisible ? '隐藏密码' : '显示密码',
                title: this.passwordVisible ? '隐藏密码' : '显示密码',
            },
            on: {
                mousedown: (e) => {
                    e.preventDefault();
                },
                click: () => {
                    this.passwordVisible = !this.passwordVisible;
                },
            },
        }, [h(RuiIcon, { props: { name: 'sparkles', size: 14 } })]);
        return h('div', { class: cn('rui-input-wrap', extraClass) }, [inputEl, toggleBtn]);
    },
};
//# sourceMappingURL=RuiInput.js.map