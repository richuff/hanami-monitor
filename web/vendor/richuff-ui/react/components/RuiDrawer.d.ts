import React from 'react';
import type { DrawerPlacement } from '../../types/index.js';
export interface RuiDrawerProps {
    open: boolean;
    title?: React.ReactNode;
    placement?: DrawerPlacement;
    footer?: React.ReactNode;
    closeOnBackdrop?: boolean;
    children?: React.ReactNode;
    onClose?: () => void;
}
export declare function RuiDrawer({ open, title, placement, footer, closeOnBackdrop, children, onClose, }: RuiDrawerProps): React.ReactPortal | null;
//# sourceMappingURL=RuiDrawer.d.ts.map