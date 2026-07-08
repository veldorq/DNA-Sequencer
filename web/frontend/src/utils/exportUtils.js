/** Export utilities for charts and reports */

export function downloadCsv(content, filename) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

import { Plotly } from '../components/charts/Plot'

export async function exportChartPng(plotRef, filename = 'dna-chart.png') {
  if (!plotRef?.current) return
  try {
    const gd = plotRef.current.querySelector('.js-plotly-plot') || plotRef.current.el || plotRef.current
    const dataUrl = await Plotly.toImage(gd, { format: 'png', width: 900, height: 500, scale: 2 })
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = filename
    link.click()
  } catch (err) {
    console.error('Chart PNG export failed:', err)
  }
}

export async function exportSectionPdf(elementId, filename = 'dna-report.pdf', title = 'DNA Analysis Report') {
  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ])

  const element = document.getElementById(elementId)
  if (!element) return

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  })

  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF('p', 'mm', 'a4')
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const margin = 15

  pdf.setFontSize(16)
  pdf.setTextColor(30, 58, 138)
  pdf.text(title, margin, 20)
  pdf.setFontSize(10)
  pdf.setTextColor(100, 100, 100)
  pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, 28)

  const imgWidth = pageWidth - margin * 2
  const imgHeight = (canvas.height * imgWidth) / canvas.width
  let yPos = 35

  if (imgHeight > pageHeight - yPos - margin) {
    const scaledHeight = pageHeight - yPos - margin
    pdf.addImage(imgData, 'PNG', margin, yPos, imgWidth, scaledHeight)
  } else {
    pdf.addImage(imgData, 'PNG', margin, yPos, imgWidth, imgHeight)
  }

  pdf.save(filename)
}
