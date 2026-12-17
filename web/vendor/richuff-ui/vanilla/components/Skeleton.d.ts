export interface CreateSkeletonOptions {
    width?: string;
    height?: string;
    rounded?: string;
    className?: string;
}
export interface SkeletonInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createSkeleton({ width, height, rounded, className, }?: CreateSkeletonOptions): SkeletonInstance;
//# sourceMappingURL=Skeleton.d.ts.map