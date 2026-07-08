import React, { useState } from 'react'
import { apiClient } from '../api'
import MetricCard from './shared/MetricCard'
import CollapsiblePanel from './shared/CollapsiblePanel'
import SequenceViewer from './shared/SequenceViewer'
import AnalysisSummary from './shared/AnalysisSummary'
import ExportToolbar from './shared/ExportToolbar'
import NucleotideCharts from './charts/NucleotideCharts'
import GCATCharts from './charts/GCATCharts'
import StatisticsDashboard from './charts/StatisticsDashboard'
import { generateAnalyzeInsights } from '../utils/insights'
import { statsToCsv } from '../utils/sequenceUtils'
import { downloadCsv, exportSectionPdf } from '../utils/exportUtils'
import './Analyze.css'

export default function Analyze() {
  const [sequence, setSequence] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleAnalyze = async () => {
    if (!sequence.trim()) {
      setError('Please enter a DNA sequence')
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)

    try {
      const validationRes = await apiClient.validate(sequence)
      if (!validationRes.data.valid) {
        setError('Invalid DNA sequence. Must contain only A, T, C, G')
        setLoading(false)
        return
      }

      const [statsRes, compRes, revCompRes] = await Promise.all([
        apiClient.stats(sequence),
        apiClient.complement(sequence),
        apiClient.reverseComplement(sequence),
      ])

      setResults({
        stats: statsRes.data.stats,
        complement: compRes.data.complement,
        reverseComplement: revCompRes.data.reverse_complement,
      })
    } catch (err) {
      setError(err.response?.data?.error || 'Error analyzing sequence')
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setSequence('')
    setResults(null)
    setError(null)
  }

  const summary = results ? generateAnalyzeInsights(results.stats) : null

  const handleExportCsv = () => {
    if (results) downloadCsv(statsToCsv(results.stats, sequence), 'sequence-stats.csv')
  }

  const handleExportPdf = () => {
    exportSectionPdf('analyze-results', 'sequence-analysis.pdf', 'Sequence Analysis Report')
  }

  return (
    <div className="analyze">
      <div className="analyze-panel">
        <h2>Sequence Analysis</h2>
        <p className="function-description">
          Analyzes your DNA sequence to extract key metrics and information. This tool calculates:
          <strong> Length, GC/AT content percentage, nucleotide composition counts (A, T, C, G),
          complementary strand, and reverse complement strand.</strong> The complementary strand shows the
          base-paired sequence (A↔T, C↔G), while the reverse complement represents what the opposite DNA strand
          would look like in the 5&apos; to 3&apos; direction.
        </p>

        <div className="input-section">
          <label htmlFor="analyze-sequence" className="sr-only">DNA sequence input</label>
          <textarea
            id="analyze-sequence"
            value={sequence}
            onChange={(e) => setSequence(e.target.value.toUpperCase())}
            placeholder="Paste your DNA sequence here (A, T, C, G only)..."
            rows="8"
            className="sequence-input"
          />

          {sequence && (
            <div className="sequence-meta">
              <span className="meta-item">{sequence.length.toLocaleString()} bp</span>
            </div>
          )}
        </div>

        <div className="button-group">
          <button className="btn btn-primary" onClick={handleAnalyze} disabled={loading}>
            {loading && <span className="loading" aria-hidden="true"></span>}
            Analyze Sequence
          </button>
          <button className="btn btn-secondary" onClick={handleClear}>Clear</button>
        </div>
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      {results && (
        <div className="results-section" id="analyze-results">
          {summary && (
            <CollapsiblePanel title="Analysis Summary" variant="summary" defaultOpen id="analyze-summary">
              <AnalysisSummary insights={summary.insights} warnings={summary.warnings} />
            </CollapsiblePanel>
          )}

          <CollapsiblePanel title="Statistics Dashboard" variant="charts" defaultOpen id="analyze-dashboard">
            <ExportToolbar onExportCsv={handleExportCsv} onExportPdf={handleExportPdf} />
            <StatisticsDashboard stats={results.stats} />
          </CollapsiblePanel>

          <CollapsiblePanel title="Sequence Composition" defaultOpen id="analyze-composition">
            <div className="metrics-grid">
              <MetricCard label="Base Pairs" value={results.stats.length.toLocaleString()} />
              <MetricCard label="GC Content" value={results.stats.gc_content.toFixed(1)} unit="%" variant="gc" />
              <MetricCard label="AT Content" value={results.stats.at_content.toFixed(1)} unit="%" variant="at" />
              <MetricCard label="Adenine (A)" value={results.stats.a_count} variant="a" />
              <MetricCard label="Thymine (T)" value={results.stats.t_count} variant="t" />
              <MetricCard label="Cytosine (C)" value={results.stats.c_count} variant="c" />
              <MetricCard label="Guanine (G)" value={results.stats.g_count} variant="g" />
            </div>
          </CollapsiblePanel>

          <CollapsiblePanel title="Nucleotide Composition Charts" variant="charts" defaultOpen id="analyze-nuc-charts">
            <NucleotideCharts stats={results.stats} onExportCsv={handleExportCsv} />
          </CollapsiblePanel>

          <CollapsiblePanel title="GC vs AT Content" variant="charts" defaultOpen id="analyze-gcat-charts">
            <GCATCharts stats={results.stats} />
          </CollapsiblePanel>

          <CollapsiblePanel title="Complementary Strands" variant="sequence" defaultOpen id="analyze-strands">
            <SequenceViewer sequence={sequence} label="Original (5' → 3')" maxHeight={180} />
            <SequenceViewer sequence={results.complement} label="Complement (3' → 5')" maxHeight={180} />
            <SequenceViewer sequence={results.reverseComplement} label="Reverse Complement (5' → 3')" maxHeight={180} />
          </CollapsiblePanel>
        </div>
      )}
    </div>
  )
}
