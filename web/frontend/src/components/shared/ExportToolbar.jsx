import React from 'react'
import { IconDownload } from './Icons'
import './ExportToolbar.css'

export default function ExportToolbar({ onExportPng, onExportCsv, onExportPdf, disabled }) {
  return (
    <div className="export-toolbar" role="toolbar" aria-label="Export options">
      <span className="export-label">Export:</span>
      {onExportPng && (
        <button className="export-btn" onClick={onExportPng} disabled={disabled} title="Export chart as PNG">
          <IconDownload /> PNG
        </button>
      )}
      {onExportCsv && (
        <button className="export-btn" onClick={onExportCsv} disabled={disabled} title="Export data as CSV">
          <IconDownload /> CSV
        </button>
      )}
      {onExportPdf && (
        <button className="export-btn" onClick={onExportPdf} disabled={disabled} title="Export report as PDF">
          <IconDownload /> PDF
        </button>
      )}
    </div>
  )
}
