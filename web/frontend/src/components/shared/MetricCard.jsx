import React from 'react'
import './MetricCard.css'

const VARIANT_COLORS = {
  default: 'var(--primary)',
  gc: '#1565c0',
  at: '#c62828',
  a: '#2e7d32',
  t: '#c62828',
  g: '#f9a825',
  c: '#1565c0',
  success: 'var(--success)',
}

export default function MetricCard({ label, value, unit, variant = 'default', icon }) {
  const color = VARIANT_COLORS[variant] || VARIANT_COLORS.default

  return (
    <div className="metric-card" style={{ '--metric-accent': color }}>
      {icon && <div className="metric-icon">{icon}</div>}
      <div className="metric-value">
        {value}
        {unit && <span className="metric-unit">{unit}</span>}
      </div>
      <div className="metric-label">{label}</div>
    </div>
  )
}
