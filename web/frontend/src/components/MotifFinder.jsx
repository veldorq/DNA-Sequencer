import React, { useState } from 'react'
import { apiClient } from '../api'
import CollapsiblePanel from './shared/CollapsiblePanel'
import SequenceViewer, { buildMotifHighlights } from './shared/SequenceViewer'
import AnalysisSummary from './shared/AnalysisSummary'
import ExportToolbar from './shared/ExportToolbar'
import MotifMapChart from './charts/MotifMapChart'
import { generateMotifInsights } from '../utils/insights'
import { findAllKnownMotifs } from '../utils/sequenceAnalysis'
import { exportSectionPdf } from '../utils/exportUtils'
import './MotifFinder.css'

const COMMON_MOTIFS = [
  { name: 'Start Codon', value: 'ATG' },
  { name: 'Stop Codons', value: 'TAA' },
  { name: 'TATA Box', value: 'TATA' },
  { name: 'EcoRI Site', value: 'GAATTC' },
  { name: 'BamHI Site', value: 'GATC' },
  { name: 'HaeIII Site', value: 'GGCC' },
]

export default function MotifFinder() {
  const [sequence, setSequence] = useState('')
  const [motif, setMotif] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSearch = async () => {
    if (!sequence.trim()) {
      setError('Please enter a DNA sequence')
      return
    }
    if (!motif.trim()) {
      setError('Please enter a motif to search for')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await apiClient.findMotif(sequence, motif)
      setResults(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Error searching motif')
    } finally {
      setLoading(false)
    }
  }

  const setQuickMotif = (value) => {
    setMotif(value.toUpperCase())
  }

  const summary = results
    ? generateMotifInsights(results.count, results.motif, results.sequence.length)
    : null

  const positions = results?.positions?.map((p) => p.position) || []
  const highlights = results ? buildMotifHighlights(positions, results.motif.length) : []
  const searchMotifs = results?.count > 0
    ? results.positions.map((p) => ({
        name: results.motif,
        pattern: results.motif,
        category: 'coding',
        start: p.position,
        end: p.position + results.motif.length,
        confidence: 90,
      }))
    : []
  const knownMotifs = results ? findAllKnownMotifs(results.sequence) : []
  const allMotifs = [...knownMotifs, ...searchMotifs.filter((m) => !knownMotifs.some((k) => k.start === m.start && k.name === m.name))]

  return (
    <div className="motif-container">
      <div className="card input-card">
        <h2>Find Motif / Pattern</h2>

        <p className="function-description">
          Searches for specific DNA patterns (motifs) within your sequence and shows all their locations.
          <strong> A motif is a short, recurring DNA sequence pattern that often has biological significance.</strong>
          Useful for finding start codons, stop codons, transcription factor binding sites, and restriction enzyme cut sites.
        </p>

        <textarea
          value={sequence}
          onChange={(e) => setSequence(e.target.value.toUpperCase())}
          placeholder="Enter DNA sequence (ATCG only)..."
          rows="5"
          aria-label="DNA sequence for motif search"
        />

        <div className="motif-input-group">
          <input
            type="text"
            value={motif}
            onChange={(e) => setMotif(e.target.value.toUpperCase())}
            placeholder="Enter motif to search for (e.g., ATG, GATC)..."
            aria-label="Motif pattern"
          />
        </div>

        <div className="quick-motifs">
          <label>Common Motifs:</label>
          <div className="motif-buttons">
            {COMMON_MOTIFS.map((m) => (
              <button
                key={m.value}
                className="motif-btn"
                onClick={() => setQuickMotif(m.value)}
                title={m.name}
              >
                {m.value}
              </button>
            ))}
          </div>
        </div>

        <button className="btn-primary" onClick={handleSearch} disabled={loading}>
          {loading ? <span className="loading" aria-hidden="true"></span> : null}
          Search
        </button>
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      {results && (
        <div className="results-section" id="motif-results">
          {summary && (
            <CollapsiblePanel title="Analysis Summary" variant="summary" defaultOpen id="motif-summary">
              <AnalysisSummary insights={summary.insights} warnings={summary.warnings} />
            </CollapsiblePanel>
          )}

          <CollapsiblePanel title="Search Results" defaultOpen badge={results.count} id="motif-results-panel">
            <ExportToolbar onExportPdf={() => exportSectionPdf('motif-results', 'motif-report.pdf', 'Motif Search Report')} />
            <div className="result-summary">
              <div className="summary-item">
                <span className="label">Motif:</span>
                <span className="value mono">{results.motif}</span>
              </div>
              <div className="summary-item">
                <span className="label">Occurrences:</span>
                <span className="value">{results.count}</span>
              </div>
              <div className="summary-item">
                <span className="label">Sequence Length:</span>
                <span className="value">{results.sequence.length} bp</span>
              </div>
            </div>

            {results.count > 0 ? (
              <>
                <CollapsiblePanel title="Motif Location Map" variant="charts" defaultOpen id="motif-map">
                  <MotifMapChart motifs={allMotifs} sequenceLength={results.sequence.length} />
                </CollapsiblePanel>

                <CollapsiblePanel title="Sequence with Highlighted Motifs" variant="sequence" defaultOpen id="motif-sequence">
                  <SequenceViewer
                    sequence={results.sequence}
                    highlights={highlights}
                    maxHeight={250}
                    charsPerLine={80}
                  />
                </CollapsiblePanel>

                <div className="positions-list">
                  <h4>Positions Found (0-indexed)</h4>
                  <div className="positions-scroll">
                    {results.positions.map((pos, idx) => (
                      <div key={idx} className="position-item">
                        <div className="position-header">
                          <span className="pos-number">Position {pos.position}</span>
                          <span className="pos-context-start">(Context from {pos.context_start})</span>
                        </div>
                        <div className="position-context">
                          {pos.context.substring(0, 10)}
                          <span className="motif-highlight">{results.motif}</span>
                          {pos.context.substring(10 + results.motif.length)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="info">Motif not found in this sequence.</div>
            )}
          </CollapsiblePanel>
        </div>
      )}
    </div>
  )
}
