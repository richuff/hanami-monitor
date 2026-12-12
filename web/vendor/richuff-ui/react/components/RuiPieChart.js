import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import { cn } from '../../core/dom.js';
import { buildPieGeometry, formatCompactNumber, formatPercent } from '../../core/chart.js';
import { bindChartInteraction } from '../../core/chartInteraction.js';
import { ChartEmpty, ChartLegend, PieChartSvg } from './chartKit.js';
export function RuiPieChart({ data, height = 280, donut = false, innerRadius = 0.62, showLegend = true, showPercent = true, centerLabel = '', centerValue = '', ariaLabel = '饼图', className = '', }) {
    const rootClass = cn('rui-chart', 'rui-chart--pie', className);
    const rootRef = useRef(null);
    useEffect(() => {
        const el = rootRef.current;
        if (!el)
            return undefined;
        return bindChartInteraction(el);
    }, []);
    if (data.length === 0) {
        return (_jsx("div", { ref: rootRef, className: rootClass, children: _jsx(ChartEmpty, {}) }));
    }
    const geometry = buildPieGeometry(data, { width: height, height, donut, innerRadius });
    return (_jsxs("div", { ref: rootRef, className: rootClass, children: [_jsx("div", { className: "rui-chart__canvas", children: _jsx(PieChartSvg, { geometry: geometry, ariaLabel: ariaLabel, centerLabel: centerLabel, centerValue: centerValue }) }), showLegend ? (_jsx(ChartLegend, { variant: "pie", entries: geometry.slices.map((slice) => ({
                    label: slice.name,
                    color: slice.color,
                    value: formatCompactNumber(slice.value),
                    percent: showPercent ? formatPercent(slice.percent) : '',
                })) })) : null] }));
}
//# sourceMappingURL=RuiPieChart.js.map