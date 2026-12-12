import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { cn } from '../../core/dom.js';
import { LUCIDE_ICONS, resolveIconName } from '../../icons/lucideRegistry.js';
export function RuiIcon({ name = 'sparkles', size = '1.08em', strokeWidth = 1.75, spin = false, title, className = '', style, ...rest }) {
    const iconKey = resolveIconName(name);
    const nodes = LUCIDE_ICONS[iconKey] ?? [];
    return (_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor", strokeWidth: strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": title ? undefined : 'true', className: cn('rui-icon', spin ? 'rui-spin' : '', className), style: style, ...rest, children: [title ? _jsx("title", { children: title }) : null, nodes.map(([tag, attrs], idx) => React.createElement(tag, { ...attrs, key: idx }))] }));
}
//# sourceMappingURL=RuiIcon.js.map