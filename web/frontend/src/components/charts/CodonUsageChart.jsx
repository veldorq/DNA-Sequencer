import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig, CHART_COLORS } from '../../utils/chartTheme'
import { getCodonUsage, getTopCodons } from '../../utils/sequenceUtils'
import ChartWrapper from './ChartWrapper'

export default function CodonUsageChart({ sequence, frame = 0 }) {
  const usage = getCodonUsage(sequence, frame)
  const top = getTopCodons(usage, 10)

  if (top.length === 0) return null

  const data = [{
    type: 'bar',
    x: top.map((t) => t.codon),
    y: top.map((t) => t.count),
    marker: { color: CHART_COLORS[0] },
    text: top.map((t) => t.count),
    textposition: 'outside',
    hovertemplate: '<b>%{x}</b><br>Frequency: %{y}<extra></extra>',
  }]

  const layout = {
    ...baseLayout,
    title: { text: 'Top 10 Codons by Frequency', font: { size: 14, color: '#374151' } },
    xaxis: { title: 'Codon', tickangle: -45 },
    yaxis: { title: 'Count' },
    showlegend: false,
    height: 350,
  }

  return (
    <ChartWrapper title="Codon Usage" exportFilename="codon-usage.png">
      <Plot data={data} layout={layout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
    </ChartWrapper>
  )
}
