import React from 'react'
import MetricCard from '../shared/MetricCard'
import './StatisticsDashboard.css'

export default function StatisticsDashboard({ stats, proteinLength, orfCount }) {
  return (
    <div className="stats-dashboard">
      <h4 className="dashboard-title">Statistics Dashboard</h4>
      <div className="dashboard-grid">
        <MetricCard label="Total Nucleotides" value={stats.length?.toLocaleString()} variant="default" />
        <MetricCard label="GC Content" value={stats.gc_content?.toFixed(1)} unit="%" variant="gc" />
        <MetricCard label="AT Content" value={stats.at_content?.toFixed(1)} unit="%" variant="at" />
        {proteinLength != null && (
          <MetricCard label="Protein Length" value={proteinLength} unit="aa" variant="success" />
        )}
        {orfCount != null && (
          <MetricCard label="ORF Count" value={orfCount} variant="success" />
        )}
        <MetricCard label="A Count" value={stats.a_count} variant="a" />
        <MetricCard label="T Count" value={stats.t_count} variant="t" />
        <MetricCard label="G Count" value={stats.g_count} variant="g" />
        <MetricCard label="C Count" value={stats.c_count} variant="c" />
      </div>
    </div>
  )
}
