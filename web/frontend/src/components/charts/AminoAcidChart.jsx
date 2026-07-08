import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig, CHART_COLORS } from '../../utils/chartTheme'
import { getAminoAcidFrequency } from '../../utils/sequenceUtils'
import ChartWrapper from './ChartWrapper'

const AA_NAMES = {
  A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu',
  G: 'Gly', H: 'His', I: 'Ile', L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe',
  P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val', X: 'Xaa',
}

export default function AminoAcidChart({ protein }) {
  const freq = getAminoAcidFrequency(protein)
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1])

  if (sorted.length === 0) return null

  const data = [{
    type: 'bar',
    x: sorted.map(([aa]) => `${aa} (${AA_NAMES[aa] || aa})`),
    y: sorted.map(([, count]) => count),
    marker: { color: CHART_COLORS[2] },
    text: sorted.map(([, count]) => count),
    textposition: 'outside',
    hovertemplate: '<b>%{x}</b><br>Count: %{y}<extra></extra>',
  }]

  const layout = {
    ...baseLayout,
    title: { text: 'Amino Acid Frequency', font: { size: 14, color: '#374151' } },
    xaxis: { title: 'Amino Acid', tickangle: -45 },
    yaxis: { title: 'Count' },
    showlegend: false,
    height: 350,
  }

  return (
    <ChartWrapper title="Protein Composition" exportFilename="amino-acid-freq.png">
      <Plot data={data} layout={layout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
    </ChartWrapper>
  )
}
