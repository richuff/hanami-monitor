import type { ProgressStatus } from '../../types/index.js';
export interface CreateProgressOptions {
    percent?: number;
    status?: ProgressStatus;
    showText?: boolean;
    className?: string;
}
export interface ProgressInstance {
    el: HTMLDivElement;
    setPercent: (percent: number) => void;
    destroy: () => void;
}
export declare function createProgress({ percent, status, showText, className, }?: CreateProgressOptions): ProgressInstance;
//# sourceMappingURL=Progress.d.ts.map