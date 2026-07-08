import React from 'react'
import CollapsiblePanel from '../shared/CollapsiblePanel'
import NucleotideCharts from './NucleotideCharts'
import GCATCharts from './GCATCharts'
import AminoAcidChart from './AminoAcidChart'
import ORFMapChart from './ORFMapChart'
import MotifMapChart from './MotifMapChart'
import './VisualizationDashboard.css'

export default function VisualizationDashboard({
  stats,
  sequence,
  annotation,
  protein,
  onExportCsv,
}) {
  if (!stats) return null

  return (
    <div className="viz-dashboard">
      <h3 className="viz-dashboard-title">Interactive Visualizations Dashboard</h3>

      <CollapsiblePanel title="1. Nucleotide Composition" variant="charts" defaultOpen id="viz-nucleotide">
        <NucleotideCharts stats={stats} onExportCsv={onExportCsv} />
      </CollapsiblePanel>

      <CollapsiblePanel title="2. GC vs AT Ratio" variant="charts" defaultOpen id="viz-gcat">
        <GCATCharts stats={stats} sequence={sequence} />
      </CollapsiblePanel>

      {protein && (
        <CollapsiblePanel title="3. Amino Acid Frequency" variant="charts" defaultOpen id="viz-aa">
          <AminoAcidChart protein={protein} />
        </CollapsiblePanel>
      )}

      {annotation?.orfs && (
        <CollapsiblePanel title="4. ORF Genome Map (6 Frames)" variant="charts" defaultOpen id="viz-orf">
          <ORFMapChart orfData={annotation.orfs} sequenceLength={sequence?.length} minLength={100} />
        </CollapsiblePanel>
      )}

      {annotation?.motifs && (
        <CollapsiblePanel title="5. Motif Location Map" variant="charts" defaultOpen id="viz-motif">
          <MotifMapChart motifs={annotation.motifs} sequenceLength={sequence?.length} />
        </CollapsiblePanel>
      )}
    </div>
  )
}
