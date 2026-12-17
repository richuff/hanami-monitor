import type { SemanticStatus } from '../../types/index.js';
export interface CreateResultOptions {
    status?: SemanticStatus;
    title: string;
    subtitle?: string;
    extra?: Node | null;
    className?: string;
}
export interface ResultInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createResult({ status, title, subtitle, extra, className, }: CreateResultOptions): ResultInstance;
//# sourceMappingURL=Result.d.ts.map