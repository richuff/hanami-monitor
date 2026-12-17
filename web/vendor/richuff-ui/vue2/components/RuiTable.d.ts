import type { TableColumnItem, TableRowData, TableSortState } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiTableProps extends Record<string, unknown> {
    columns: readonly TableColumnItem[];
    data: readonly TableRowData[];
    striped: boolean;
    emptyText: string;
    defaultSort: TableSortState | null;
    sortState?: TableSortState | null;
}
interface RuiTableData extends Record<string, unknown> {
    innerSort: TableSortState;
}
export declare const RuiTable: Vue2ComponentOptions<RuiTableProps, RuiTableData>;
export {};
//# sourceMappingURL=RuiTable.d.ts.map