import { cn } from '../../core/dom.js';
import { buildPieGeometry, formatCompactNumber, formatPercent, } from '../../core/chart.js';
import { bindChartInteraction } from '../../core/chartInteraction.js';
export const RuiPieChart = {
    name: 'RuiPieChart',
    props: {
        data: { type: Array, default: () => [] },
        height: { type: Number, default: 280 },
        donut: { type: Boolean, default: false },
        innerRadius: { type: Number, default: 0.62 },
        showLegend: { type: Boolean, default: true },
        showPercent: { type: Boolean, default: true },
        centerLabel: { type: String, default: '' },
        centerValue: { type: String, default: '' },
        ariaLabel: { type: String, default: '饼图' },
    },
    data() {
        return { unbind: null };
    },
    mounted() {
        if (this.$el)
            this.unbind = bindChartInteraction(this.$el);
    },
    beforeDestroy() {
        this.unbind?.();
        this.unbind = null;
    },
    render(h) {
        const extraClass = typeof this.$attrs.class === 'string' ? this.$attrs.class : '';
        const rootClass = cn('rui-chart', 'rui-chart--pie', extraClass);
        if (this.data.length === 0) {
            return h('div', { class: rootClass }, [
                h('div', { class: 'rui-chart__empty' }, ['暂无图表数据']),
            ]);
        }
        const geometry = buildPieGeometry(this.data, {
            width: this.height,
            height: this.height,
            donut: this.donut,
            innerRadius: this.innerRadius,
        });
        const svgChildren = [];
        if (geometry.innerRadius > 0) {
            svgChildren.push(h('circle', {
                attrs: {
                    class: 'rui-chart__track',
                    cx: geometry.cx,
                    cy: geometry.cy,
                    r: (geometry.radius + geometry.innerRadius) / 2,
                    'stroke-width': geometry.radius - geometry.innerRadius,
                },
            }));
        }
        for (const slice of geometry.slices) {
            svgChildren.push(h('path', {
                attrs: {
                    class: 'rui-chart__slice',
                    d: slice.path,
                    fill: slice.color,
                    'fill-rule': 'evenodd',
                    stroke: geometry.innerRadius > 0 ? slice.color : '#ffffff',
                    'stroke-width': geometry.innerRadius > 0 ? 0 : 2,
                    'data-rui-chart-item': slice.name,
                    'data-rui-chart-value': formatCompactNumber(slice.value),
                    'data-rui-chart-meta': formatPercent(slice.percent),
                    'data-rui-chart-label': slice.name,
                    'data-tooltip': `${slice.name}: ${formatCompactNumber(slice.value)} (${formatPercent(slice.percent)})`,
                },
            }));
        }
        if (geometry.innerRadius > 0) {
            svgChildren.push(h('text', {
                attrs: {
                    class: 'rui-chart__donut-value',
                    x: geometry.cx,
                    y: geometry.cy - 8,
                    'text-anchor': 'middle',
                    'dominant-baseline': 'middle',
                    'data-rui-chart-center': 'value',
                    'data-rui-chart-default': this.centerValue,
                },
            }, [this.centerValue]));
            svgChildren.push(h('text', {
                attrs: {
                    class: 'rui-chart__donut-label',
                    x: geometry.cx,
                    y: geometry.cy + 14,
                    'text-anchor': 'middle',
                    'dominant-baseline': 'middle',
                    'data-rui-chart-center': 'label',
                    'data-rui-chart-default': this.centerLabel,
                },
            }, [this.centerLabel]));
        }
        const svg = h('svg', {
            attrs: {
                class: 'rui-chart__svg',
                viewBox: `0 0 ${geometry.width} ${geometry.height}`,
                role: 'img',
                'aria-label': this.ariaLabel,
                preserveAspectRatio: 'xMidYMid meet',
            },
        }, svgChildren);
        const legend = this.showLegend
            ? h('div', { class: 'rui-chart__legend rui-chart__legend--pie' }, geometry.slices.map((slice) => h('div', {
                class: 'rui-chart__legend-item',
                attrs: {
                    'data-rui-chart-item': slice.name,
                    'data-rui-chart-value': formatCompactNumber(slice.value),
                    'data-rui-chart-meta': formatPercent(slice.percent),
                    'data-rui-chart-label': slice.name,
                },
            }, [
                h('span', { class: 'rui-chart__swatch', style: { background: slice.color } }),
                h('span', { class: 'rui-chart__legend-main' }, [
                    h('span', { class: 'rui-chart__legend-row' }, [
                        h('span', { class: 'rui-chart__legend-label' }, [slice.name]),
                        h('em', { class: 'rui-chart__legend-percent' }, [
                            this.showPercent ? formatPercent(slice.percent) : '',
                        ]),
                    ]),
                    h('em', { class: 'rui-chart__legend-value' }, [formatCompactNumber(slice.value)]),
                ]),
            ])))
            : null;
        return h('div', { class: rootClass }, [
            h('div', { class: 'rui-chart__canvas' }, [svg]),
            legend,
        ]);
    },
};
//# sourceMappingURL=RuiPieChart.js.map