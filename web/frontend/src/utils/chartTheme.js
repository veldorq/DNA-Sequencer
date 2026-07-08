/** Shared Plotly layout config for scientific dashboard theme */

export const NUCLEOTIDE_COLORS = {
  A: '#2e7d32',
  T: '#c62828',
  G: '#f9a825',
  C: '#1565c0',
}

export const CHART_COLORS = ['#1e3a8a', '#0ea5e9', '#10b981', '#f59e0b', '#6366f1', '#ec4899']

export const baseLayout = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(0,0,0,0)',
  font: {
    family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    size: 12,
    color: '#374151',
  },
  margin: { t: 40, r: 20, b: 50, l: 50 },
  hoverlabel: {
    bgcolor: '#111827',
    font: { color: '#fff', size: 12 },
  },
}

export const baseConfig = {
  displayModeBar: true,
  displaylogo: false,
  modeBarButtonsToRemove: ['lasso2d', 'select2d'],
  responsive: true,
  toImageButtonOptions: {
    format: 'png',
    filename: 'dna-chart',
    height: 500,
    width: 800,
    scale: 2,
  },
}

export function nucleotideBarData(stats) {
  const total = stats.length || 1
  return {
    labels: ['A', 'T', 'G', 'C'],
    counts: [stats.a_count, stats.t_count, stats.g_count, stats.c_count],
    percentages: [
      ((stats.a_count / total) * 100).toFixed(1),
      ((stats.t_count / total) * 100).toFixed(1),
      ((stats.g_count / total) * 100).toFixed(1),
      ((stats.c_count / total) * 100).toFixed(1),
    ],
    colors: [NUCLEOTIDE_COLORS.A, NUCLEOTIDE_COLORS.T, NUCLEOTIDE_COLORS.G, NUCLEOTIDE_COLORS.C],
  }
}
