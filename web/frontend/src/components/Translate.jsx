import React, { useState } from 'react'
import { apiClient } from '../api'
import CollapsiblePanel from './shared/CollapsiblePanel'
import SequenceViewer from './shared/SequenceViewer'
import AnalysisSummary from './shared/AnalysisSummary'
import ExportToolbar from './shared/ExportToolbar'
import CodonUsageChart from './charts/CodonUsageChart'
import AminoAcidChart from './charts/AminoAcidChart'
import { generateTranslateInsights } from '../utils/insights'
import { exportSectionPdf } from '../utils/exportUtils'
import './Translate.css'

export default function Translate() {
  const [sequence, setSequence] = useState('')
  const [frame, setFrame] = useState(0)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleTranslate = async () => {
    if (!sequence.trim()) {
      setError('Please enter a DNA sequence')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await apiClient.translate(sequence, frame)
      setResults(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Error translating sequence')
    } finally {
      setLoading(false)
    }
  }

  const summary = results ? generateTranslateInsights(results.protein, results.dna.length) : null

  return (
    <div className="translate-container">
      <div className="card input-card">
        <h2>DNA to Protein Translation</h2>

        <p className="function-description">
          Converts DNA sequences into their corresponding protein sequences using the genetic code.
          This process reads DNA in groups of 3 bases (codons) and translates them into amino acids.
          <strong> You can choose reading frames (0, 1, or 2)</strong> to shift where translation begins.
          ATG is the start codon and TAA/TAG/TGA are stop codons.
        </p>

        <textarea
          value={sequence}
          onChange={(e) => setSequence(e.target.value.toUpperCase())}
          placeholder="Enter DNA sequence (ATCG only)..."
          rows="5"
          aria-label="DNA sequence for translation"
        />

        <div className="frame-selector">
          <label htmlFor="reading-frame">Reading Frame:</label>
          <select id="reading-frame" value={frame} onChange={(e) => setFrame(parseInt(e.target.value))}>
            <option value={0}>Frame 0 (start at position 0)</option>
            <option value={1}>Frame 1 (start at position 1)</option>
            <option value={2}>Frame 2 (start at position 2)</option>
          </select>
        </div>

        <button className="btn-primary" onClick={handleTranslate} disabled={loading}>
          {loading ? <span className="loading" aria-hidden="true"></span> : null}
          Translate
        </button>
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      {results && (
        <div className="results-section" id="translate-results">
          {summary && (
            <CollapsiblePanel title="Analysis Summary" variant="summary" defaultOpen id="translate-summary">
              <AnalysisSummary insights={summary.insights} warnings={summary.warnings} />
            </CollapsiblePanel>
          )}

          <CollapsiblePanel title="Translation Result" defaultOpen id="translate-result">
            <ExportToolbar onExportPdf={() => exportSectionPdf('translate-results', 'translation-report.pdf', 'Translation Report')} />
            <SequenceViewer sequence={results.dna} label="DNA Sequence (5' → 3')" maxHeight={150} />

            <div className="result-item">
              <label>Protein Sequence</label>
              <div className="mono protein">{results.protein}</div>
            </div>

            <div className="info-grid">
              <div className="info-box">
                <span className="label">Reading Frame</span>
                <span className="value">{results.frame}</span>
              </div>
              <div className="info-box">
                <span className="label">DNA Length</span>
                <span className="value">{results.dna.length} bp</span>
              </div>
              <div className="info-box">
                <span className="label">Protein Length</span>
                <span className="value">{results.length} aa</span>
              </div>
            </div>

            <div className="message">{results.message}</div>

            <div className="codon-info">
              <h4>Codon Reference</h4>
              <p>Start: ATG (M) | Stop: TAA, TAG, TGA (*)</p>
            </div>
          </CollapsiblePanel>

          <CollapsiblePanel title="Codon Usage" variant="charts" defaultOpen id="translate-codon">
            <CodonUsageChart sequence={results.dna} frame={results.frame} />
          </CollapsiblePanel>

          <CollapsiblePanel title="Amino Acid Frequency" variant="charts" defaultOpen id="translate-aa">
            <AminoAcidChart protein={results.protein} />
          </CollapsiblePanel>
        </div>
      )}
    </div>
  )
}
