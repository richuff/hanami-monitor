import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../../core/dom.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiAvatar({ src = '', alt = '', text = '', icon = '', size = 'md', shape = 'circle', className = '', }) {
    return (_jsx("span", { className: cn('rui-avatar', `rui-avatar--${size}`, `rui-avatar--${shape}`, className), children: src ? (_jsx("img", { src: src, alt: alt || text })) : icon ? (_jsx(RuiIcon, { name: icon, size: size === 'sm' ? 14 : size === 'lg' ? 22 : 17 })) : ((text || 'RU').slice(0, 2).toUpperCase()) }));
}
//# sourceMappingURL=RuiAvatar.js.map