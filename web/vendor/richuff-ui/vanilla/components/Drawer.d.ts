import type { DrawerPlacement } from '../../types/index.js';
export interface CreateDrawerOptions {
    title?: string;
    placement?: DrawerPlacement;
    content?: string | Node | null;
    footer?: Node | null;
    closeOnBackdrop?: boolean;
    onClose?: () => void;
}
export interface DrawerInstance {
    open: () => void;
    close: () => void;
    destroy: () => void;
}
export declare function createDrawer({ title, placement, content, footer, closeOnBackdrop, onClose, }?: CreateDrawerOptions): DrawerInstance;
//# sourceMappingURL=Drawer.d.ts.map