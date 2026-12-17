import { cn } from '../../core/dom.js';
import { RuiButton } from './RuiButton.js';
import { RuiIcon } from './RuiIcon.js';
const ALERT_ICONS = {
    info: 'info',
    success: 'circle-check',
    warning: 'triangle-alert',
    error: 'circle-alert',
};
export const RuiAlert = {
    name: 'RuiAlert',
    props: {
        title: { type: String, required: true },
        description: { type: String, default: '' },
        type: { type: String, default: 'info' },
        closable: { type: Boolean, default: false },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('div', { attrs: { role: 'alert' }, class: cn('rui-alert', `rui-alert--${this.type}`, extraClass) }, [
            h(RuiIcon, { style: { marginTop: '2px' }, props: { name: ALERT_ICONS[this.type], size: 16 } }),
            h('div', { class: 'rui-alert__body' }, [
                h('div', { class: 'rui-alert__title' }, [this.title]),
                this.description ? h('div', { class: 'rui-alert__desc' }, [this.description]) : null,
            ]),
            this.closable
                ? h(RuiButton, {
                    style: { padding: '3px' },
                    attrs: { 'aria-label': '关闭提示' },
                    props: { variant: 'ghost', size: 'sm', icon: 'x' },
                    on: { click: () => this.$emit('close') },
                })
                : null,
        ]);
    },
};
//# sourceMappingURL=RuiAlert.js.map