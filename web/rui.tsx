import { uiText } from './i18n'
import { useMemo, useState, type ReactNode } from 'react'
import {
  RuiAlert,
  RuiBadge,
  RuiBarChart,
  RuiCheckbox,
  RuiEmpty,
  RuiLineChart,
  RuiPieChart,
  RuiProgress,
  RuiSelect,
  RuiTable,
  RuiTag,
  RuiTooltipProvider,
  type ChartSeriesData,
  type PieChartDataItem,
  type TableSortState,
} from './vendor/richuff-ui/react/index.js'
import { compareSortValues, cycleSortState } from './vendor/richuff-ui/core/tableSort.js'

export {
  RuiCheckbox,
  RuiAlert,
  RuiBadge,
  RuiEmpty,
  RuiProgress,
  RuiSelect,
  RuiTable,
  RuiTag,
  RuiTooltipProvider,
}

export const SAKURA_COLORS = [
  '#e94e71',
  '#8a79f7',
  '#168a68',
  '#aa640e',
  '#568bef',
  '#db4569',
  '#20ba8b',
  '#f16c8e',
] as const

export function SakuraLineChart({
  labels,
  series,
  height = 180,
  smooth = true,
  area = true,
  showLegend = true,
  showGrid = true,
  yTicks = 4,
  ariaLabel = uiText('趋势折线图'),
  className = '',
}: {
  labels: readonly string[]
  series: readonly ChartSeriesData[]
  height?: number
  smooth?: boolean
  area?: boolean
  showLegend?: boolean
  showGrid?: boolean
  yTicks?: number
  ariaLabel?: string
  className?: string
}) {
  const colored = useMemo(
    () =>
      series.map((item, idx) => ({
        ...item,
        color: item.color ?? SAKURA_COLORS[idx % SAKURA_COLORS.length],
      })),
    [series],
  )
  return (
    <RuiLineChart
      labels={labels}
      series={colored}
      height={height}
      smooth={smooth}
      area={area}
      showLegend={showLegend}
      showGrid={showGrid}
      yTicks={yTicks}
      ariaLabel={ariaLabel}
      className={className}
    />
  )
}

export function SakuraBarChart({
  labels,
  series,
  height = 175,
  showLegend = true,
  showGrid = true,
  yTicks = 4,
  ariaLabel = uiText('对比柱状图'),
  className = '',
}: {
  labels: readonly string[]
  series: readonly ChartSeriesData[]
  height?: number
  showLegend?: boolean
  showGrid?: boolean
  yTicks?: number
  ariaLabel?: string
  className?: string
}) {
  const colored = useMemo(
    () =>
      series.map((item, idx) => ({
        ...item,
        color: item.color ?? SAKURA_COLORS[idx % SAKURA_COLORS.length],
      })),
    [series],
  )
  return (
    <RuiBarChart
      labels={labels}
      series={colored}
      height={height}
      showLegend={showLegend}
      showGrid={showGrid}
      yTicks={yTicks}
      ariaLabel={ariaLabel}
      className={className}
    />
  )
}

export function SakuraPieChart({
  data,
  height = 152,
  donut = true,
  innerRadius = 0.64,
  showLegend = true,
  showPercent = true,
  centerLabel = '',
  centerValue = '',
  ariaLabel = uiText('分布环形图'),
  className = '',
}: {
  data: readonly PieChartDataItem[]
  height?: number
  donut?: boolean
  innerRadius?: number
  showLegend?: boolean
  showPercent?: boolean
  centerLabel?: string
  centerValue?: string
  ariaLabel?: string
  className?: string
}) {
  const colored = useMemo(
    () =>
      data.map((item, idx) => ({
        ...item,
        color: item.color ?? SAKURA_COLORS[idx % SAKURA_COLORS.length],
      })),
    [data],
  )
  return (
    <RuiPieChart
      data={colored}
      height={height}
      donut={donut}
      innerRadius={innerRadius}
      showLegend={showLegend}
      showPercent={showPercent}
      centerLabel={centerLabel}
      centerValue={centerValue}
      ariaLabel={ariaLabel}
      className={className}
    />
  )
}

export type SortableColumn<T> = {
  key: string
  title: string
  width?: string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  sortValue?: (row: T) => string | number | boolean | null | undefined
  render: (row: T, index: number) => ReactNode
}

