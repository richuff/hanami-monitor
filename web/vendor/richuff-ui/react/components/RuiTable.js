import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { cn } from '../../core/dom.js';
import { cycleSortState, isColumnSortable, sortTableRows } from '../../core/tableSort.js';
export function RuiTable({ columns, data, striped = false, emptyText = '暂无数据', className = '', defaultSort = null, sortState, onSortChange, }) {
    const [innerSort, setInnerSort] = useState(() => defaultSort ?? { key: '', dir: '' });
    const activeSort = sortState !== undefined ? (sortState ?? { key: '', dir: '' }) : innerSort;
    const sortedData = useMemo(() => sortTableRows(data, columns, activeSort), [data, columns, activeSort]);
    const handleSort = (key) => {
        const next = cycleSortState(activeSort, key);
        onSortChange?.(next);
        if (sortState === undefined)
            setInnerSort(next);
    };
    return (_jsx("div", { className: cn('rui-table-wrap', className), children: _jsxs("table", { className: cn('rui-table', striped ? 'rui-table--striped' : ''), children: [_jsx("thead", { children: _jsx("tr", { children: columns.map((col) => {
                            const canSort = isColumnSortable(col);
                            const active = Boolean(canSort && activeSort.key === col.key && activeSort.dir);
                            const dir = active ? activeSort.dir : '';
                            return (_jsx("th", { className: cn(col.align === 'right' ? 'is-num' : '', col.align === 'center' ? 'is-center' : '', canSort ? 'is-sortable' : '', active ? 'is-sorted' : '') || undefined, style: { width: col.width, textAlign: col.align ?? 'left' }, "aria-sort": active ? (dir === 'asc' ? 'ascending' : 'descending') : undefined, children: canSort ? (_jsxs("button", { type: "button", className: "th-btn", onClick: () => handleSort(col.key), title: dir === '' ? '点击按此列升序' : dir === 'asc' ? '点击改为降序' : '点击恢复默认顺序', children: [_jsx("span", { className: "th-label", children: col.title }), _jsx("i", { className: cn('th-sort', dir ? `is-${dir}` : ''), "aria-hidden": "true", children: _jsxs("svg", { viewBox: "0 0 10 14", width: "7", height: "10", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { className: "th-sort__up", d: "M2 5.5 5 2.5l3 3" }), _jsx("path", { className: "th-sort__down", d: "M2 8.5 5 11.5l3-3" })] }) })] })) : (_jsx("span", { className: "th-label", children: col.title })) }, col.key));
                        }) }) }), _jsx("tbody", { children: sortedData.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: Math.max(1, columns.length), className: "rui-table__empty", children: emptyText }) })) : (sortedData.map((row, rIdx) => (_jsx("tr", { children: columns.map((col) => {
                            const val = row[col.key];
                            return (_jsx("td", { style: { textAlign: col.align ?? 'left' }, children: val == null ? '—' : String(val) }, col.key));
                        }) }, rIdx)))) })] }) }));
}
//# sourceMappingURL=RuiTable.js.map