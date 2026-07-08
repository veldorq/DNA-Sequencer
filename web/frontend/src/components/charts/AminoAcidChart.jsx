import React from 'react'
import Plot from './Plot'
import { baseLayout, baseConfig, chartAnimation } from '../../utils/chartTheme'
import { getAminoAcidFrequency } from '../../utils/sequenceUtils'
import { getAminoAcidProperty, AA_PROPERTY_COLORS, AA_EXPECTED_FREQ } from '../../utils/sequenceAnalysis'
import ChartWrapper from './ChartWrapper'

const AA_NAMES = {
  A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu',
  G: 'Gly', H: 'His', I: 'Ile', L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe',
  P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val',
}

export default function AminoAcidChart({ protein }) {
  const freq = getAminoAcidFrequency(protein)
  const total = protein.replace(/\*/g, '').length || 1
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1])

  if (sorted.length === 0) return null

  const colors = sorted.map(([aa]) => AA_PROPERTY_COLORS[getAminoAcidProperty(aa)])

  const data = [{
    type: 'bar',
    x: sorted.map(([aa]) => `${aa} (${AA_NAMES[aa] || aa})`),
    y: sorted.map(([, count]) => (count / total) * 100),
    marker: { color: colors },
    text: sorted.map(([aa, count]) => {
      const pct = ((count / total) * 100).toFixed(1)
      const exp = AA_EXPECTED_FREQ[aa]
      return exp ? `${pct}% (exp: ${exp}%)` : `${pct}%`
    }),
    textposition: 'outside',
    hovertemplate: '<b>%{x}</b><br>%{text}<extra></extra>',
  }]

  const layout = {
    ...baseLayout,
    title: { text: 'Amino Acid Frequency (by Hydrophobicity)', font: { size: 14 } },
    xaxis: { title: 'Amino Acid', tickangle: -45 },
    yaxis: { title: 'Frequency (%)' },
    showlegend: false,
    height: 380,
    shapes: sorted.map(([aa], i) => {
      const exp = AA_EXPECTED_FREQ[aa]
      if (!exp) return null
      return {
        type: 'line',
        x0: i - 0.4, x1: i + 0.4,
        y0: exp, y1: exp,
        line: { color: '#9CA3AF', width: 1, dash: 'dot' },
      }
    }).filter(Boolean),
    annotations: [{
      x: 1, y: 1.05, xref: 'paper', yref: 'paper',
      text: '● Hydrophobic  ● Polar  ● Charged  ··· Expected avg',
      showarrow: false, font: { size: 10, color: '#6B7280' },
    }],
    ...chartAnimation,
  }

  const legendItems = [
    { label: 'Hydrophobic', color: AA_PROPERTY_COLORS.hydrophobic },
    { label: 'Polar', color: AA_PROPERTY_COLORS.polar },
    { label: 'Charged', color: AA_PROPERTY_COLORS.charged },
  ]

  return (
    <ChartWrapper title="Amino Acid Composition" exportFilename="amino-acid-freq.png">
      <div className="aa-legend">
        {legendItems.map((l) => (
          <span key={l.label} className="aa-legend-item">
            <span className="aa-legend-dot" style={{ background: l.color }} />{l.label}
          </span>
        ))}
      </div>
      <Plot data={data} layout={layout} config={baseConfig} useResizeHandler style={{ width: '100%' }} />
    </ChartWrapper>
  )
}
