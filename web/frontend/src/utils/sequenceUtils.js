/** Client-side sequence analysis helpers (no API changes required) */

export function getCodonUsage(sequence, frame = 0) {
  const codons = {}
  const seq = sequence.toUpperCase()
  for (let i = frame; i + 3 <= seq.length; i += 3) {
    const codon = seq.slice(i, i + 3)
    codons[codon] = (codons[codon] || 0) + 1
  }
  return codons
}

export function getTopCodons(codonUsage, limit = 10) {
  return Object.entries(codonUsage)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([codon, count]) => ({ codon, count }))
}

export function getAminoAcidFrequency(protein) {
  const freq = {}
  for (const aa of protein) {
    if (aa === '*') continue
    freq[aa] = (freq[aa] || 0) + 1
  }
  return freq
}

export function getMutationPositions(seq1, seq2) {
  const len = Math.min(seq1.length, seq2.length)
  const mutations = []
  for (let i = 0; i < len; i++) {
    if (seq1[i] !== seq2[i]) {
      mutations.push({
        position: i,
        base1: seq1[i],
        base2: seq2[i],
      })
    }
  }
  return mutations
}

export function getMatchPositions(seq1, seq2) {
  const len = Math.min(seq1.length, seq2.length)
  let matches = 0
  for (let i = 0; i < len; i++) {
    if (seq1[i] === seq2[i]) matches++
  }
  return { matches, mismatches: len - matches, alignedLength: len }
}

export function formatSequenceLines(sequence, charsPerLine = 60) {
  const lines = []
  for (let i = 0; i < sequence.length; i += charsPerLine) {
    lines.push({
      lineNumber: Math.floor(i / charsPerLine) + 1,
      startIndex: i,
      content: sequence.slice(i, i + charsPerLine),
    })
  }
  return lines
}

export function statsToCsv(stats, sequence) {
  const rows = [
    ['Metric', 'Value'],
    ['Sequence Length', stats.length],
    ['GC Content (%)', stats.gc_content.toFixed(2)],
    ['AT Content (%)', stats.at_content.toFixed(2)],
    ['A Count', stats.a_count],
    ['T Count', stats.t_count],
    ['G Count', stats.g_count],
    ['C Count', stats.c_count],
    ['Sequence', sequence],
  ]
  return rows.map((r) => r.join(',')).join('\n')
}

export function orfsToCsv(orfs) {
  const header = 'ID,Start,End,Length,Sequence Preview,Protein Preview'
  const rows = orfs.map(
    (o) => `${o.id},${o.start},${o.end},${o.length},"${o.sequence.substring(0, 30)}","${o.protein}"`
  )
  return [header, ...rows].join('\n')
}

export function compareToCsv(results, seq1, seq2, mutations) {
  const rows = [
    ['Metric', 'Value'],
    ['Sequence 1 Length', results.seq1_length],
    ['Sequence 2 Length', results.seq2_length],
    ['Method', results.method],
    ['Distance', results.distance],
    ['Similarity (%)', results.similarity],
    [''],
    ['Position', 'Base Seq1', 'Base Seq2'],
    ...mutations.map((m) => [m.position, m.base1, m.base2]),
  ]
  return rows.map((r) => r.join(',')).join('\n')
}
