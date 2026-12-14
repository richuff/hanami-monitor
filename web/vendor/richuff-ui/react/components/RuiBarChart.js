import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef } from 'react';
import { cn } from '../../core/dom.js';
import { buildCartesianGeometry, resolveChartColor } from '../../core/chart.js';
import { bindChartInteraction } from '../../core/chartInteraction.js';
import { CartesianChartSvg, ChartEmpty, ChartLegend, useChartWidth } from './chartKit.js';
export function RuiBarChart({ labels, series, height = 210, showLegend = true, showGrid = true, yTicks = 4, ariaLabel = '柱状图', className = '', }) {
    const gradientId = `rui-bar-${useId().replace(/:/g, '')}`;
    const rootRef = useRef(null);
    const width = useChartWidth(rootRef);
    const rootClass = cn('rui-chart', 'rui-chart--bar', className);
    useEffect(() => {
        const el = rootRef.current;
        if (!el)
            return undefined;
        return bindChartInteraction(el);
    }, []);
    if (labels.length === 0 || series.length === 0) {
        return (_jsx("div", { ref: rootRef, className: rootClass, children: _jsx(ChartEmpty, {}) }));
    }
    const geometry = buildCartesianGeometry(labels, series, {
        width,
        mode: 'bar',
        height,
        yTicks,
    });
    return (_jsxs("div", { ref: rootRef, className: rootClass, children: [showLegend ? (_jsx(ChartLegend, { variant: "bar", entries: series.map((item, index) => ({
                    label: item.name,
                    color: resolveChartColor(index, item.color),
                })) })) : null, _jsx("div", { className: "rui-chart__canvas", children: _jsx(CartesianChartSvg, { geometry: geometry, labels: labels, kind: "bar", showGrid: showGrid, ariaLabel: ariaLabel, gradientId: gradientId }) })] }));
}
//# sourceMappingURL=RuiBarChart.js.map