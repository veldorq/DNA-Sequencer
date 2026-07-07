import React, { useState } from 'react'
import { apiClient } from '../api'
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

  return (
    <div className="translate-container">
      <div className="card input-card">
        <h2>🔄 DNA to Protein Translation</h2>
        
        <p className="function-description">
          Converts DNA sequences into their corresponding protein sequences using the genetic code. 
          This process reads DNA in groups of 3 bases (codons) and translates them into amino acids. 
          <strong> You can choose reading frames (0, 1, or 2)</strong> to shift where translation begins.
          <strong> Frame 0 starts at position 0, Frame 1 at position 1, Frame 2 at position 2.</strong>
          This is useful for finding the correct protein sequence if you're unsure about the reading frame.
          ATG is the start codon and TAA/TAG/TGA are stop codons.
        </p>
        
        <textarea
          value={sequence}
          onChange={(e) => setSequence(e.target.value.toUpperCase())}
          placeholder="Enter DNA sequence (ATCG only)..."
          rows="5"
        />

        <div className="frame-selector">
          <label>Reading Frame:</label>
          <select value={frame} onChange={(e) => setFrame(parseInt(e.target.value))}>
            <option value={0}>Frame 0 (start at position 0)</option>
            <option value={1}>Frame 1 (start at position 1)</option>
            <option value={2}>Frame 2 (start at position 2)</option>
          </select>
        </div>

        <button 
          className="btn-primary" 
          onClick={handleTranslate}
          disabled={loading}
        >
          {loading ? <span className="loading"></span> : '🔄'} Translate
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {results && (
        <div className="card result-card">
          <h3>✨ Translation Result</h3>
          
          <div className="result-item">
            <label>DNA Sequence (5' → 3')</label>
            <div className="mono">{results.dna}</div>
          </div>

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
            <p>Read the genetic code table in the COMMAND_REFERENCE.md for all codons</p>
          </div>
        </div>
      )}
    </div>
  )
}
