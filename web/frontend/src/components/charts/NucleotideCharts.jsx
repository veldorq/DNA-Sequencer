import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig, nucleotideBarData } from '../../utils/chartTheme'
import ChartWrapper from './ChartWrapper'

export default function NucleotideCharts({ stats, onExportCsv }) {
  const { labels, counts, percentages, colors } = nucleotideBarData(stats)

  const barData = [{
    type: 'bar',
    x: labels,
    y: counts,
    marker: { color: colors, line: { width: 0 } },
    text: counts.map((c, i) => `${c} (${percentages[i]}%)`),
    textposition: 'outside',
    hovertemplate: '<b>%{x}</b><br>Count: %{y}<br>Percent: %{text}<extra></extra>',
  }]

  const pieData = [{
    type: 'pie',
    labels,
    values: counts,
    marker: { colors },
    textinfo: 'label+percent',
    textposition: 'inside',
    hovertemplate: '<b>%{label}</b><br>Count: %{value}<br>%{percent}<extra></extra>',
    hole: 0,
  }]

  const barLayout = {
    ...baseLayout,
    title: { text: 'Nucleotide Counts', font: { size: 14, color: '#374151' } },
    xaxis: { title: 'Nucleotide', fixedrange: true },
    yaxis: { title: 'Count', fixedrange: true },
    showlegend: false,
    height: 320,
  }

  const pieLayout = {
    ...baseLayout,
    title: { text: 'Composition (%)', font: { size: 14, color: '#374151' } },
    showlegend: true,
    legend: { orientation: 'h', y: -0.1 },
    height: 320,
  }

  return (
    <div className="chart-grid">
      <ChartWrapper title="Bar Chart" exportFilename="nucleotide-bar.png" onExportCsv={onExportCsv}>
        <Plot data={barData} layout={barLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
      </ChartWrapper>
      <ChartWrapper title="Pie Chart" exportFilename="nucleotide-pie.png">
        <Plot data={pieData} layout={pieLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
      </ChartWrapper>
    </div>
  )
}
