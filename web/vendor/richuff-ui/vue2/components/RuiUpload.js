import { cn } from '../../core/dom.js';
import { RuiButton } from './RuiButton.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiUpload = {
    name: 'RuiUpload',
    props: {
        value: { type: Array, default: () => [] },
        accept: { type: String, default: '' },
        multiple: { type: Boolean, default: true },
        hint: { type: String, default: '点击或拖拽文件到此区域上传' },
        disabled: { type: Boolean, default: false },
    },
    data() {
        return { dragOver: false };
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        const appendFiles = (incoming) => {
            if (!incoming || this.disabled)
                return;
            const mapped = Array.from(incoming).map((f, idx) => ({
                id: `${Date.now()}_${idx}_${f.name}`,
                name: f.name,
                size: f.size,
                type: f.type,
            }));
            const next = this.multiple ? [...this.value, ...mapped] : mapped.slice(0, 1);
            this.$emit('input', next);
            this.$emit('change', next);
        };
        return h('div', { class: cn('rui-upload', extraClass) }, [
            h('input', {
                style: { display: 'none' },
                attrs: {
                    type: 'file',
                    accept: this.accept,
                    multiple: this.multiple,
                    disabled: this.disabled,
                },
                on: {
                    change: (e) => {
                        const el = e.target;
                        appendFiles(el.files);
                        el.value = '';
                    },
                },
            }),
            h('div', {
                class: cn('rui-upload__zone', this.dragOver ? 'is-dragover' : '', this.disabled ? 'is-disabled' : ''),
                attrs: { role: 'button', tabindex: this.disabled ? -1 : 0 },
                on: {
                    click: () => {
                        if (this.disabled || !this.$el)
                            return;
                        const input = this.$el.querySelector('input[type="file"]');
                        if (input instanceof HTMLInputElement)
                            input.click();
                    },
                    dragover: (e) => {
                        e.preventDefault();
                        if (!this.disabled)
                            this.dragOver = true;
                    },
                    dragleave: () => { this.dragOver = false; },
                    drop: (e) => {
                        e.preventDefault();
                        this.dragOver = false;
                        appendFiles(e.dataTransfer?.files ?? null);
                    },
                },
            }, [
                h(RuiIcon, { props: { name: 'cloud-upload', size: 22 } }),
                h('div', { style: { fontSize: '13px', fontWeight: 600 } }, ['选择文件上传']),
                h('div', { class: 'rui-upload__hint' }, [this.hint]),
            ]),
            this.value.length > 0
                ? h('div', { class: 'rui-upload__list' }, this.value.map((item) => h('div', { key: item.id, class: 'rui-upload__item' }, [
                    h('span', {}, [`${item.name} (${Math.max(1, Math.round(item.size / 1024))} KB)`]),
                    h(RuiButton, {
                        style: { padding: '3px' },
                        attrs: { 'aria-label': '移除文件' },
                        props: { variant: 'ghost', size: 'sm', icon: 'x' },
                        on: {
                            click: () => {
                                const next = this.value.filter((f) => f.id !== item.id);
                                this.$emit('input', next);
                                this.$emit('change', next);
                            },
                        },
                    }),
                ])))
                : null,
        ]);
    },
};
//# sourceMappingURL=RuiUpload.js.map