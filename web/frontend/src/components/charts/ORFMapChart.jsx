import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig } from '../../utils/chartTheme'
import ChartWrapper from './ChartWrapper'

const ORF_COLORS = ['#10b981', '#0ea5e9', '#6366f1', '#ec4899', '#f59e0b', '#14b8a6', '#8b5cf6']

export default function ORFMapChart({ orfs, sequenceLength }) {
  if (!orfs.length || !sequenceLength) return null

  const shapes = orfs.map((orf, i) => ({
    type: 'rect',
    xref: 'x',
    yref: 'y',
    x0: orf.start,
    x1: orf.end,
    y0: 0.2,
    y1: 0.8,
    fillcolor: ORF_COLORS[i % ORF_COLORS.length],
    opacity: 0.75,
    line: { width: 1, color: ORF_COLORS[i % ORF_COLORS.length] },
  }))

  const annotations = orfs.map((orf, i) => ({
    x: (orf.start + orf.end) / 2,
    y: 0.5,
    text: `ORF ${orf.id}`,
    showarrow: false,
    font: { size: 10, color: 'white' },
    xref: 'x',
    yref: 'y',
  }))

  const hoverTraces = orfs.map((orf, i) => ({
    type: 'scatter',
    mode: 'markers',
    x: [(orf.start + orf.end) / 2],
    y: [0.5],
    marker: { size: 0.1, color: 'transparent' },
    hovertemplate:
      `<b>ORF ${orf.id}</b><br>` +
      `Start: ${orf.start}<br>` +
      `End: ${orf.end}<br>` +
      `Length: ${orf.length} bp<extra></extra>`,
    showlegend: false,
  }))

  const layout = {
    ...baseLayout,
    title: { text: 'Genome Map — ORF Positions', font: { size: 14, color: '#374151' } },
    xaxis: {
      title: 'Position (bp)',
      range: [0, sequenceLength],
      showgrid: true,
      gridcolor: '#e5e7eb',
    },
    yaxis: {
      showticklabels: false,
      range: [0, 1],
      showgrid: false,
      fixedrange: true,
    },
    shapes,
    annotations,
    height: 200,
    margin: { t: 50, r: 20, b: 50, l: 40 },
    hovermode: 'closest',
  }

  return (
    <ChartWrapper title="ORF Genome Map" exportFilename="orf-map.png">
      <Plot
        data={hoverTraces}
        layout={layout}
        config={baseConfig}
        useResizeHandler
        style={{ width: '100%' }}
      />
    </ChartWrapper>
  )
}
