import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from 'react';
import { cn } from '../../core/dom.js';
import { RuiButton } from './RuiButton.js';
import { RuiIcon } from './RuiIcon.js';
export function RuiUpload({ files, accept = '', multiple = true, hint = '点击或拖拽文件到此区域上传', disabled = false, className = '', onChange, }) {
    const inputRef = useRef(null);
    const [dragOver, setDragOver] = useState(false);
    const appendFiles = (incoming) => {
        if (!incoming || disabled)
            return;
        const mapped = Array.from(incoming).map((f, idx) => ({
            id: `${Date.now()}_${idx}_${f.name}`,
            name: f.name,
            size: f.size,
            type: f.type,
        }));
        const next = multiple ? [...files, ...mapped] : mapped.slice(0, 1);
        onChange?.(next);
    };
    return (_jsxs("div", { className: cn('rui-upload', className), children: [_jsx("input", { ref: inputRef, type: "file", accept: accept, multiple: multiple, disabled: disabled, style: { display: 'none' }, onChange: (e) => {
                    appendFiles(e.target.files);
                    e.target.value = '';
                } }), _jsxs("div", { role: "button", tabIndex: disabled ? -1 : 0, className: cn('rui-upload__zone', dragOver ? 'is-dragover' : '', disabled ? 'is-disabled' : ''), onClick: () => {
                    if (!disabled)
                        inputRef.current?.click();
                }, onKeyDown: (e) => {
                    if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        inputRef.current?.click();
                    }
                }, onDragOver: (e) => {
                    e.preventDefault();
                    if (!disabled)
                        setDragOver(true);
                }, onDragLeave: () => setDragOver(false), onDrop: (e) => {
                    e.preventDefault();
                    setDragOver(false);
                    appendFiles(e.dataTransfer.files);
                }, children: [_jsx(RuiIcon, { name: "cloud-upload", size: 22 }), _jsx("div", { style: { fontSize: 13, fontWeight: 600 }, children: "\u9009\u62E9\u6587\u4EF6\u4E0A\u4F20" }), _jsx("div", { className: "rui-upload__hint", children: hint })] }), files.length > 0 ? (_jsx("div", { className: "rui-upload__list", children: files.map((item) => (_jsxs("div", { className: "rui-upload__item", children: [_jsxs("span", { children: [item.name, " (", Math.max(1, Math.round(item.size / 1024)), " KB)"] }), _jsx(RuiButton, { variant: "ghost", size: "sm", icon: "x", style: { padding: 3 }, "aria-label": "\u79FB\u9664\u6587\u4EF6", onClick: () => onChange?.(files.filter((f) => f.id !== item.id)) })] }, item.id))) })) : null] }));
}
//# sourceMappingURL=RuiUpload.js.map