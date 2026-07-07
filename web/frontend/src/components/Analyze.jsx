import React, { useState } from 'react'
import { apiClient } from '../api'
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

      const statsRes = await apiClient.stats(sequence)
      const compRes = await apiClient.complement(sequence)
      const revCompRes = await apiClient.reverseComplement(sequence)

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

  return (
    <div className="analyze">
      <div className="analyze-panel">
        <h2>Sequence Analysis</h2>
        <p className="function-description">
          Analyzes your DNA sequence to extract key metrics and information. This tool calculates:
          <strong> Length, GC/AT content percentage, nucleotide composition counts (A, T, C, G), 
          complementary strand, and reverse complement strand.</strong> The complementary strand shows the 
          base-paired sequence (A↔T, C↔G), while the reverse complement represents what the opposite DNA strand 
          would look like in the 5' to 3' direction.
        </p>
        
        <div className="input-section">
          <textarea
            value={sequence}
            onChange={(e) => setSequence(e.target.value.toUpperCase())}
            placeholder="Paste your DNA sequence here (A, T, C, G only)..."
            rows="8"
            className="sequence-input"
          />
          
          {sequence && (
            <div className="sequence-meta">
              <span className="meta-item">{sequence.length} bp</span>
            </div>
          )}
        </div>

        <div className="button-group">
          <button 
            className="btn btn-primary" 
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading && <span className="loading"></span>}
            Analyze Sequence
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={handleClear}
          >
            Clear
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {results && (
        <div className="results-section">
          <div className="result-panel">
            <h3>Sequence Composition</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value">{results.stats.length}</div>
                <div className="stat-label">Base Pairs</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{results.stats.gc_content.toFixed(1)}%</div>
                <div className="stat-label">GC Content</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{results.stats.at_content.toFixed(1)}%</div>
                <div className="stat-label">AT Content</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{results.stats.a_count}</div>
                <div className="stat-label">Adenine</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{results.stats.t_count}</div>
                <div className="stat-label">Thymine</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{results.stats.c_count}</div>
                <div className="stat-label">Cytosine</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{results.stats.g_count}</div>
                <div className="stat-label">Guanine</div>
              </div>
            </div>
          </div>

          <div className="result-panel">
            <h3>Complementary Strands</h3>
            <div className="strand-display">
              <div className="strand">
                <label>Original (5' → 3')</label>
                <div className="sequence-box">{sequence}</div>
              </div>
              <div className="strand">
                <label>Complement (3' → 5')</label>
                <div className="sequence-box">{results.complement}</div>
              </div>
              <div className="strand">
                <label>Reverse Complement (5' → 3')</label>
                <div className="sequence-box">{results.reverseComplement}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
