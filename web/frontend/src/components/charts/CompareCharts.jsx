import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig } from '../../utils/chartTheme'
import { getMutationPositions, getMatchPositions } from '../../utils/sequenceUtils'
import ChartWrapper from './ChartWrapper'

export default function CompareCharts({ results, seq1, seq2 }) {
  const similarity = results.similarity
  const mutations = getMutationPositions(seq1, seq2)
  const matchData = getMatchPositions(seq1, seq2)

  const gaugeData = [{
    type: 'indicator',
    mode: 'gauge+number',
    value: similarity,
    number: { suffix: '%', font: { size: 28 } },
    gauge: {
      axis: { range: [0, 100], tickwidth: 1 },
      bar: { color: similarity >= 75 ? '#10b981' : similarity >= 50 ? '#f59e0b' : '#ef4444' },
      bgcolor: '#f3f4f6',
      steps: [
        { range: [0, 50], color: '#fee2e2' },
        { range: [50, 75], color: '#fef3c7' },
        { range: [75, 100], color: '#d1fae5' },
      ],
      threshold: { line: { color: '#1e3a8a', width: 2 }, value: similarity },
    },
    title: { text: 'Similarity', font: { size: 14 } },
  }]

  const diffData = [{
    type: 'bar',
    x: ['Matches', 'Mismatches', 'Distance'],
    y: [matchData.matches, matchData.mismatches, results.distance],
    marker: { color: ['#10b981', '#ef4444', '#6366f1'] },
    text: [matchData.matches, matchData.mismatches, results.distance],
    textposition: 'outside',
    hovertemplate: '<b>%{x}</b>: %{y}<extra></extra>',
  }]

  const gaugeLayout = {
    ...baseLayout,
    height: 280,
    margin: { t: 50, r: 30, b: 20, l: 30 },
  }

  const diffLayout = {
    ...baseLayout,
    title: { text: 'Difference Breakdown', font: { size: 14, color: '#374151' } },
    yaxis: { title: 'Count' },
    showlegend: false,
    height: 280,
  }

  const mutationTrace = mutations.length > 0 ? [{
    type: 'scatter',
    mode: 'markers',
    x: mutations.map((m) => m.position),
    y: mutations.map((m) => 1),
    marker: {
      size: 10,
      color: '#ef4444',
      symbol: 'x',
    },
    text: mutations.map((m) => `${m.base1}→${m.base2}`),
    hovertemplate: 'Position %{x}<br>Mutation: %{text}<extra></extra>',
  }] : []

  const mutationLayout = {
    ...baseLayout,
    title: { text: `Mutation Positions (${mutations.length})`, font: { size: 14, color: '#374151' } },
    xaxis: { title: 'Position (0-indexed)' },
    yaxis: { showticklabels: false, range: [0.5, 1.5], fixedrange: true },
    height: 180,
    showlegend: false,
  }

  return (
    <div>
      <div className="chart-grid">
        <ChartWrapper title="Similarity Gauge" exportFilename="similarity-gauge.png">
          <Plot data={gaugeData} layout={gaugeLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
        </ChartWrapper>
        <ChartWrapper title="Difference Chart" exportFilename="difference-chart.png">
          <Plot data={diffData} layout={diffLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
        </ChartWrapper>
      </div>
      {mutations.length > 0 && (
        <ChartWrapper title="Mutation Map" exportFilename="mutation-map.png">
          <Plot data={mutationTrace} layout={mutationLayout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
        </ChartWrapper>
      )}
    </div>
  )
}
