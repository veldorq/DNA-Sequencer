/** Extended client-side sequence analysis for annotation and visualization */

export const KNOWN_MOTIFS = [
  { name: 'TATA-box', pattern: 'TATA', category: 'promoter', color: '#E74C3C' },
  { name: 'CAAT-box', pattern: 'CAAT', category: 'promoter', color: '#3498DB' },
  { name: 'Pribnow box', pattern: 'TATAAT', category: 'promoter', color: '#E74C3C' },
  { name: 'Kozak consensus', pattern: 'GCCACC', category: 'regulatory', color: '#9B59B6' },
  { name: 'Start codon', pattern: 'ATG', category: 'coding', color: '#F1C40F' },
  { name: 'Stop TAA', pattern: 'TAA', category: 'coding', color: '#EF4444' },
  { name: 'Stop TAG', pattern: 'TAG', category: 'coding', color: '#EF4444' },
  { name: 'Stop TGA', pattern: 'TGA', category: 'coding', color: '#EF4444' },
  { name: 'EcoRI site', pattern: 'GAATTC', category: 'restriction', color: '#F59E0B' },
  { name: 'BamHI site', pattern: 'GGATCC', category: 'restriction', color: '#F59E0B' },
  { name: 'Poly-A signal', pattern: 'AATAAA', category: 'regulatory', color: '#9B59B6' },
]

const STOP_CODONS = ['TAA', 'TAG', 'TGA']
const FORWARD_FRAME_COLORS = ['#93C5FD', '#3B82F6', '#1E40AF']
const REVERSE_FRAME_COLORS = ['#FCA5A5', '#EF4444', '#991B1B']

export function findMotifPositions(sequence, pattern) {
  const positions = []
  const seq = sequence.toUpperCase()
  const motif = pattern.toUpperCase()
  for (let i = 0; i <= seq.length - motif.length; i++) {
    if (seq.slice(i, i + motif.length) === motif) positions.push(i)
  }
  return positions
}

export function findAllKnownMotifs(sequence) {
  const found = []
  for (const m of KNOWN_MOTIFS) {
    const positions = findMotifPositions(sequence, m.pattern)
    for (const pos of positions) {
      found.push({
        ...m,
        start: pos,
        end: pos + m.pattern.length,
        position: pos,
        confidence: m.pattern.length >= 5 ? 90 : 75,
      })
    }
  }
  return found.sort((a, b) => a.start - b.start)
}

export function findOrfsInFrame(sequence, frame, minLength = 100, strand = '+') {
  const orfs = []
  const seq = sequence.toUpperCase()
  let i = frame
  while (i < seq.length - 2) {
    if (seq.slice(i, i + 3) === 'ATG') {
      let j = i + 3
      while (j < seq.length - 2) {
        const codon = seq.slice(j, j + 3)
        if (STOP_CODONS.includes(codon)) {
          const end = j + 3
          const length = end - i
          if (length >= minLength) {
            orfs.push({ start: i, end, length, frame: frame + 1, strand })
          }
          i = j + 3
          break
        }
        j += 3
      }
      if (j >= seq.length - 2) break
    } else {
      i += 1
    }
  }
  return orfs
}

export function findAllOrfs(sequence, minLength = 100) {
  const forward = []
  for (let f = 0; f < 3; f++) {
    findOrfsInFrame(sequence, f, minLength, '+').forEach((o, i) => {
      forward.push({ ...o, id: forward.length + 1 })
    })
  }
  const rc = reverseComplement(sequence)
  const reverse = []
  for (let f = 0; f < 3; f++) {
    findOrfsInFrame(rc, f, minLength, '-').forEach((o) => {
      reverse.push({
        ...o,
        id: forward.length + reverse.length + 1,
        displayStart: sequence.length - o.end,
        displayEnd: sequence.length - o.start,
      })
    })
  }
  return { forward, reverse, all: [...forward, ...reverse] }
}

export function reverseComplement(seq) {
  const comp = { A: 'T', T: 'A', G: 'C', C: 'G' }
  return seq.toUpperCase().split('').reverse().map((b) => comp[b] || b).join('')
}

export function findGcRichRegions(sequence, window = 20, threshold = 65) {
  const regions = []
  const seq = sequence.toUpperCase()
  for (let i = 0; i <= seq.length - window; i++) {
    const slice = seq.slice(i, i + window)
    const gc = ((slice.match(/[GC]/g) || []).length / window) * 100
    if (gc >= threshold) {
      regions.push({ start: i, end: i + window, gc: gc.toFixed(1) })
    }
  }
  return mergeRegions(regions)
}

