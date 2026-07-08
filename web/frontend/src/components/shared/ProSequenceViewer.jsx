import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { NUCLEOTIDE_COLORS } from '../../utils/chartTheme'
import { formatSequenceLines } from '../../utils/sequenceUtils'
import './ProSequenceViewer.css'

const LINE_LENGTHS = [20, 50, 80, 100]

const DEFAULT_FILTERS = {
  motifs: true,
  orfs: true,
  codons: false,
  gcRich: true,
  repeats: true,
  startStop: true,
}

function buildHighlightLayers(sequence, { motifs = [], orfs = [], gcRegions = [], repeats = [], filters, frame = 0 }) {
  const layers = []
  if (filters.startStop) {
    for (let i = 0; i <= sequence.length - 3; i++) {
      const codon = sequence.slice(i, i + 3)
      if (codon === 'ATG') layers.push({ start: i, end: i + 3, type: 'start-codon', title: `Start ATG at ${i}` })
      if (['TAA', 'TAG', 'TGA'].includes(codon)) layers.push({ start: i, end: i + 3, type: 'stop-codon', title: `Stop ${codon} at ${i}` })
    }
  }
  if (filters.orfs) {
    orfs.forEach((o, i) => layers.push({ start: o.start, end: o.end, type: `orf-${(i % 5) + 1}`, title: `ORF ${o.start}–${o.end}` }))
  }
  if (filters.motifs) {
    motifs.forEach((m) => layers.push({ start: m.start, end: m.end, type: `motif-${m.category}`, title: m.name }))
  }
  if (filters.gcRich) {
    gcRegions.forEach((r) => layers.push({ start: r.start, end: r.end, type: 'gc-rich', title: `GC-rich ${r.gc}%` }))
  }
  if (filters.repeats) {
    repeats.forEach((r) => layers.push({ start: r.start, end: r.end, type: 'repeat', title: `Repeat ${r.unit}×${r.count}` }))
  }
  return layers
}

