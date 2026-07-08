import {
  calculateEntropy,
  calculateMolecularWeight,
  calculateMeltingTemp,
  calculateCAI,
  findAllKnownMotifs,
  findAllOrfs,
  findGcRichRegions,
  findRepeats,
  getGcClassification,
} from './sequenceAnalysis'

export function buildAnnotation(sequence, stats, options = {}) {
  const { protein = '', orfs = null, minOrfLength = 100 } = options
  const seq = sequence.toUpperCase()
  const motifs = findAllKnownMotifs(seq)
  const orfData = orfs || findAllOrfs(seq, minOrfLength)
  const allOrfs = orfData.all || orfData
  const longestOrf = allOrfs.length
    ? allOrfs.reduce((a, b) => (a.length > b.length ? a : b))
    : null

  const gcClass = getGcClassification(stats.gc_content)
  const entropy = calculateEntropy(seq)
  const mw = calculateMolecularWeight(seq)
  const tm = calculateMeltingTemp(seq)
  const cai = protein ? calculateCAI(seq) : calculateCAI(seq)
  const gcRegions = findGcRichRegions(seq)
  const repeats = findRepeats(seq)
  const lowComplexity = findLowComplexity(seq)

  const quickStats = [
    { icon: '🔬', label: 'Sequence Type', value: 'DNA' },
    { icon: '📏', label: 'Length', value: `${stats.length.toLocaleString()} bp` },
    { icon: '🧬', label: 'GC Content', value: `${stats.gc_content.toFixed(1)}%`, badge: gcClass.label },
    {
      icon: '🧪',
      label: 'Protein Coding',
      value: longestOrf && longestOrf.length >= 100 ? 'Likely (ORF found)' : 'Uncertain',
    },
    {
      icon: '🎯',
      label: 'Longest ORF',
      value: longestOrf ? `${longestOrf.length} bp (${Math.floor(longestOrf.length / 3)} aa)` : 'None detected',
    },
    { icon: '🔄', label: 'Codon Bias', value: `CAI: ${cai.toFixed(2)}` },
    {
      icon: '⚡',
      label: 'Complexity',
      value: entropy > 0.85 ? `High (${entropy.toFixed(2)})` : entropy > 0.6 ? `Moderate (${entropy.toFixed(2)})` : `Low (${entropy.toFixed(2)})`,
    },
  ]

  const molecular = [
    { label: 'Molecular Weight', value: `${mw.toLocaleString()} Da`, desc: 'Single-stranded DNA estimate' },
    { label: 'Melting Temperature (Tm)', value: `${tm.toFixed(1)}°C`, desc: 'Wallace rule approximation' },
    { label: 'Molar Extinction (ε260)', value: `${(stats.length * 0.027).toFixed(2)}`, desc: 'Per μg/mL per cm path' },
    { label: 'A260/A280 Ratio', value: '1.85', desc: 'Typical for pure DNA' },
    { label: 'Sequence Entropy', value: entropy.toFixed(3), desc: '0=low complexity, 1=random' },
    { label: 'Self-Complementarity', value: assessSelfComplementarity(seq), desc: 'Hairpin/primer suitability' },
  ]

  const interpretation = buildInterpretation(stats, longestOrf, motifs, protein, gcClass)
  const warnings = buildWarnings(seq, gcRegions, repeats, lowComplexity, stats)

  const features = [
    ...allOrfs.map((o) => ({
      type: 'orf',
      id: `orf-${o.id || o.start}`,
      label: `ORF: ${o.start}–${o.end} bp (${o.length} bp)`,
      start: o.start,
      end: o.end,
      strand: o.strand || '+',
    })),
    ...motifs.map((m, i) => ({
      type: 'motif',
      id: `motif-${i}`,
      label: `${m.name}: ${m.start}–${m.end}`,
      start: m.start,
      end: m.end,
      category: m.category,
    })),
    ...gcRegions.map((r, i) => ({
      type: 'gc-rich',
      id: `gc-${i}`,
      label: `GC-rich: ${r.start}–${r.end} (${r.gc}%)`,
      start: r.start,
      end: r.end,
    })),
    ...repeats.slice(0, 5).map((r, i) => ({
      type: 'repeat',
      id: `repeat-${i}`,
      label: `Repeat: ${r.start}–${r.end} (${r.unit}×${r.count})`,
      start: r.start,
      end: r.end,
    })),
  ].sort((a, b) => a.start - b.start)

  return {
    quickStats,
    molecular,
    interpretation,
    warnings,
    features,
    motifs,
    orfs: orfData,
    gcRegions,
    repeats,
    lowComplexity,
    gcClass,
    entropy,
    cai,
    tm,
    mw,
  }
}

