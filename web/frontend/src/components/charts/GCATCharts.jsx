import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig, GC_COLOR, AT_COLOR, chartAnimation, getGcLabel } from '../../utils/chartTheme'
import { getDinucleotideFreq } from '../../utils/sequenceAnalysis'
import ChartWrapper from './ChartWrapper'

export default function GCATCharts({ stats, sequence }) {
  const gc = stats.gc_content
  const at = stats.at_content
  const label = getGcLabel(gc)

  const gaugeData = [{
    type: 'indicator',
    mode: 'gauge+number',
    value: gc,
    number: { suffix: '%', font: { size: 24, color: GC_COLOR } },
    title: { text: `GC Content (${label})`, font: { size: 13 } },
    gauge: {
      axis: { range: [0, 100], tickwidth: 1 },
      bar: { color: GC_COLOR },
      bgcolor: '#F3F4F6',
      threshold: { line: { color: '#6366F1', width: 3 }, value: 50 },
      steps: [
        { range: [0, 35], color: '#FEE2E2' },
        { range: [35, 65], color: '#D1FAE5' },
        { range: [65, 100], color: '#DBEAFE' },
      ],
    },
  }]

  const stackedData = [{
    type: 'bar',
    orientation: 'h',
    y: ['Composition'],
    x: [gc],
    name: 'GC',
    marker: { color: GC_COLOR },
    text: [`GC: ${gc.toFixed(1)}%`],
    textposition: 'inside',
    hovertemplate: 'GC: %{x:.1f}%<extra></extra>',
  }, {
    type: 'bar',
    orientation: 'h',
    y: ['Composition'],
    x: [at],
    name: 'AT',
    marker: { color: AT_COLOR },
    text: [`AT: ${at.toFixed(1)}%`],
    textposition: 'inside',
    hovertemplate: 'AT: %{x:.1f}%<extra></extra>',
  }]

  const gaugeLayout = {
    ...baseLayout,
    height: 280,
    margin: { t: 50, r: 30, b: 20, l: 30 },
    ...chartAnimation,
  }

  const stackedLayout = {
    ...baseLayout,
    title: { text: 'GC vs AT Stacked Bar', font: { size: 14 } },
    barmode: 'stack',
    xaxis: { range: [0, 100], title: '%' },
    showlegend: true,
    legend: { orientation: 'h', y: -0.15 },
    height: 200,
    shapes: [{
      type: 'line', x0: 50, x1: 50, y0: -0.5, y1: 0.5,
      xref: 'x', yref: 'y', line: { color: '#6366F1', width: 2, dash: 'dash' },
    }],
    annotations: [{ x: 50, y: 0.6, text: '50% equilibrium', showarrow: false, font: { size: 10, color: '#6366F1' } }],
    ...chartAnimation,
  }

  const radarData = sequence ? buildDinucleotideRadar(sequence) : null

  return (
    <div>
      <div className="chart-grid">
        <ChartWrapper title="GC Gauge" exportFilename="gc-gauge.png">
          <Plot data={gaugeData} layout={gaugeLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
        </ChartWrapper>
        <ChartWrapper title="Stacked Bar" exportFilename="gc-at-stacked.png">
          <Plot data={stackedData} layout={stackedLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
        </ChartWrapper>
      </div>
      {radarData && (
        <ChartWrapper title="Dinucleotide Frequencies" exportFilename="dinucleotide-radar.png">
          <Plot data={radarData.traces} layout={radarData.layout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
        </ChartWrapper>
      )}
    </div>
  )
}

function buildDinucleotideRadar(sequence) {
  const freq = getDinucleotideFreq(sequence)
  const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 8)
  if (!top.length) return null
  const labels = top.map(([k]) => k)
  const values = top.map(([, v]) => v)
  return {
    traces: [{
      type: 'scatterpolar',
      r: values,
      theta: labels,
      fill: 'toself',
      marker: { color: '#6366F1' },
      name: 'Dinucleotide',
    }],
    layout: {
      ...baseLayout,
      polar: { radialaxis: { visible: true } },
      height: 320,
      title: { text: 'Top Dinucleotide Frequencies', font: { size: 14 } },
      showlegend: false,
    },
  }
}
