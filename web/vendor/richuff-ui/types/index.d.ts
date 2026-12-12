export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type CardVariant = 'default' | 'soft' | 'recessed';
export type BadgeVariant = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
export type StatusDotType = 'live' | 'warn' | 'err' | 'muted';
export type ToastType = 'success' | 'error' | 'warning' | 'info';
export type SemanticStatus = 'info' | 'success' | 'warning' | 'error';
export type LinkVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger';
export type SpaceSize = 'sm' | 'md' | 'lg';
export type SpaceAlign = 'start' | 'center' | 'end' | 'stretch';
export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerAlign = 'left' | 'center' | 'right';
export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarShape = 'circle' | 'square';
export type DrawerPlacement = 'right' | 'left';
export type ProgressStatus = 'default' | 'success' | 'warning' | 'danger';
export type StepStatus = 'wait' | 'process' | 'finish' | 'error';
export type TrendDirection = 'up' | 'down' | 'neutral';
export interface SelectOptionItem {
    value: string;
    label: string;
    disabled?: boolean;
    group?: string | null;
}
export type SelectOptionInput = string | number | SelectOptionItem;
export interface RadioOptionItem {
    value: string;
    label: string;
    disabled?: boolean;
}
export interface TabItem {
    value: string;
    label: string;
    icon?: string;
}
export type TabItemInput = string | TabItem;
export interface UploadFileItem {
    id: string;
    name: string;
    size: number;
    type: string;
}
export type TableSortDirection = 'asc' | 'desc';
export interface TableSortState {
    key: string;
    dir: TableSortDirection | '';
}
export type TableRowData = Readonly<Record<string, string | number | boolean | null | undefined>>;
export interface TableColumnItem {
    key: string;
    title: string;
    width?: string;
    align?: 'left' | 'center' | 'right';
    sortable?: boolean;
    sortBy?: string | readonly string[];
    sortValue?: (row: TableRowData, index: number) => string | number | boolean | null | undefined;
}
export interface CollapseItemData {
    key: string;
    title: string;
    content: string;
    disabled?: boolean;
}
export interface TimelineItemData {
    title: string;
    description?: string;
    timestamp: string;
    status?: StatusDotType;
}
export interface DescriptionItemData {
    label: string;
    value: string;
    span?: number;
}
export interface BreadcrumbItemData {
    label: string;
    href?: string;
    icon?: string;
}
export interface StepItemData {
    title: string;
    description?: string;
    status?: StepStatus;
}
export interface DropdownItemData {
    key: string;
    label: string;
    icon?: string;
    danger?: boolean;
    disabled?: boolean;
    divided?: boolean;
}
export interface ChartSeriesData {
    name: string;
    values: readonly number[];
    color?: string;
}
export interface PieChartDataItem {
    name: string;
    value: number;
    color?: string;
}
export type ChartValueFormatter = (value: number) => string;
export interface PopperPosition {
    top: number;
    left: number;
    width: number;
    dropUp: boolean;
}
export interface PopperPositionOptions {
    minWidth?: number;
    fullWidth?: boolean;
    maxPopperHeight?: number;
    gap?: number;
}
export interface TooltipOptions {
    root?: Document | HTMLElement | null;
    delay?: number;
    quickDelay?: number;
    selector?: string;
}
export interface TooltipController {
    destroy: () => void;
}
export interface ToastOptions {
    type?: ToastType;
    duration?: number;
}
export interface ToastApi {
    show: (message: string, typeOrOptions?: ToastType | ToastOptions) => () => void;
    success: (message: string, duration?: number) => () => void;
    error: (message: string, duration?: number) => () => void;
    warning: (message: string, duration?: number) => () => void;
    info: (message: string, duration?: number) => () => void;
    clear: () => void;
}
//# sourceMappingURL=index.d.ts.map