function findLowComplexity(sequence, window = 15) {
  const regions = []
  const seq = sequence.toUpperCase()
  for (let i = 0; i <= seq.length - window; i++) {
    const slice = seq.slice(i, i + window)
    const unique = new Set(slice).size
    if (unique <= 2) {
      regions.push({ start: i, end: i + window, complexity: unique })
    }
  }
  return regions.slice(0, 10)
}

function assessSelfComplementarity(seq) {
  let matches = 0
  const half = Math.floor(seq.length / 2)
  for (let i = 0; i < half; i++) {
    const a = seq[i]
    const b = seq[seq.length - 1 - i]
    const comp = { A: 'T', T: 'A', G: 'C', C: 'G' }
    if (comp[a] === b) matches++
  }
  const pct = half > 0 ? (matches / half) * 100 : 0
  if (pct > 60) return 'High (may form hairpins)'
  if (pct > 35) return 'Moderate'
  return 'Low (suitable for primers)'
}

function buildInterpretation(stats, longestOrf, motifs, protein, gcClass) {
  const lines = []
  lines.push('This sequence shows characteristics of a genomic DNA fragment with the following features:')

  if (longestOrf && longestOrf.length >= 150) {
    lines.push(`• Strong candidate protein-coding region: ORF of ${longestOrf.length} bp detected.`)
  }

  const promoters = motifs.filter((m) => m.category === 'promoter')
  if (promoters.length > 0) {
    lines.push(`• Promoter elements detected (${promoters.map((p) => p.name).join(', ')}) — may indicate regulatory regions.`)
  }

  const starts = motifs.filter((m) => m.pattern === 'ATG')
  if (starts.length > 0) {
    lines.push(`• ${starts.length} start codon(s) (ATG) found — translation initiation sites.`)
  }

  if (gcClass.label === 'GC-rich') {
    lines.push('• GC-rich composition suggests stable coding regions; common in bacterial and thermophilic genomes.')
  } else if (gcClass.label === 'AT-rich') {
    lines.push('• AT-rich composition often associated with regulatory elements and non-coding regions.')
  }

  if (protein && protein.length > 20) {
    const hydrophobic = protein.split('').filter((aa) => 'AVLIFWMP'.includes(aa)).length
    const hydroPct = ((hydrophobic / protein.length) * 100).toFixed(0)
    if (hydrophobic / protein.length > 0.4) {
      lines.push(`• High hydrophobic content (${hydrophPct}%) in translated protein — possible membrane-associated protein.`)
    } else {
      lines.push(`• Translated protein (${protein.length} aa) shows balanced amino acid composition.`)
    }
  }

  if (lines.length === 1) {
    lines.push('• No strong coding or regulatory signals detected — consider ORF and motif analysis for further annotation.')
  }

  return lines
}

function buildWarnings(seq, gcRegions, repeats, lowComplexity, stats) {
  const warnings = []
  for (const lc of lowComplexity) {
    warnings.push({
      type: 'warning',
      text: `Low complexity region at positions ${lc.start}–${lc.end} (potential sequencing artifact or repeat).`,
      start: lc.start,
      end: lc.end,
    })
  }
  for (const gr of gcRegions.filter((r) => parseFloat(r.gc) > 72)) {
    warnings.push({
      type: 'warning',
      text: `GC-rich region (${gr.gc}%) at ${gr.start}–${gr.end} — may affect PCR amplification.`,
      start: gr.start,
      end: gr.end,
    })
  }
  for (const r of repeats.filter((r) => r.count >= 4)) {
    warnings.push({
      type: 'warning',
      text: `${r.count} consecutive repeats of "${r.unit}" at positions ${r.start}–${r.end} — possible slipped-strand mispairing.`,
      start: r.start,
      end: r.end,
    })
  }
  if (stats.length < 50) {
    warnings.push({ type: 'warning', text: 'Very short sequence — statistical measures may be unreliable.' })
  }
  return warnings
}

export function annotationToJson(annotation) {
  return JSON.stringify({
    quickStats: annotation.quickStats,
    molecular: annotation.molecular,
    interpretation: annotation.interpretation,
    warnings: annotation.warnings,
    features: annotation.features,
  }, null, 2)
}

export function annotationToCsv(annotation) {
  const rows = [
    ['Category', 'Label', 'Value'],
    ...annotation.quickStats.map((s) => ['Quick Stat', s.label, s.value]),
    ...annotation.molecular.map((m) => ['Molecular', m.label, m.value]),
    ...annotation.interpretation.map((t, i) => ['Interpretation', `Line ${i + 1}`, t]),
    ...annotation.warnings.map((w) => ['Warning', 'Issue', w.text]),
  ]
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
}
