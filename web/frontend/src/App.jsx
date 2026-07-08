import React, { useState, useEffect } from 'react'
import { apiClient } from './api'
import Analyze from './components/Analyze'
import Translate from './components/Translate'
import MotifFinder from './components/MotifFinder'
import ORFFinder from './components/ORFFinder'
import Compare from './components/Compare'
import { IconAnalyze, IconTranslate, IconMotif, IconORF, IconCompare } from './components/shared/Icons'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('analyze')
  const [apiStatus, setApiStatus] = useState('checking')

  useEffect(() => {
    apiClient.health()
      .then(() => setApiStatus('ok'))
      .catch(() => setApiStatus('error'))
  }, [])

  const tabs = [
    { id: 'analyze', label: 'Sequence Analysis', Icon: IconAnalyze },
    { id: 'translate', label: 'Translation', Icon: IconTranslate },
    { id: 'motif', label: 'Motif Search', Icon: IconMotif },
    { id: 'orfs', label: 'ORF Finder', Icon: IconORF },
    { id: 'compare', label: 'Compare', Icon: IconCompare },
  ]

  return (
    <div className="app">
      <header className="header">
        <div className="header-wrapper">
          <div className="logo-section">
            <div className="logo" aria-hidden="true">🧬</div>
            <div>
              <h1>DNA Sequence Analyzer</h1>
              <p>Professional DNA sequence analysis and visualization</p>
            </div>
          </div>
          <div className={`status-indicator ${apiStatus}`} role="status" aria-live="polite">
            <span className="status-dot" aria-hidden="true"></span>
            <span className="status-text">
              {apiStatus === 'ok' ? 'API Online' : apiStatus === 'checking' ? 'Connecting...' : 'Offline'}
            </span>
          </div>
        </div>
      </header>

      <nav className="nav-tabs" role="navigation" aria-label="Analysis modules">
        <div className="nav-container">
          {tabs.map((tab) => {
            const Icon = tab.Icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                className={`nav-tab ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                title={tab.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="tab-icon"><Icon /></span>
                <span className="tab-label">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <main className="main-content">
        <div className="content-wrapper">
          {activeTab === 'analyze' && <Analyze />}
          {activeTab === 'translate' && <Translate />}
          {activeTab === 'motif' && <MotifFinder />}
          {activeTab === 'orfs' && <ORFFinder />}
          {activeTab === 'compare' && <Compare />}
        </div>
      </main>

      <footer className="app-footer">
        <p>DNA Sequence Analyzer &bull; Built with React, Flask &amp; Python</p>
      </footer>
    </div>
  )
}

export default App
