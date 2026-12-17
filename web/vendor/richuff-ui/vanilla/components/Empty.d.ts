export interface CreateEmptyOptions {
    description?: string;
    icon?: string;
    action?: Node | null;
    className?: string;
}
export interface EmptyInstance {
    el: HTMLDivElement;
    destroy: () => void;
}
export declare function createEmpty({ description, icon, action, className, }?: CreateEmptyOptions): EmptyInstance;
//# sourceMappingURL=Empty.d.ts.map