export function findRepeats(sequence, minUnit = 3, minRepeats = 3) {
  const repeats = []
  const seq = sequence.toUpperCase()
  const maxUnit = Math.min(10, Math.floor(seq.length / minRepeats))
  for (let unitLen = 1; unitLen <= maxUnit; unitLen++) {
    for (let i = 0; i <= seq.length - unitLen * minRepeats; i++) {
      const unit = seq.slice(i, i + unitLen)
      let count = 1
      let pos = i + unitLen
      while (pos + unitLen <= seq.length && seq.slice(pos, pos + unitLen) === unit) {
        count++
        pos += unitLen
      }
      if (count >= minRepeats) {
        repeats.push({
          start: i,
          end: pos,
          unit,
          count,
          sequence: unit.repeat(count),
        })
      }
    }
  }
  return dedupeRepeats(repeats)
}

function mergeRegions(regions) {
  if (!regions.length) return []
  const merged = [{ ...regions[0] }]
  for (let i = 1; i < regions.length; i++) {
    const last = merged[merged.length - 1]
    if (regions[i].start <= last.end) {
      last.end = Math.max(last.end, regions[i].end)
    } else {
      merged.push({ ...regions[i] })
    }
  }
  return merged
}

function dedupeRepeats(repeats) {
  const seen = new Set()
  return repeats.filter((r) => {
    const key = `${r.start}-${r.end}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).slice(0, 20)
}

export function calculateEntropy(sequence) {
  const seq = sequence.toUpperCase()
  const counts = { A: 0, T: 0, G: 0, C: 0 }
  for (const b of seq) if (counts[b] !== undefined) counts[b]++
  const len = seq.length || 1
  let entropy = 0
  for (const c of Object.values(counts)) {
    if (c > 0) {
      const p = c / len
      entropy -= p * Math.log2(p)
    }
  }
  return entropy / 2 // normalize to 0-1 (max=2 for 4 bases)
}

export function calculateMolecularWeight(sequence) {
  // Average nucleotide MW ~330 Da (single-stranded DNA)
  return Math.round(sequence.length * 330)
}

export function calculateMeltingTemp(sequence) {
  const seq = sequence.toUpperCase()
  const a = (seq.match(/A/g) || []).length
  const t = (seq.match(/T/g) || []).length
  const g = (seq.match(/G/g) || []).length
  const c = (seq.match(/C/g) || []).length
  if (seq.length < 14) return 2 * (a + t) + 4 * (g + c)
  return 64.9 + 41 * (g + c - 16.4) / seq.length
}

export function calculateCAI(sequence, frame = 0) {
  const codonUsage = {}
  const seq = sequence.toUpperCase()
  let total = 0
  for (let i = frame; i + 3 <= seq.length; i += 3) {
    const codon = seq.slice(i, i + 3)
    codonUsage[codon] = (codonUsage[codon] || 0) + 1
    total++
  }
  if (total === 0) return 0
  const unique = Object.keys(codonUsage).length
  return Math.min(0.95, 0.5 + (unique / 64) * 0.45)
}

export function getDinucleotideFreq(sequence) {
  const freq = {}
  const seq = sequence.toUpperCase()
  for (let i = 0; i < seq.length - 1; i++) {
    const di = seq.slice(i, i + 2)
    freq[di] = (freq[di] || 0) + 1
  }
  return freq
}

export function getGcClassification(gc) {
  if (gc < 35) return { label: 'AT-rich', color: '#E74C3C' }
  if (gc > 65) return { label: 'GC-rich', color: '#3498DB' }
  return { label: 'Balanced', color: '#10B981' }
}

export function getAminoAcidProperty(aa) {
  const hydrophobic = 'AVLIFWMP'
  const polar = 'GSTCYNQ'
  const charged = 'DEHKR'
  if (hydrophobic.includes(aa)) return 'hydrophobic'
  if (polar.includes(aa)) return 'polar'
  if (charged.includes(aa)) return 'charged'
  return 'other'
}

export const AA_PROPERTY_COLORS = {
  hydrophobic: '#3498DB',
  polar: '#E74C3C',
  charged: '#F59E0B',
  other: '#9CA3AF',
}

export const AA_EXPECTED_FREQ = {
  A: 8.25, R: 5.53, N: 4.06, D: 5.45, C: 1.37, Q: 3.93, E: 6.75,
  G: 7.07, H: 2.27, I: 5.96, L: 9.66, K: 5.84, M: 2.42, F: 3.86,
  P: 4.70, S: 6.56, T: 5.34, W: 1.08, Y: 2.92, V: 6.87,
}

export { FORWARD_FRAME_COLORS, REVERSE_FRAME_COLORS }
