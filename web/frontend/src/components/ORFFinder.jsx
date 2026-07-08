import React, { useState } from 'react'
import { apiClient } from '../api'
import CollapsiblePanel from './shared/CollapsiblePanel'
import SequenceViewer, { buildOrfHighlights } from './shared/SequenceViewer'
import AnalysisSummary from './shared/AnalysisSummary'
import ExportToolbar from './shared/ExportToolbar'
import ORFMapChart from './charts/ORFMapChart'
import StatisticsDashboard from './charts/StatisticsDashboard'
import { generateOrfInsights } from '../utils/insights'
import { orfsToCsv } from '../utils/sequenceUtils'
import { downloadCsv, exportSectionPdf } from '../utils/exportUtils'
import { findAllOrfs } from '../utils/sequenceAnalysis'
import './ORFFinder.css'

export default function ORFFinder() {
  const [sequence, setSequence] = useState('')
  const [minLength, setMinLength] = useState(100)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleFindORFs = async () => {
    if (!sequence.trim()) {
      setError('Please enter a DNA sequence')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await apiClient.findOrfs(sequence, minLength)
      setResults(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Error finding ORFs')
    } finally {
      setLoading(false)
    }
  }

  const summary = results ? generateOrfInsights(results.orfs, results.min_length) : null
  const highlights = results?.orfs ? buildOrfHighlights(results.orfs) : []
  const orfData = results ? findAllOrfs(results.sequence, results.min_length) : null

  const seqStats = results ? {
    length: results.sequence.length,
    gc_content: ((results.sequence.match(/[GC]/gi) || []).length / results.sequence.length) * 100,
    at_content: ((results.sequence.match(/[AT]/gi) || []).length / results.sequence.length) * 100,
    a_count: (results.sequence.match(/A/g) || []).length,
    t_count: (results.sequence.match(/T/g) || []).length,
    g_count: (results.sequence.match(/G/g) || []).length,
    c_count: (results.sequence.match(/C/g) || []).length,
  } : null

  return (
    <div className="orf-container">
      <div className="card input-card">
        <h2>Find Open Reading Frames (ORFs)</h2>

        <p className="function-description">
          Detects Open Reading Frames (ORFs) which are potential protein-coding genes in your DNA sequence.
          <strong> An ORF starts with ATG (start codon) and ends with TAA, TAG, or TGA (stop codons).</strong>
          You can set a minimum length to filter out small or incomplete frames.
        </p>

        <textarea
          value={sequence}
          onChange={(e) => setSequence(e.target.value.toUpperCase())}
          placeholder="Enter DNA sequence (ATCG only)..."
          rows="5"
          aria-label="DNA sequence for ORF search"
        />

        <div className="min-length-group">
          <label htmlFor="minLength">Minimum ORF Length (bp):</label>
          <div className="slider-container">
            <input
              id="minLength"
              type="range"
              min="10"
              max="1000"
              step="10"
              value={minLength}
              onChange={(e) => setMinLength(parseInt(e.target.value))}
            />
            <span className="length-value">{minLength} bp</span>
          </div>
        </div>

        <button className="btn-primary" onClick={handleFindORFs} disabled={loading}>
          {loading ? <span className="loading" aria-hidden="true"></span> : null}
          Find ORFs
        </button>
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      {results && (
        <div className="results-section" id="orf-results">
          {summary && (
            <CollapsiblePanel title="Analysis Summary" variant="summary" defaultOpen id="orf-summary">
              <AnalysisSummary insights={summary.insights} warnings={summary.warnings} />
            </CollapsiblePanel>
          )}

          <CollapsiblePanel title="ORF Analysis Results" defaultOpen badge={results.count} id="orf-results-panel">
            <ExportToolbar
              onExportCsv={() => downloadCsv(orfsToCsv(results.orfs), 'orfs.csv')}
              onExportPdf={() => exportSectionPdf('orf-results', 'orf-report.pdf', 'ORF Analysis Report')}
            />

            <div className="result-summary">
              <div className="summary-item">
                <span className="label">Sequence Length:</span>
                <span className="value">{results.sequence.length} bp</span>
              </div>
              <div className="summary-item">
                <span className="label">Minimum ORF Length:</span>
                <span className="value">{results.min_length} bp</span>
              </div>
              <div className="summary-item">
                <span className="label">ORFs Found:</span>
                <span className="value highlight">{results.count}</span>
              </div>
            </div>

            {seqStats && (
              <StatisticsDashboard stats={seqStats} orfCount={results.count} />
            )}
          </CollapsiblePanel>

          {results.count > 0 && (
            <>
              <CollapsiblePanel title="ORF Genome Map" variant="charts" defaultOpen id="orf-map">
                <ORFMapChart orfData={orfData} sequenceLength={results.sequence.length} minLength={results.min_length} />
              </CollapsiblePanel>

              <CollapsiblePanel title="Sequence with ORF Highlights" variant="sequence" defaultOpen id="orf-sequence">
                <SequenceViewer
                  sequence={results.sequence}
                  highlights={highlights}
                  maxHeight={250}
                  charsPerLine={80}
                />
              </CollapsiblePanel>

              <CollapsiblePanel title="ORF Table" defaultOpen id="orf-table">
                <div className="orfs-table-container">
                  <table className="orfs-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Start</th>
                        <th>End</th>
                        <th>Length (bp)</th>
                        <th>Sequence Preview</th>
                        <th>Protein (first 20 aa)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.orfs.map((orf) => (
                        <tr key={orf.id}>
                          <td><strong>{orf.id}</strong></td>
                          <td>{orf.start}</td>
                          <td>{orf.end}</td>
                          <td><strong>{orf.length}</strong></td>
                          <td className="mono">{orf.sequence.substring(0, 20)}...</td>
                          <td className="mono protein">{orf.protein}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CollapsiblePanel>
            </>
          )}

          {results.count === 0 && (
            <div className="info">No ORFs found with minimum length {results.min_length} bp. Try lowering the minimum length.</div>
          )}
        </div>
      )}
    </div>
  )
}
