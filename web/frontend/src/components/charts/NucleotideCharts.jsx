import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig, nucleotideBarData, chartAnimation } from '../../utils/chartTheme'
import ChartWrapper from './ChartWrapper'

export default function NucleotideCharts({ stats, onExportCsv }) {
  const { labels, counts, percentages, colors } = nucleotideBarData(stats)
  const total = stats.length || 1

  const barData = [{
    type: 'bar',
    orientation: 'h',
    y: labels,
    x: counts,
    marker: { color: colors, line: { width: 0 } },
    text: counts.map((c, i) => `${percentages[i]}%`),
    textposition: 'outside',
    hovertemplate: '<b>%{y}</b>: %{x} bases (%{text})<extra></extra>',
  }]

  const donutData = [{
    type: 'pie',
    labels,
    values: counts,
    marker: { colors },
    textinfo: 'label+percent',
    textposition: 'inside',
    hole: 0.45,
    hovertemplate: '<b>%{label}</b>: %{value} bases<br>%{percent}<extra></extra>',
  }]

  const barLayout = {
    ...baseLayout,
    title: { text: 'Nucleotide Composition', font: { size: 14, color: '#0F172A' } },
    xaxis: { title: 'Count', fixedrange: true },
    yaxis: { fixedrange: true },
    showlegend: false,
    height: 300,
    ...chartAnimation,
  }

  const donutLayout = {
    ...baseLayout,
    title: { text: 'Distribution (%)', font: { size: 14, color: '#0F172A' } },
    showlegend: true,
    legend: { orientation: 'h', y: -0.12 },
    height: 300,
    annotations: [{ text: `${total} bp`, showarrow: false, font: { size: 12, color: '#6B7280' } }],
    ...chartAnimation,
  }

  return (
    <div className="chart-grid">
      <ChartWrapper title="Horizontal Bar" exportFilename="nucleotide-bar.png" onExportCsv={onExportCsv}>
        <Plot data={barData} layout={barLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
      </ChartWrapper>
      <ChartWrapper title="Donut Chart" exportFilename="nucleotide-donut.png">
        <Plot data={donutData} layout={donutLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
      </ChartWrapper>
    </div>
  )
}
