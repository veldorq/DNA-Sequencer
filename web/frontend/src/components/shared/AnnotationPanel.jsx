import React, { useState } from 'react'
import CollapsiblePanel from './CollapsiblePanel'
import { annotationToCsv, annotationToJson } from '../../utils/annotationEngine'
import { downloadCsv } from '../../utils/exportUtils'
import './AnnotationPanel.css'

export default function AnnotationPanel({ annotation, onJumpTo, highlightFeature }) {
  const [expandedSection, setExpandedSection] = useState('quick')

  if (!annotation) return null

  const toggle = (section) => setExpandedSection(expandedSection === section ? null : section)

  const handleExportJson = () => {
    const blob = new Blob([annotationToJson(annotation)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sequence-annotation.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="annotation-panel">
      <div className="annotation-header">
        <h3>📊 Sequence Annotation</h3>
        <div className="annotation-actions">
          <button type="button" className="ann-btn" onClick={() => downloadCsv(annotationToCsv(annotation), 'annotation.csv')}>
            CSV
          </button>
          <button type="button" className="ann-btn" onClick={handleExportJson}>JSON</button>
        </div>
      </div>

      <div className="quick-stats-card">
        {annotation.quickStats.map((stat) => (
          <div key={stat.label} className="quick-stat-row">
            <span className="qs-icon" aria-hidden="true">{stat.icon}</span>
            <span className="qs-label">{stat.label}</span>
            <span className="qs-value">
              {stat.value}
              {stat.badge && <span className="qs-badge">{stat.badge}</span>}
            </span>
          </div>
        ))}
      </div>

      <CollapsiblePanel title="Molecular Properties" defaultOpen={expandedSection === 'molecular'} id="ann-molecular">
        <div className="molecular-grid">
          {annotation.molecular.map((m) => (
            <div key={m.label} className="molecular-item">
              <div className="mol-label">{m.label}</div>
              <div className="mol-value">{m.value}</div>
              <div className="mol-desc">{m.desc}</div>
            </div>
          ))}
        </div>
      </CollapsiblePanel>

      <CollapsiblePanel title="Biological Interpretation" variant="summary" defaultOpen id="ann-interpretation">
        <div className="interpretation-block">
          {annotation.interpretation.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </CollapsiblePanel>

      {annotation.warnings.length > 0 && (
        <CollapsiblePanel title="Quality Warnings" defaultOpen id="ann-warnings">
          <div className="warnings-list">
            {annotation.warnings.map((w, i) => (
              <button
                key={i}
                type="button"
                className="warning-item"
                onClick={() => w.start != null && onJumpTo?.(w.start)}
              >
                <span className="warning-icon" aria-hidden="true">⚠</span>
                {w.text}
              </button>
            ))}
          </div>
        </CollapsiblePanel>
      )}

      <CollapsiblePanel title={`Found Features (${annotation.features.length})`} defaultOpen id="ann-features">
        <div className="features-list">
          {annotation.features.length === 0 ? (
            <p className="features-empty">No features detected. Try lowering ORF minimum length.</p>
          ) : (
            annotation.features.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`feature-item type-${f.type} ${highlightFeature === f.id ? 'active' : ''}`}
                onClick={() => onJumpTo?.(f.start, f.id)}
              >
                <span className={`feature-dot type-${f.type}`} />
                {f.label}
              </button>
            ))
          )}
        </div>
      </CollapsiblePanel>
    </div>
  )
}