export default function ProSequenceViewer({
  sequence,
  motifs = [],
  orfs = [],
  gcRegions = [],
  repeats = [],
  jumpTo = null,
  highlightFeature = null,
  onPositionChange,
}) {
  const [lineLength, setLineLength] = useState(50)
  const [fontSize, setFontSize] = useState(14)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [search, setSearch] = useState('')
  const [searchMatches, setSearchMatches] = useState([])
  const [matchIndex, setMatchIndex] = useState(0)
  const [jumpInput, setJumpInput] = useState('')
  const [selectedRange, setSelectedRange] = useState(null)
  const [frame, setFrame] = useState(0)
  const containerRef = useRef(null)
  const lineRefs = useRef({})

  const highlights = useMemo(
    () => buildHighlightLayers(sequence, { motifs, orfs, gcRegions, repeats, filters, frame }),
    [sequence, motifs, orfs, gcRegions, repeats, filters, frame]
  )

  const lines = useMemo(() => formatSequenceLines(sequence, lineLength), [sequence, lineLength])

  const rulerTicks = useMemo(() => {
    const ticks = []
    const step = lineLength >= 50 ? 50 : 10
    for (let i = 0; i <= sequence.length; i += step) ticks.push(i)
    if (ticks[ticks.length - 1] !== sequence.length) ticks.push(sequence.length)
    return ticks
  }, [sequence.length, lineLength])

  useEffect(() => {
    if (jumpTo != null && lineRefs.current[jumpTo]) {
      lineRefs.current[jumpTo].scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [jumpTo])

  useEffect(() => {
    if (!search || search.length < 2) {
      setSearchMatches([])
      return
    }
    const matches = []
    const q = search.toUpperCase()
    const seq = sequence.toUpperCase()
    let idx = seq.indexOf(q)
    while (idx !== -1) {
      matches.push(idx)
      idx = seq.indexOf(q, idx + 1)
    }
    setSearchMatches(matches)
    setMatchIndex(0)
  }, [search, sequence])

  const handleKeyDown = useCallback((e) => {
    if (e.ctrlKey && e.key === 'f') { e.preventDefault(); document.getElementById('sv-search')?.focus() }
    if (e.ctrlKey && e.key === 'g') { e.preventDefault(); document.getElementById('sv-jump')?.focus() }
  }, [])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  const toggleFilter = (key) => setFilters((f) => ({ ...f, [key]: !f[key] }))

  const handleJump = () => {
    const pos = parseInt(jumpInput, 10) - 1
    if (pos >= 0 && pos < sequence.length) onPositionChange?.(pos)
  }

  const findNext = () => {
    if (searchMatches.length) {
      const next = (matchIndex + 1) % searchMatches.length
      setMatchIndex(next)
      onPositionChange?.(searchMatches[next])
    }
  }

  const getHighlight = (index) => {
    const searchHl = searchMatches.includes(index) ? 'search-match' : null
    const hl = highlights.find((h) => index >= h.start && index < h.end)
    return { searchHl, hl }
  }

  const renderBase = (char, index) => {
    const { searchHl, hl } = getHighlight(index)
    if (hl) {
      return (
        <span key={index} className={`base-highlight ${hl.type}`} title={hl.title}>
          {char}
        </span>
      )
    }
    return (
      <span
        key={index}
        className={`base-char base-${char} ${searchHl || ''}`}
        style={{ color: NUCLEOTIDE_COLORS[char] || '#e2e8f0' }}
      >
        {char}
      </span>
    )
  }

  const selectedStats = selectedRange
    ? computeRegionStats(sequence, selectedRange.start, selectedRange.end)
    : computeRegionStats(sequence, 0, sequence.length)

  if (!sequence) return null

  return (
    <div className="pro-sequence-viewer">
      <div className="sv-toolbar">
        <span className="sv-title">🧬 DNA Sequence Viewer</span>
        <div className="sv-toolbar-actions">
          <select value={lineLength} onChange={(e) => setLineLength(Number(e.target.value))} aria-label="Bases per line">
            {LINE_LENGTHS.map((n) => <option key={n} value={n}>{n} bp/line</option>)}
          </select>
          <select value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} aria-label="Font size">
            {[12, 14, 16, 18, 20].map((n) => <option key={n} value={n}>{n}px</option>)}
          </select>
          <select value={frame} onChange={(e) => setFrame(Number(e.target.value))} aria-label="Reading frame">
            <option value={0}>Frame +1</option>
            <option value={1}>Frame +2</option>
            <option value={2}>Frame +3</option>
          </select>
        </div>
      </div>

      <div className="sv-body">
        <aside className="sv-sidebar">
          <div className="sv-sidebar-section">
            <h4>🔍 Filters</h4>
            <div className="sv-search-row">
              <input
                id="sv-search"
                type="text"
                placeholder="Search (Ctrl+F)"
                value={search}
                onChange={(e) => setSearch(e.target.value.toUpperCase())}
              />
              <button type="button" className="sv-mini-btn" onClick={findNext} disabled={!searchMatches.length}>
                {searchMatches.length ? `${matchIndex + 1}/${searchMatches.length}` : 'Find'}
              </button>
            </div>
            <div className="sv-jump-row">
              <input id="sv-jump" type="number" placeholder="Position (Ctrl+G)" value={jumpInput} onChange={(e) => setJumpInput(e.target.value)} min={1} max={sequence.length} />
              <button type="button" className="sv-mini-btn" onClick={handleJump}>Go</button>
            </div>
            {[
              ['motifs', 'Highlight motifs'],
              ['orfs', 'Show ORFs'],
              ['codons', 'Codon boundaries'],
              ['gcRich', 'GC-rich regions'],
              ['repeats', 'Repeats'],
              ['startStop', 'Start/Stop codons'],
            ].map(([key, label]) => (
              <label key={key} className="sv-filter-check">
                <input type="checkbox" checked={filters[key]} onChange={() => toggleFilter(key)} />
                {label}
              </label>
            ))}
          </div>

          <div className="sv-sidebar-section">
            <h4>Colors</h4>
            {Object.entries(NUCLEOTIDE_COLORS).map(([base, color]) => (
              <div key={base} className="sv-color-legend">
                <span className="sv-color-dot" style={{ background: color }} />
                {base}
              </div>
            ))}
          </div>

          <div className="sv-sidebar-section sv-stats-panel">
            <h4>📊 Region Stats</h4>
            <div className="sv-stat">GC: {selectedStats.gc}%</div>
            <div className="sv-stat">AT: {selectedStats.at}%</div>
            <div className="sv-stat">Length: {selectedStats.length} bp</div>
          </div>
        </aside>

        <div className="sv-main" ref={containerRef}>
          <div className="sv-ruler">
            {rulerTicks.map((tick) => (
              <span key={tick} className="sv-ruler-tick" style={{ left: `${(tick / sequence.length) * 100}%` }}>
                {tick + 1}
              </span>
            ))}
          </div>
          <div className="sv-sequence-area" style={{ fontSize: `${fontSize}px` }}>
            {lines.map((line) => (
              <div
                key={line.startIndex}
                className="sv-line"
                ref={(el) => { lineRefs.current[line.startIndex] = el }}
              >
                <span className="sv-line-num">{line.startIndex + 1}</span>
                <span className="sv-line-content">
                  {line.content.split('').map((char, i) => renderBase(char, line.startIndex + i))}
                </span>
                {filters.codons && (
                  <span className="sv-codon-marks">
                    {line.content.split('').map((_, i) => {
                      const pos = line.startIndex + i
                      return pos % 3 === frame ? <span key={i} className="codon-boundary">|</span> : <span key={i} className="codon-space"> </span>
                    })}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="sv-statusbar">
        <span>Position: 1–{sequence.length}</span>
        <span>Length: {sequence.length} bp</span>
        <span>Frame: +{frame + 1}</span>
        <span>Zoom: {fontSize}px</span>
      </div>
    </div>
  )
}

function computeRegionStats(sequence, start, end) {
  const slice = sequence.slice(start, end)
  const len = slice.length || 1
  const gc = (((slice.match(/[GC]/g) || []).length / len) * 100).toFixed(1)
  return { gc, at: (100 - parseFloat(gc)).toFixed(1), length: slice.length }
}
