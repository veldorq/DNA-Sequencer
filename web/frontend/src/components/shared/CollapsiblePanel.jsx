import React, { useState } from 'react'
import { IconChevron } from './Icons'
import './CollapsiblePanel.css'

export default function CollapsiblePanel({
  title,
  children,
  defaultOpen = true,
  badge,
  variant = 'default',
  id,
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section className={`collapsible-panel variant-${variant}`} id={id}>
      <button
        className="collapsible-header"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={`panel-${id || title}`}
      >
        <div className="collapsible-title-group">
          <h3>{title}</h3>
          {badge != null && <span className="collapsible-badge">{badge}</span>}
        </div>
        <IconChevron open={open} />
      </button>
      <div
        id={`panel-${id || title}`}
        className={`collapsible-body ${open ? 'open' : 'closed'}`}
        aria-hidden={!open}
      >
        <div className="collapsible-content">{children}</div>
      </div>
    </section>
  )
}
