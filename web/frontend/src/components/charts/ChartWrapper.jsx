import React, { useRef } from 'react'
import ExportToolbar from '../shared/ExportToolbar'
import { exportChartPng } from '../../utils/exportUtils'
import './ChartWrapper.css'

export default function ChartWrapper({
  children,
  title,
  exportFilename,
  onExportCsv,
  onExportPdf,
  exportSectionId,
}) {
  const chartRef = useRef(null)

  const handlePng = () => {
    if (chartRef.current) {
      exportChartPng(chartRef, exportFilename || 'dna-chart.png')
    }
  }

  return (
    <div className="chart-wrapper" id={exportSectionId}>
      <div className="chart-wrapper-header">
        {title && <h4 className="chart-title">{title}</h4>}
        <ExportToolbar
          onExportPng={exportFilename ? handlePng : undefined}
          onExportCsv={onExportCsv}
          onExportPdf={onExportPdf}
        />
      </div>
      <div className="chart-plot" ref={chartRef}>
        {children}
      </div>
    </div>
  )
}
