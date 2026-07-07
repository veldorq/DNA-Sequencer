import React, { useState, useEffect } from 'react'
import { apiClient } from './api'
import Analyze from './components/Analyze'
import Translate from './components/Translate'
import MotifFinder from './components/MotifFinder'
import ORFFinder from './components/ORFFinder'
import Compare from './components/Compare'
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
    { id: 'analyze', label: 'Sequence Analysis', icon: '📊' },
    { id: 'translate', label: 'Translation', icon: '🔄' },
    { id: 'motif', label: 'Motif Search', icon: '🔍' },
    { id: 'orfs', label: 'ORF Finder', icon: '🎯' },
    { id: 'compare', label: 'Compare', icon: '⚖️' },
  ]

  return (
    <div className="app">
      <header className="header">
        <div className="header-wrapper">
          <div className="logo-section">
            <div className="logo">🧬</div>
            <div>
              <h1>DNA Sequence Analyzer</h1>
              <p>Professional DNA sequence analysis and visualization</p>
            </div>
          </div>
          <div className={`status-indicator ${apiStatus}`}>
            <span className="status-dot"></span>
            <span className="status-text">
              {apiStatus === 'ok' ? 'API Online' : apiStatus === 'checking' ? 'Connecting...' : 'Offline'}
            </span>
          </div>
        </div>
      </header>

      <nav className="nav-tabs">
        <div className="nav-container">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              title={tab.label}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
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
        <p>DNA Sequence Analyzer • Built with React, Flask & Python</p>
      </footer>
    </div>
  )
}

export default App
