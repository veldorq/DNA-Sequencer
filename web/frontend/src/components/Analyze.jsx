import React, { useState, useMemo } from 'react'
import { apiClient } from '../api'
import MetricCard from './shared/MetricCard'
import CollapsiblePanel from './shared/CollapsiblePanel'
import ProSequenceViewer from './shared/ProSequenceViewer'
import AnnotationPanel from './shared/AnnotationPanel'
import ExportToolbar from './shared/ExportToolbar'
import VisualizationDashboard from './charts/VisualizationDashboard'
import StatisticsDashboard from './charts/StatisticsDashboard'
import { buildAnnotation } from '../utils/annotationEngine'
import { statsToCsv } from '../utils/sequenceUtils'
import { downloadCsv, exportSectionPdf } from '../utils/exportUtils'
import './Analyze.css'

export default function Analyze() {
  const [sequence, setSequence] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [jumpTo, setJumpTo] = useState(null)
  const [highlightFeature, setHighlightFeature] = useState(null)

  const handleAnalyze = async () => {
    if (!sequence.trim()) {
      setError('Please enter a DNA sequence')
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)
    setJumpTo(null)
    setHighlightFeature(null)

    try {
      const validationRes = await apiClient.validate(sequence)
      if (!validationRes.data.valid) {
        setError('Invalid DNA sequence. Must contain only A, T, C, G')
        setLoading(false)
        return
      }

      const [statsRes, compRes, revCompRes, orfRes, translateRes] = await Promise.all([
        apiClient.stats(sequence),
        apiClient.complement(sequence),
        apiClient.reverseComplement(sequence),
        apiClient.findOrfs(sequence, 100),
        apiClient.translate(sequence, 0),
      ])

      setResults({
        stats: statsRes.data.stats,
        complement: compRes.data.complement,
        reverseComplement: revCompRes.data.reverse_complement,
        orfs: orfRes.data.orfs,
        protein: translateRes.data.protein,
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
    setJumpTo(null)
    setHighlightFeature(null)
  }

  const annotation = useMemo(() => {
    if (!results) return null
    return buildAnnotation(sequence, results.stats, {
      protein: results.protein,
      orfs: null,
    })
  }, [sequence, results])

  const handleJumpTo = (pos, featureId) => {
    setJumpTo(pos)
    setHighlightFeature(featureId || null)
  }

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
          Comprehensive DNA analysis with publication-ready visualizations, intelligent annotation,
          and a professional sequence viewer. Paste your sequence below and click Analyze.
        </p>

        <div className="input-section">
          <label htmlFor="analyze-sequence" className="sr-only">DNA sequence input</label>
          <textarea
            id="analyze-sequence"
            value={sequence}
            onChange={(e) => setSequence(e.target.value.toUpperCase())}
            placeholder="Paste your DNA sequence here (A, T, C, G only)..."
            rows="6"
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

      {results && annotation && (
        <div className="results-section" id="analyze-results">
          <ExportToolbar onExportCsv={handleExportCsv} onExportPdf={handleExportPdf} />

          <div className="analyze-workspace">
            <div className="workspace-viewer">
              <ProSequenceViewer
                sequence={sequence}
                motifs={annotation.motifs}
                orfs={annotation.orfs.all}
                gcRegions={annotation.gcRegions}
                repeats={annotation.repeats}
                jumpTo={jumpTo}
                highlightFeature={highlightFeature}
                onPositionChange={setJumpTo}
              />
            </div>
            <div className="workspace-annotation">
              <AnnotationPanel
                annotation={annotation}
                onJumpTo={handleJumpTo}
                highlightFeature={highlightFeature}
              />
            </div>
          </div>

          <CollapsiblePanel title="Statistics Dashboard" variant="charts" defaultOpen id="analyze-dashboard">
            <StatisticsDashboard stats={results.stats} proteinLength={results.protein?.replace(/\*/g, '').length} orfCount={annotation.orfs.all.length} />
          </CollapsiblePanel>

          <CollapsiblePanel title="Key Metrics" defaultOpen id="analyze-composition">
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

          <VisualizationDashboard
            stats={results.stats}
            sequence={sequence}
            annotation={annotation}
            protein={results.protein}
            onExportCsv={handleExportCsv}
          />
        </div>
      )}
    </div>
  )
}
