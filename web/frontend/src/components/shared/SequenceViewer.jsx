import React from 'react'
import { NUCLEOTIDE_COLORS } from '../../utils/chartTheme'
import { formatSequenceLines } from '../../utils/sequenceUtils'
import './SequenceViewer.css'

function highlightBase(char, index, highlights) {
  const hl = highlights.find((h) => index >= h.start && index < h.end)
  if (hl) {
    return (
      <span key={index} className={`base-highlight ${hl.type || 'motif'}`} title={hl.title}>
        {char}
      </span>
    )
  }
  return (
    <span key={index} className={`base-${char}`} style={{ color: NUCLEOTIDE_COLORS[char] || 'inherit' }}>
      {char}
    </span>
  )
}

export default function SequenceViewer({
  sequence,
  label,
  charsPerLine = 60,
  highlights = [],
  maxHeight = 200,
}) {
  if (!sequence) return null

  const lines = formatSequenceLines(sequence, charsPerLine)

  return (
    <div className="sequence-viewer">
      {label && <label className="sequence-viewer-label">{label}</label>}
      <div className="sequence-viewer-container" style={{ maxHeight }}>
        <div className="sequence-lines">
          {lines.map((line) => (
            <div key={line.startIndex} className="sequence-line">
              <span className="line-number">{line.startIndex + 1}</span>
              <span className="line-content">
                {line.content.split('').map((char, i) =>
                  highlightBase(char, line.startIndex + i, highlights)
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function buildMotifHighlights(positions, motifLength) {
  return positions.map((pos, i) => ({
    start: pos,
    end: pos + motifLength,
    type: 'motif',
    title: `Motif occurrence ${i + 1} at position ${pos}`,
  }))
}

export function buildOrfHighlights(orfs) {
  const colors = ['orf-1', 'orf-2', 'orf-3', 'orf-4', 'orf-5']
  return orfs.map((orf, i) => ({
    start: orf.start,
    end: orf.end,
    type: colors[i % colors.length],
    title: `ORF ${orf.id}: ${orf.start}–${orf.end} (${orf.length} bp)`,
  }))
}
