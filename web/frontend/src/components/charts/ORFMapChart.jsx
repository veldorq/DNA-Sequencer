import React, { useState } from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig, chartAnimation } from '../../utils/chartTheme'
import { FORWARD_FRAME_COLORS, REVERSE_FRAME_COLORS } from '../../utils/sequenceAnalysis'
import ChartWrapper from './ChartWrapper'

const FRAME_LABELS = ['+1', '+2', '+3', '−1', '−2', '−3']

export default function ORFMapChart({ orfData, sequenceLength, onOrfClick, minLength = 100 }) {
  const [zoomRange, setZoomRange] = useState(null)

  if (!sequenceLength) return null

  const forward = orfData?.forward || []
  const reverse = orfData?.reverse || []
  const allOrfs = [...forward, ...reverse]

  if (!allOrfs.length) {
    return <div className="chart-empty">No ORFs ≥ {minLength} bp detected in any reading frame.</div>
  }

  const shapes = []
  const hoverTraces = []
  const annotations = []

  forward.forEach((orf) => {
    const frameIdx = (orf.frame || 1) - 1
    const y = 5 - frameIdx
  const color = FORWARD_FRAME_COLORS[frameIdx]
    shapes.push({
      type: 'rect', xref: 'x', yref: 'y',
      x0: orf.start, x1: orf.end, y0: y - 0.35, y1: y + 0.35,
      fillcolor: color, opacity: 0.8, line: { width: 1, color },
    })
    if (orf.length > 30) {
      annotations.push({
        x: (orf.start + orf.end) / 2, y,
        text: `${orf.length}bp`, showarrow: false,
        font: { size: 9, color: 'white' }, xref: 'x', yref: 'y',
      })
    }
    hoverTraces.push({
      type: 'scatter', mode: 'markers',
      x: [(orf.start + orf.end) / 2], y: [y],
      marker: { size: 0.1, color: 'transparent' },
      hovertemplate:
        `<b>ORF +${orf.frame || 1}</b><br>Start: ${orf.start}<br>End: ${orf.end}<br>Length: ${orf.length} bp<extra></extra>`,
      showlegend: false,
    })
  })

  reverse.forEach((orf) => {
    const frameIdx = (orf.frame || 1) - 1
    const y = 2 - frameIdx
    const color = REVERSE_FRAME_COLORS[frameIdx]
    const x0 = orf.displayStart ?? orf.start
    const x1 = orf.displayEnd ?? orf.end
    shapes.push({
      type: 'rect', xref: 'x', yref: 'y',
      x0, x1, y0: y - 0.35, y1: y + 0.35,
      fillcolor: color, opacity: 0.8, line: { width: 1, color },
    })
    hoverTraces.push({
      type: 'scatter', mode: 'markers',
      x: [(x0 + x1) / 2], y: [y],
      marker: { size: 0.1, color: 'transparent' },
      hovertemplate:
        `<b>ORF −${orf.frame || 1}</b><br>Start: ${x0}<br>End: ${x1}<br>Length: ${orf.length} bp<extra></extra>`,
      showlegend: false,
    })
  })

  const xRange = zoomRange || [0, sequenceLength]

  const layout = {
    ...baseLayout,
    title: { text: '6-Frame ORF Genome Map', font: { size: 14, color: '#0F172A' } },
    xaxis: {
      title: 'Genomic Position (bp)',
      range: xRange,
      showgrid: true,
      gridcolor: '#E5E7EB',
    },
    yaxis: {
      tickvals: [5, 4, 3, 2, 1, 0],
      ticktext: FRAME_LABELS,
      range: [-0.5, 5.5],
      showgrid: false,
      fixedrange: true,
    },
    shapes,
    annotations,
    height: 280,
    margin: { t: 50, r: 20, b: 50, l: 50 },
    hovermode: 'closest',
    ...chartAnimation,
  }

  return (
    <ChartWrapper title="ORF Genome Map (6 Frames)" exportFilename="orf-genome-map.png">
      <div className="orf-map-controls">
        <label>
          Zoom:
          <input
            type="range"
            min={0}
            max={100}
            value={zoomRange ? (zoomRange[1] / sequenceLength) * 100 : 100}
            onChange={(e) => {
              const pct = Number(e.target.value) / 100
              setZoomRange(pct >= 1 ? null : [0, Math.round(sequenceLength * pct)])
            }}
          />
        </label>
        <span className="orf-map-legend">
          <span style={{ color: FORWARD_FRAME_COLORS[0] }}>■</span> Forward
          <span style={{ color: REVERSE_FRAME_COLORS[0] }}>■</span> Reverse
        </span>
      </div>
      <Plot data={hoverTraces} layout={layout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
    </ChartWrapper>
  )
}
