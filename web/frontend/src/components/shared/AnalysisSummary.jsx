import React from 'react'
import './AnalysisSummary.css'

export default function AnalysisSummary({ insights = [], warnings = [] }) {
  if (insights.length === 0 && warnings.length === 0) return null

  return (
    <div className="analysis-summary">
      <h4 className="summary-heading">Analysis Summary</h4>
      <div className="summary-items">
        {insights.map((item, i) => (
          <div key={`i-${i}`} className={`summary-item type-${item.type}`}>
            <span className="summary-icon" aria-hidden="true">
              {item.type === 'success' ? '✓' : 'ℹ'}
            </span>
            <span>{item.text}</span>
          </div>
        ))}
        {warnings.map((item, i) => (
          <div key={`w-${i}`} className="summary-item type-warning">
            <span className="summary-icon" aria-hidden="true">⚠</span>
            <span>{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
