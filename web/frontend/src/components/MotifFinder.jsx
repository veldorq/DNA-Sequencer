import React, { useState } from 'react'
import { apiClient } from '../api'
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

  return (
    <div className="motif-container">
      <div className="card input-card">
        <h2>🔍 Find Motif/Pattern</h2>
        
        <p className="function-description">
          Searches for specific DNA patterns (motifs) within your sequence and shows all their locations.
          <strong> A motif is a short, recurring DNA sequence pattern that often has biological significance.</strong>
          This is useful for finding:
          <strong> Start codons (ATG), stop codons (TAA/TAG/TGA), transcription factor binding sites (TATA box), 
          and restriction enzyme cut sites (EcoRI, BamHI, etc.).</strong>
          Results show position in the sequence and surrounding context.
        </p>
        
        <textarea
          value={sequence}
          onChange={(e) => setSequence(e.target.value.toUpperCase())}
          placeholder="Enter DNA sequence (ATCG only)..."
          rows="5"
        />

        <div className="motif-input-group">
          <input
            type="text"
            value={motif}
            onChange={(e) => setMotif(e.target.value.toUpperCase())}
            placeholder="Enter motif to search for (e.g., ATG, GATC)..."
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

        <button 
          className="btn-primary" 
          onClick={handleSearch}
          disabled={loading}
        >
          {loading ? <span className="loading"></span> : '🔍'} Search
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {results && (
        <div className="card result-card">
          <h3>🎯 Search Results</h3>
          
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
                      {/* Highlight the motif in context */}
                      {pos.context.substring(0, 10)}
                      <span className="motif-highlight">{results.motif}</span>
                      {pos.context.substring(10 + results.motif.length)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="info">Motif not found in this sequence.</div>
          )}
        </div>
      )}
    </div>
  )
}
