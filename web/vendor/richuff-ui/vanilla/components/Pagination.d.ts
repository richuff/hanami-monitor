export interface CreatePaginationOptions {
    current?: number;
    total: number;
    pageSize?: number;
    className?: string;
    onChange?: (page: number) => void;
}
export interface PaginationInstance {
    el: HTMLDivElement;
    setPage: (page: number) => void;
    destroy: () => void;
}
export declare function createPagination({ current, total, pageSize, className, onChange, }: CreatePaginationOptions): PaginationInstance;
//# sourceMappingURL=Pagination.d.ts.map