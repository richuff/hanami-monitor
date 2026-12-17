import type { TimelineItemData } from '../../types/index.js';
export interface CreateTimelineOptions {
    items: readonly TimelineItemData[];
    className?: string;
}
export interface TimelineInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createTimeline({ items, className }: CreateTimelineOptions): TimelineInstance;
//# sourceMappingURL=Timeline.d.ts.map