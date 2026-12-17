import type { CardVariant } from '../../types/index.js';
export interface CreateCardOptions {
    title?: string;
    headerExtra?: Node | null;
    content?: string | Node | null;
    variant?: CardVariant;
    interactive?: boolean;
    className?: string;
}
export interface CardInstance {
    el: HTMLDivElement;
    bodyEl: HTMLDivElement;
    destroy: () => void;
}
export declare function createCard({ title, headerExtra, content, variant, interactive, className, }?: CreateCardOptions): CardInstance;
//# sourceMappingURL=Card.d.ts.map