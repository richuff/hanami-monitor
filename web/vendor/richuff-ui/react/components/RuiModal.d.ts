import React from 'react';
export interface RuiModalProps {
    open: boolean;
    title?: React.ReactNode;
    footer?: React.ReactNode;
    closeOnBackdrop?: boolean;
    children?: React.ReactNode;
    onClose?: () => void;
}
export declare function RuiModal({ open, onClose, title, footer, closeOnBackdrop, children, }: RuiModalProps): React.ReactPortal | null;
//# sourceMappingURL=RuiModal.d.ts.map