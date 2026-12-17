import type { SemanticStatus } from '../../types/index.js';
export interface CreateAlertOptions {
    title: string;
    description?: string;
    type?: SemanticStatus;
    closable?: boolean;
    className?: string;
    onClose?: () => void;
}
export interface AlertInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createAlert({ title, description, type, closable, className, onClose, }: CreateAlertOptions): AlertInstance;
//# sourceMappingURL=Alert.d.ts.map