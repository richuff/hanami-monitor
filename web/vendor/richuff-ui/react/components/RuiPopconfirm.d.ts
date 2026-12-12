import React from 'react';
export interface RuiPopconfirmProps {
    title: string;
    confirmText?: string;
    cancelText?: string;
    children: React.ReactNode;
    className?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}
export declare function RuiPopconfirm({ title, confirmText, cancelText, children, className, onConfirm, onCancel, }: RuiPopconfirmProps): React.ReactElement;
//# sourceMappingURL=RuiPopconfirm.d.ts.map