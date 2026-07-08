import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig } from '../../utils/chartTheme'
import ChartWrapper from './ChartWrapper'

export default function MotifMapChart({ positions, motifLength, sequenceLength, motif }) {
  if (!sequenceLength) return null

  const yValues = positions.map((_, i) => i + 1)

  const markerData = positions.length > 0 ? [{
    type: 'scatter',
    mode: 'markers',
    x: positions.map((p) => p + motifLength / 2),
    y: yValues,
    marker: {
      size: 12,
      color: '#f59e0b',
      symbol: 'diamond',
      line: { width: 1, color: '#92400e' },
    },
    text: positions.map((p, i) => `Occurrence ${i + 1}`),
    hovertemplate:
      `<b>${motif}</b><br>` +
      'Position: %{customdata}<br>' +
      '%{text}<extra></extra>',
    customdata: positions,
  }] : []

  const layout = {
    ...baseLayout,
    title: { text: `Motif "${motif}" — ${positions.length} occurrence(s)`, font: { size: 14, color: '#374151' } },
    xaxis: {
      title: 'Sequence Position (bp)',
      range: [0, sequenceLength],
      showgrid: true,
      gridcolor: '#e5e7eb',
    },
    yaxis: {
      title: 'Occurrence #',
      showgrid: false,
      fixedrange: true,
    },
    height: Math.max(200, positions.length * 30 + 100),
    showlegend: false,
  }

  if (positions.length === 0) {
    return (
      <div className="chart-empty">No motif positions to visualize.</div>
    )
  }

  return (
    <ChartWrapper title="Motif Position Map" exportFilename="motif-map.png">
      <Plot data={markerData} layout={layout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
    </ChartWrapper>
  )
}
