export interface CreatePopconfirmOptions {
    trigger: HTMLElement;
    title: string;
    confirmText?: string;
    cancelText?: string;
    className?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}
export interface PopconfirmInstance {
    el: HTMLDivElement;
    close: () => void;
    destroy: () => void;
}
export declare function createPopconfirm({ trigger, title, confirmText, cancelText, className, onConfirm, onCancel, }: CreatePopconfirmOptions): PopconfirmInstance;
//# sourceMappingURL=Popconfirm.d.ts.map