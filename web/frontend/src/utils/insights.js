/** Generate biological interpretation insights from analysis results */

export function generateAnalyzeInsights(stats) {
  const insights = []
  const warnings = []

  if (stats.gc_content > 60) {
    insights.push({
      type: 'info',
      text: 'High GC content detected — typical of thermophilic organisms or GC-rich genomic regions.',
    })
  } else if (stats.gc_content < 35) {
    insights.push({
      type: 'info',
      text: 'Low GC content detected — may indicate AT-rich regions or certain viral genomes.',
    })
  } else {
    insights.push({
      type: 'success',
      text: `Balanced GC content (${stats.gc_content.toFixed(1)}%) within typical genomic range.`,
    })
  }

  const counts = [stats.a_count, stats.t_count, stats.g_count, stats.c_count]
  const maxCount = Math.max(...counts)
  const minCount = Math.min(...counts)
  if (maxCount > 0 && minCount / maxCount < 0.3) {
    warnings.push({
      type: 'warning',
      text: 'Highly skewed nucleotide composition — one or more bases are significantly underrepresented.',
    })
  }

  if (stats.length < 30) {
    warnings.push({
      type: 'warning',
      text: 'Short sequence — statistical measures may be less reliable for sequences under 30 bp.',
    })
  }

  if (stats.length > 10000) {
    insights.push({
      type: 'info',
      text: `Long sequence (${stats.length.toLocaleString()} bp) — consider ORF and motif analysis for functional annotation.`,
    })
  }

  const atSkew = stats.a_count - stats.t_count
  const gcSkew = stats.g_count - stats.c_count
  if (Math.abs(atSkew) > stats.length * 0.1) {
    insights.push({
      type: 'info',
      text: `AT skew detected (A−T = ${atSkew > 0 ? '+' : ''}${atSkew}) — may indicate replication strand bias.`,
    })
  }
  if (Math.abs(gcSkew) > stats.length * 0.1) {
    insights.push({
      type: 'info',
      text: `GC skew detected (G−C = ${gcSkew > 0 ? '+' : ''}${gcSkew}) — common near origins of replication.`,
    })
  }

  return { insights, warnings }
}

export function generateTranslateInsights(protein, dnaLength) {
  const insights = []
  const warnings = []

  if (protein.length === 0) {
    warnings.push({ type: 'warning', text: 'No amino acids translated — sequence may be too short for the selected frame.' })
  } else if (protein.length > 100) {
    insights.push({ type: 'success', text: `Long protein product (${protein.length} aa) — potential coding region identified.` })
  }

  if (protein.includes('*')) {
    warnings.push({ type: 'warning', text: 'Stop codon encountered during translation — output truncated at termination signal.' })
  }

  const startWithM = protein.startsWith('M')
  if (startWithM) {
    insights.push({ type: 'success', text: 'Translation begins with methionine (M) — consistent with a canonical start codon.' })
  }

  const codingEfficiency = ((protein.length * 3) / dnaLength) * 100
  if (codingEfficiency < 50 && dnaLength > 100) {
    insights.push({ type: 'info', text: `Reading frame covers ${codingEfficiency.toFixed(0)}% of sequence — try alternate frames for longer ORFs.` })
  }

  return { insights, warnings }
}

export function generateMotifInsights(count, motif, seqLength) {
  const insights = []
  const warnings = []

  if (count === 0) {
    warnings.push({ type: 'warning', text: `Motif "${motif}" not found in sequence.` })
  } else if (count === 1) {
    insights.push({ type: 'info', text: `Motif "${motif}" found once at a single position.` })
  } else {
    insights.push({ type: 'success', text: `Motif "${motif}" appears ${count} times — may indicate a recurring regulatory or structural element.` })
  }

  const density = (count * motif.length) / seqLength
  if (count > 5 && density > 0.05) {
    warnings.push({ type: 'warning', text: 'High motif density — verify this is not a low-complexity repeat region.' })
  }

  if (motif === 'ATG' && count > 3) {
    insights.push({ type: 'info', text: 'Multiple ATG start codons found — use ORF Finder to identify complete reading frames.' })
  }

  return { insights, warnings }
}

export function generateOrfInsights(orfs, minLength) {
  const insights = []
  const warnings = []

  if (orfs.length === 0) {
    warnings.push({ type: 'warning', text: `No ORFs ≥ ${minLength} bp found. Try lowering the minimum length threshold.` })
  } else {
    const longest = Math.max(...orfs.map((o) => o.length))
    insights.push({ type: 'success', text: `Found ${orfs.length} ORF${orfs.length > 1 ? 's' : ''} meeting the length criteria.` })
    if (longest > 300) {
      insights.push({ type: 'info', text: `Longest ORF is ${longest} bp — strong candidate for a protein-coding gene.` })
    }
    if (orfs.length > 5) {
      insights.push({ type: 'info', text: 'Multiple long ORFs found — sequence may contain several coding regions.' })
    }
  }

  return { insights, warnings }
}

export function generateCompareInsights(results) {
  const insights = []
  const warnings = []

  if (results.similarity === 100) {
    insights.push({ type: 'success', text: 'Sequences are identical — no mutations detected.' })
  } else if (results.similarity >= 95) {
    insights.push({ type: 'success', text: 'Very high similarity — likely same gene or closely related alleles.' })
  } else if (results.similarity >= 75) {
    insights.push({ type: 'info', text: 'Moderate similarity — sequences share significant homology with notable differences.' })
  } else {
    warnings.push({ type: 'warning', text: 'Low similarity — sequences may be from different genes or distantly related regions.' })
  }

  if (results.seq1_length !== results.seq2_length) {
    insights.push({
      type: 'info',
      text: `Length difference of ${Math.abs(results.seq1_length - results.seq2_length)} bp — indels may contribute to the distance score.`,
    })
  }

  return { insights, warnings }
}
