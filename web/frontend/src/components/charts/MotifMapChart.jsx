import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig, chartAnimation } from '../../utils/chartTheme'
import ChartWrapper from './ChartWrapper'

const CATEGORY_COLORS = {
  promoter: '#E74C3C',
  regulatory: '#9B59B6',
  restriction: '#F59E0B',
  coding: '#F1C40F',
}

export default function MotifMapChart({ motifs, sequenceLength, onMotifClick }) {
  if (!sequenceLength) return null

  if (!motifs?.length) {
    return <div className="chart-empty">No known motifs detected. Use Motif Search for custom patterns.</div>
  }

  const shapes = motifs.map((m) => ({
    type: 'rect',
    xref: 'x',
    yref: 'paper',
    x0: m.start,
    x1: m.end,
    y0: 0.15,
    y1: 0.85,
    fillcolor: CATEGORY_COLORS[m.category] || '#6366F1',
    opacity: 0.75,
    line: { width: 1, color: CATEGORY_COLORS[m.category] || '#6366F1' },
  }))

  const markers = motifs.map((m) => ({
    type: 'scatter',
    mode: 'markers+text',
    x: [(m.start + m.end) / 2],
    y: [0.5],
    text: [m.name],
    textposition: 'top center',
    textfont: { size: 9, color: '#374151' },
    marker: { size: 8, color: CATEGORY_COLORS[m.category], symbol: 'diamond' },
    hovertemplate:
      `<b>${m.name}</b><br>Position: ${m.start}–${m.end}<br>Category: ${m.category}<br>Confidence: ${m.confidence || 85}%<extra></extra>`,
    showlegend: false,
  }))

  const layout = {
    ...baseLayout,
    title: { text: `Motif Location Map (${motifs.length} found)`, font: { size: 14 } },
    xaxis: {
      title: 'Sequence Position (bp)',
      range: [0, sequenceLength],
      showgrid: true,
      gridcolor: '#E5E7EB',
    },
    yaxis: { showticklabels: false, range: [0, 1], fixedrange: true },
    shapes,
    height: 220,
    showlegend: false,
    ...chartAnimation,
  }

  const legend = Object.entries(CATEGORY_COLORS)

  return (
    <ChartWrapper title="Motif Map" exportFilename="motif-map.png">
      <div className="motif-legend">
        {legend.map(([cat, color]) => (
          <span key={cat} className="motif-legend-item">
            <span className="motif-legend-dot" style={{ background: color }} />
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </span>
        ))}
      </div>
      <Plot data={markers} layout={layout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
    </ChartWrapper>
  )
}
