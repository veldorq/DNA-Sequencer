import React, { useState } from 'react'
import { apiClient } from '../api'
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

  return (
    <div className="orf-container">
      <div className="card input-card">
        <h2>🎯 Find Open Reading Frames (ORFs)</h2>
        
        <p className="function-description">
          Detects Open Reading Frames (ORFs) which are potential protein-coding genes in your DNA sequence.
          <strong> An ORF starts with ATG (start codon) and ends with TAA, TAG, or TGA (stop codons).</strong>
          This analysis helps identify:
          <strong> Potential genes, protein-coding regions, and reading frames without stop codons.</strong>
          You can set a minimum length to filter out small or incomplete frames. Results show start position, 
          end position, length, and the protein translation for each ORF found.
        </p>
        
        <textarea
          value={sequence}
          onChange={(e) => setSequence(e.target.value.toUpperCase())}
          placeholder="Enter DNA sequence (ATCG only)..."
          rows="5"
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

        <button 
          className="btn-primary" 
          onClick={handleFindORFs}
          disabled={loading}
        >
          {loading ? <span className="loading"></span> : '🎯'} Find ORFs
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {results && (
        <div className="card result-card">
          <h3>✨ ORF Analysis Results</h3>
          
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

          {results.count > 0 ? (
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
          ) : (
            <div className="info">No ORFs found with minimum length {results.min_length} bp. Try lowering the minimum length.</div>
          )}
        </div>
      )}
    </div>
  )
}
