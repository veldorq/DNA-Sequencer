import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig } from '../../utils/chartTheme'
import ChartWrapper from './ChartWrapper'

export default function GCATCharts({ stats }) {
  const gc = stats.gc_content
  const at = stats.at_content

  const donutData = [{
    type: 'pie',
    labels: ['GC', 'AT'],
    values: [gc, at],
    marker: { colors: ['#1565c0', '#c62828'] },
    textinfo: 'label+percent',
    hovertemplate: '<b>%{label}</b>: %{value:.1f}%<extra></extra>',
    hole: 0.55,
  }]

  const barData = [{
    type: 'bar',
    orientation: 'h',
    y: ['GC Content', 'AT Content'],
    x: [gc, at],
    marker: { color: ['#1565c0', '#c62828'] },
    text: [`${gc.toFixed(1)}%`, `${at.toFixed(1)}%`],
    textposition: 'outside',
    hovertemplate: '<b>%{y}</b>: %{x:.1f}%<extra></extra>',
  }]

  const donutLayout = {
    ...baseLayout,
    title: { text: 'GC vs AT', font: { size: 14, color: '#374151' } },
    showlegend: true,
    legend: { orientation: 'h', y: -0.05 },
    height: 300,
    annotations: [{
      text: `${gc.toFixed(1)}%<br>GC`,
      showarrow: false,
      font: { size: 14, color: '#374151' },
    }],
  }

  const barLayout = {
    ...baseLayout,
    title: { text: 'Content Comparison', font: { size: 14, color: '#374151' } },
    xaxis: { title: 'Percentage (%)', range: [0, 100], fixedrange: true },
    yaxis: { fixedrange: true },
    showlegend: false,
    height: 300,
    margin: { ...baseLayout.margin, l: 100 },
  }

  return (
    <div className="chart-grid">
      <ChartWrapper title="Donut Chart" exportFilename="gc-at-donut.png">
        <Plot data={donutData} layout={donutLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
      </ChartWrapper>
      <ChartWrapper title="Horizontal Bar" exportFilename="gc-at-bar.png">
        <Plot data={barData} layout={barLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
      </ChartWrapper>
    </div>
  )
}
