import React from 'react';
export interface RuiPaginationProps {
    current: number;
    total: number;
    pageSize?: number;
    className?: string;
    onChange?: (page: number) => void;
}
export declare function RuiPagination({ current, total, pageSize, className, onChange, }: RuiPaginationProps): React.ReactElement;
//# sourceMappingURL=RuiPagination.d.ts.map