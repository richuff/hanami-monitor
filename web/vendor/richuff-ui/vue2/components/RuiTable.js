import { cn } from '../../core/dom.js';
import { cycleSortState, isColumnSortable, sortTableRows } from '../../core/tableSort.js';
export const RuiTable = {
    name: 'RuiTable',
    props: {
        columns: { type: Array, default: () => [] },
        data: { type: Array, default: () => [] },
        striped: { type: Boolean, default: false },
        emptyText: { type: String, default: '暂无数据' },
        defaultSort: { type: Object, default: null },
        sortState: { type: Object, default: undefined },
    },
    data() {
        return { innerSort: { key: '', dir: '' } };
    },
    mounted() {
        if (this.defaultSort)
            this.innerSort = this.defaultSort;
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        const activeSort = this.sortState !== undefined
            ? (this.sortState ?? { key: '', dir: '' })
            : this.innerSort;
        const sortedData = sortTableRows(this.data, this.columns, activeSort);
        const onSort = (key) => {
            const next = cycleSortState(activeSort, key);
            this.$emit('sort-change', next);
            if (this.sortState === undefined) {
                this.innerSort = next;
            }
        };
        return h('div', { class: cn('rui-table-wrap', extraClass) }, [
            h('table', { class: cn('rui-table', this.striped ? 'rui-table--striped' : '') }, [
                h('thead', {}, [
                    h('tr', {}, this.columns.map((col) => {
                        const canSort = isColumnSortable(col);
                        const active = Boolean(canSort && activeSort.key === col.key && activeSort.dir);
                        const dir = active ? activeSort.dir : '';
                        return h('th', {
                            key: col.key,
                            class: cn(col.align === 'right' ? 'is-num' : '', col.align === 'center' ? 'is-center' : '', canSort ? 'is-sortable' : '', active ? 'is-sorted' : '') || undefined,
                            attrs: active ? { 'aria-sort': dir === 'asc' ? 'ascending' : 'descending' } : undefined,
                            style: {
                                ...(col.width ? { width: col.width } : {}),
                                textAlign: col.align ?? 'left',
                            },
                        }, canSort
                            ? [
                                h('button', {
                                    class: 'th-btn',
                                    attrs: {
                                        type: 'button',
                                        title: dir === '' ? '点击按此列升序' : dir === 'asc' ? '点击改为降序' : '点击恢复默认顺序',
                                    },
                                    on: { click: () => onSort(col.key) },
                                }, [
                                    h('span', { class: 'th-label' }, [col.title]),
                                    h('i', {
                                        class: cn('th-sort', dir ? `is-${dir}` : ''),
                                        attrs: { 'aria-hidden': 'true' },
                                    }, [
                                        h('svg', {
                                            attrs: {
                                                viewBox: '0 0 10 14',
                                                width: '7',
                                                height: '10',
                                                fill: 'none',
                                                stroke: 'currentColor',
                                                'stroke-width': '1.6',
                                                'stroke-linecap': 'round',
                                                'stroke-linejoin': 'round',
                                            },
                                        }, [
                                            h('path', { class: 'th-sort__up', attrs: { d: 'M2 5.5 5 2.5l3 3' } }),
                                            h('path', { class: 'th-sort__down', attrs: { d: 'M2 8.5 5 11.5l3-3' } }),
                                        ]),
                                    ]),
                                ]),
                            ]
                            : [h('span', { class: 'th-label' }, [col.title])]);
                    })),
                ]),
                h('tbody', {}, sortedData.length === 0
                    ? [
                        h('tr', {}, [
                            h('td', {
                                class: 'rui-table__empty',
                                attrs: { colspan: Math.max(1, this.columns.length) },
                            }, [this.emptyText]),
                        ]),
                    ]
                    : sortedData.map((row, rIdx) => h('tr', { key: rIdx }, this.columns.map((col) => {
                        const val = row[col.key];
                        return h('td', { key: col.key, style: { textAlign: col.align ?? 'left' } }, [val == null ? '—' : String(val)]);
                    })))),
            ]),
        ]);
    },
};
//# sourceMappingURL=RuiTable.js.map