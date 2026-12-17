import { cn } from '../../core/dom.js';
import { buildCartesianGeometry, formatCompactNumber, nextChartId, resolveChartColor, } from '../../core/chart.js';
import { bindChartInteraction } from '../../core/chartInteraction.js';
export const RuiBarChart = {
    name: 'RuiBarChart',
    props: {
        labels: { type: Array, default: () => [] },
        series: { type: Array, default: () => [] },
        height: { type: Number, default: 280 },
        showGrid: { type: Boolean, default: true },
        showLegend: { type: Boolean, default: true },
        yTicks: { type: Number, default: 4 },
        ariaLabel: { type: String, default: '柱状图' },
    },
    data() {
        return { gradientId: nextChartId('rui-bar'), unbind: null };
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
        const rootClass = cn('rui-chart', 'rui-chart--bar', extraClass);
        if (this.labels.length === 0 || this.series.length === 0) {
            return h('div', { class: rootClass }, [
                h('div', { class: 'rui-chart__empty' }, ['暂无图表数据']),
            ]);
        }
        const geometry = buildCartesianGeometry(this.labels, this.series, {
            mode: 'bar',
            height: this.height,
            yTicks: this.yTicks,
        });
        const legend = this.showLegend
            ? h('div', { class: 'rui-chart__legend' }, this.series.map((item, index) => h('div', { class: 'rui-chart__legend-item', attrs: { 'data-rui-chart-item': item.name } }, [
                h('span', {
                    class: 'rui-chart__swatch',
                    style: { background: resolveChartColor(index, item.color) },
                }),
                h('span', { class: 'rui-chart__legend-label' }, [item.name]),
            ])))
            : null;
        const defs = h('defs', {}, geometry.series.map((item, index) => h('linearGradient', {
            attrs: {
                id: `${this.gradientId}-${index}`,
                x1: 0,
                y1: 0,
                x2: 0,
                y2: 1,
            },
        }, [
            h('stop', { attrs: { offset: '0%', 'stop-color': item.color, 'stop-opacity': 0.95 } }),
            h('stop', { attrs: { offset: '100%', 'stop-color': item.color, 'stop-opacity': 0.72 } }),
        ])));
        const gridNodes = [];
        for (const tick of geometry.ticks) {
            if (this.showGrid || tick.value === 0) {
                gridNodes.push(h('line', {
                    attrs: {
                        class: tick.value === 0 ? 'rui-chart__axis-line' : 'rui-chart__grid-line',
                        x1: geometry.plot.left,
                        x2: geometry.plot.right,
                        y1: tick.y,
                        y2: tick.y,
                    },
                }));
            }
            gridNodes.push(h('text', {
                attrs: {
                    class: 'rui-chart__axis-label',
                    x: geometry.plot.left - 10,
                    y: tick.y,
                    'text-anchor': 'end',
                    'dominant-baseline': 'middle',
                },
            }, [tick.label]));
        }
        const xNodes = geometry.xLabels.map((item) => h('text', {
            attrs: {
                class: 'rui-chart__x-label',
                x: item.x,
                y: geometry.height - 12,
                'text-anchor': 'middle',
            },
        }, [item.label]));
        const seriesNodes = geometry.series.map((item, seriesIndex) => h('g', {
            attrs: {
                class: 'rui-chart__series',
                'data-rui-chart-item': item.name,
                'data-rui-chart-label': item.name,
            },
        }, item.bars.map((bar, index) => h('rect', {
            attrs: {
                class: 'rui-chart__bar',
                x: bar.x,
                y: bar.y,
                width: bar.width,
                height: bar.height,
                rx: bar.radius,
                fill: `url(#${this.gradientId}-${seriesIndex})`,
                'data-tooltip': `${item.name} · ${this.labels[index] ?? ''}: ${formatCompactNumber(bar.value)}`,
            },
        }))));
        const svg = h('svg', {
            attrs: {
                class: 'rui-chart__svg',
                viewBox: `0 0 ${geometry.width} ${geometry.height}`,
                role: 'img',
                'aria-label': this.ariaLabel,
                preserveAspectRatio: 'xMidYMid meet',
            },
        }, [defs, ...gridNodes, ...xNodes, ...seriesNodes]);
        return h('div', { class: rootClass }, [
            legend,
            h('div', { class: 'rui-chart__canvas' }, [svg]),
        ]);
    },
};
//# sourceMappingURL=RuiBarChart.js.map