/** Publication-grade chart theme — industry-standard nucleotide colors */

export const NUCLEOTIDE_COLORS = {
  A: '#4CAF50',
  T: '#FF6B6B',
  G: '#FFD93D',
  C: '#6C5CE7',
}

export const GC_COLOR = '#3498DB'
export const AT_COLOR = '#E74C3C'

export const CHART_COLORS = ['#6366F1', '#3498DB', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6']

export const baseLayout = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(0,0,0,0)',
  font: {
    family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    size: 12,
    color: '#374151',
  },
  margin: { t: 45, r: 24, b: 50, l: 55 },
  hoverlabel: {
    bgcolor: '#0F172A',
    font: { color: '#F1F5F9', size: 12 },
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
    width: 900,
    scale: 2,
  },
}

export const chartAnimation = {
  transition: { duration: 600, easing: 'cubic-in-out' },
  frame: { duration: 600 },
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

export function getGcLabel(gc) {
  if (gc < 35) return 'AT-rich'
  if (gc > 65) return 'GC-rich'
  return 'Balanced'
}
