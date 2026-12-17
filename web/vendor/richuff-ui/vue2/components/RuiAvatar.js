import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export const RuiAvatar = {
    name: 'RuiAvatar',
    props: {
        src: { type: String, default: '' },
        alt: { type: String, default: '' },
        text: { type: String, default: '' },
        icon: { type: String, default: '' },
        size: { type: String, default: 'md' },
        shape: { type: String, default: 'circle' },
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        return h('span', { class: cn('rui-avatar', `rui-avatar--${this.size}`, `rui-avatar--${this.shape}`, extraClass) }, this.src
            ? [h('img', { attrs: { src: this.src, alt: this.alt || this.text } })]
            : this.icon
                ? [
                    h(RuiIcon, {
                        props: {
                            name: this.icon,
                            size: this.size === 'sm' ? 14 : this.size === 'lg' ? 22 : 17,
                        },
                    }),
                ]
                : [(this.text || 'RU').slice(0, 2).toUpperCase()]);
    },
};
//# sourceMappingURL=RuiAvatar.js.map