import React from 'react';
import type { TableColumnItem, TableRowData, TableSortState } from '../../types/index.js';
export interface RuiTableProps {
    columns: readonly TableColumnItem[];
    data: readonly TableRowData[];
    striped?: boolean;
    emptyText?: string;
    className?: string;
    defaultSort?: TableSortState | null;
    sortState?: TableSortState | null;
    onSortChange?: (next: TableSortState) => void;
}
export declare function RuiTable({ columns, data, striped, emptyText, className, defaultSort, sortState, onSortChange, }: RuiTableProps): React.ReactElement;
//# sourceMappingURL=RuiTable.d.ts.map