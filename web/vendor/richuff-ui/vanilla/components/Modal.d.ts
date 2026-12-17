export interface CreateModalOptions {
    title?: string;
    content?: string | Node | null;
    footer?: Node | null;
    closeOnBackdrop?: boolean;
    onClose?: () => void;
}
export interface ModalInstance {
    open: () => void;
    close: () => void;
    destroy: () => void;
}
export declare function createModal({ title, content, footer, closeOnBackdrop, onClose, }?: CreateModalOptions): ModalInstance;
//# sourceMappingURL=Modal.d.ts.map