export function RichSortableTable<T>({
  columns,
  rows,
  rowKey,
  defaultSort = null,
  emptyText = uiText('暂无数据'),
  tableClassName = '',
  wrapClassName = '',
  striped = false,
  onRowClick,
  selectedKeys,
  onToggleRow,
  onToggleAll,
  checkLabel,
}: {
  columns: readonly SortableColumn<T>[]
  rows: readonly T[]
  rowKey: (row: T, index: number) => string | number
  defaultSort?: TableSortState | null
  emptyText?: string
  tableClassName?: string
  wrapClassName?: string
  striped?: boolean
  onRowClick?: (row: T) => void
  selectedKeys?: ReadonlySet<string | number>
  onToggleRow?: (key: string | number, row: T) => void
  onToggleAll?: (checked: boolean) => void
  checkLabel?: (row: T) => string
}) {
  const [sort, setSort] = useState<TableSortState>(() => defaultSort ?? { key: '', dir: '' })

  const sortedRows = useMemo(() => {
    if (!sort.key || !sort.dir) return rows
    const col = columns.find((c) => c.key === sort.key)
    if (!col || !col.sortValue) return rows
    const sign = sort.dir === 'desc' ? -1 : 1
    return rows
      .map((row, idx) => ({ row, idx, val: col.sortValue!(row) }))
      .sort((a, b) => {
        const cmp = compareSortValues(a.val, b.val)
        return cmp !== 0 ? cmp * sign : a.idx - b.idx
      })
      .map((item) => item.row)
  }, [rows, columns, sort])

  const selectable = Boolean(selectedKeys && onToggleRow)
  const allChecked =
    selectable && sortedRows.length > 0 && sortedRows.every((row, idx) => selectedKeys!.has(rowKey(row, idx)))

  return (
    <div className={['rui-table-wrap', wrapClassName].filter(Boolean).join(' ')}>
      <table
        className={['rui-table', striped ? 'rui-table--striped' : '', tableClassName]
          .filter(Boolean)
          .join(' ')}
      >
        <thead>
          <tr>
            {selectable && (
              <th className="col-check">
                {onToggleAll && (
                  <RuiCheckbox
                    ariaLabel={uiText('全选当前页')}
                    disabled={!sortedRows.length}
                    checked={allChecked}
                    indeterminate={
                      !allChecked && sortedRows.some((row, i) => selectedKeys?.has(rowKey(row, i)))
                    }
                    onChange={onToggleAll}
                  />
                )}
              </th>
            )}
            {columns.map((col) => {
              const canSort = Boolean(col.sortable && col.sortValue)
              const active = Boolean(canSort && sort.key === col.key && sort.dir)
              const dir = active ? sort.dir : ''
              const thClass = [
                col.align === 'right' ? 'is-num' : '',
                col.align === 'center' ? 'is-center' : '',
                canSort ? 'is-sortable' : '',
                active ? 'is-sorted' : '',
              ]
                .filter(Boolean)
                .join(' ')
              return (
                <th
                  key={col.key}
                  className={thClass || undefined}
                  style={{ width: col.width, textAlign: col.align ?? 'left' }}
                  aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {canSort ? (
                    <button
                      type="button"
                      className="th-btn"
                      onClick={() => setSort((prev) => cycleSortState(prev, col.key))}
                      title={
                        dir === ''
                          ? uiText('点击按此列升序')
                          : dir === 'asc'
                            ? uiText('点击改为降序')
                            : uiText('点击恢复默认顺序')
                      }
                    >
                      <span className="th-label">{col.title}</span>
                      <i
                        className={['th-sort', dir ? `is-${dir}` : ''].filter(Boolean).join(' ')}
                        aria-hidden="true"
                      >
                        <svg
                          viewBox="0 0 10 14"
                          width="7"
                          height="10"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path className="th-sort__up" d="M2 5.5 5 2.5l3 3" />
                          <path className="th-sort__down" d="M2 8.5 5 11.5l3-3" />
                        </svg>
                      </i>
                    </button>
                  ) : (
                    <span className="th-label">{col.title}</span>
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="rui-table__empty">
                {emptyText}
              </td>
            </tr>
          ) : (
            sortedRows.map((row, idx) => {
              const key = rowKey(row, idx)
              const isSelected = Boolean(selectedKeys?.has(key))
              const trClass = [onRowClick ? 'is-clickable' : '', isSelected ? 'is-selected-row' : '']
                .filter(Boolean)
                .join(' ')
              return (
                <tr
                  key={key}
                  className={trClass || undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {selectable && (
                    <td className="col-check" onClick={(e) => e.stopPropagation()}>
                      <RuiCheckbox
                        ariaLabel={checkLabel ? checkLabel(row) : uiText('选择行 ') + key}
                        checked={isSelected}
                        onChange={() => onToggleRow!(key, row)}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} style={{ textAlign: col.align ?? 'left' }}>
                      {col.render(row, idx)}
                    </td>
                  ))}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
