import React, { useState } from 'react'
import { apiClient } from '../api'
import './Compare.css'

export default function Compare() {
  const [seq1, setSeq1] = useState('')
  const [seq2, setSeq2] = useState('')
  const [method, setMethod] = useState('levenshtein')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleCompare = async () => {
    if (!seq1.trim()) {
      setError('Please enter first sequence')
      return
    }
    if (!seq2.trim()) {
      setError('Please enter second sequence')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await apiClient.compare(seq1, seq2, method)
      setResults(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Error comparing sequences')
    } finally {
      setLoading(false)
    }
  }

  const swapSequences = () => {
    const temp = seq1
    setSeq1(seq2)
    setSeq2(temp)
  }

  return (
    <div className="compare-container">
      <div className="card input-card">
        <h2>⚖️ Compare Sequences</h2>
        
        <p className="function-description">
          Compares two DNA sequences to measure their similarity or differences.
          <strong> Hamming distance counts the number of positions where bases differ (for same-length sequences).</strong>
          <strong> Levenshtein distance allows insertions, deletions, and substitutions (works for different lengths).</strong>
          This is useful for:
          <strong> Finding mutations, identifying related species, detecting sequence variations, 
          and validating DNA sequences.</strong> The lower the distance score, the more similar the sequences.
        </p>
        
        <div className="sequence-group">
          <label>Sequence 1:</label>
          <textarea
            value={seq1}
            onChange={(e) => setSeq1(e.target.value.toUpperCase())}
            placeholder="Enter first DNA sequence..."
            rows="4"
          />
          <div className="seq-info">{seq1.length} bp</div>
        </div>

        <div className="swap-button-container">
          <button className="swap-btn" onClick={swapSequences} title="Swap sequences">
            ⇅ Swap
          </button>
        </div>

        <div className="sequence-group">
          <label>Sequence 2:</label>
          <textarea
            value={seq2}
            onChange={(e) => setSeq2(e.target.value.toUpperCase())}
            placeholder="Enter second DNA sequence..."
            rows="4"
          />
          <div className="seq-info">{seq2.length} bp</div>
        </div>

        <div className="method-selector">
          <label htmlFor="method">Comparison Method:</label>
          <select 
            id="method"
            value={method} 
            onChange={(e) => setMethod(e.target.value)}
          >
            <option value="levenshtein">Levenshtein (works with different lengths)</option>
            <option value="hamming">Hamming (requires same length)</option>
          </select>
          <div className="method-help">
            {method === 'hamming' 
              ? '✓ Counts positions where bases differ (requires same length sequences)'
              : '✓ Calculates minimum edits needed (insertions, deletions, substitutions)'}
          </div>
        </div>

        <button 
          className="btn-primary" 
          onClick={handleCompare}
          disabled={loading}
        >
          {loading ? <span className="loading"></span> : '⚖️'} Compare
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {results && (
        <div className="card result-card">
          <h3>📊 Comparison Results</h3>
          
          <div className="sequences-display">
            <div className="sequence-display">
              <label>Sequence 1 ({results.seq1_length} bp)</label>
              <div className="mono">{seq1}</div>
            </div>
            <div className="vs-text">vs</div>
            <div className="sequence-display">
              <label>Sequence 2 ({results.seq2_length} bp)</label>
              <div className="mono">{seq2}</div>
            </div>
          </div>

          <div className="results-grid">
            <div className="result-box">
              <div className="result-label">Method</div>
              <div className="result-value">{results.method.charAt(0).toUpperCase() + results.method.slice(1)}</div>
            </div>
            <div className="result-box">
              <div className="result-label">Distance</div>
              <div className="result-value distance">{results.distance}</div>
            </div>
            <div className="result-box">
              <div className="result-label">Similarity</div>
              <div className="result-value similarity">{results.similarity}%</div>
            </div>
          </div>

          <div className="similarity-bar-container">
            <label>Similarity Score</label>
            <div className="similarity-bar">
              <div 
                className="similarity-bar-fill" 
                style={{ width: `${results.similarity}%` }}
              >
                {results.similarity > 10 && <span>{results.similarity.toFixed(1)}%</span>}
              </div>
            </div>
          </div>

          <div className="interpretation">
            <h4>Interpretation</h4>
            {results.similarity === 100 ? (
              <p>✓ Sequences are identical</p>
            ) : results.similarity >= 90 ? (
              <p>✓ Sequences are highly similar (minor differences)</p>
            ) : results.similarity >= 75 ? (
              <p>✓ Sequences are similar (moderate differences)</p>
            ) : results.similarity >= 50 ? (
              <p>⚠ Sequences have significant differences</p>
            ) : (
              <p>✗ Sequences are very different</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
