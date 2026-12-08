import { useEffect, useState } from 'react'
import './App.css'

type ApiStatus = 'checking' | 'online' | 'offline'

type HealthResponse = {
  status: string
}

function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking')

  useEffect(() => {
    const controller = new AbortController()
    const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

    async function checkApi() {
      try {
        const response = await fetch(`${apiUrl}/api/health`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`API responded with ${response.status}`)
        }

        const health = (await response.json()) as HealthResponse
        setApiStatus(health.status === 'ok' ? 'online' : 'offline')
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return
        }

        setApiStatus('offline')
      }
    }

    void checkApi()
    return () => controller.abort()
  }, [])

  const statusLabel = {
    checking: 'Checking API',
    online: 'API connected',
    offline: 'API unavailable',
  }[apiStatus]

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="GeoAssist home">
          <span className="brand-mark" aria-hidden="true">
            G
          </span>
          <span>GeoAssist</span>
        </a>
        <div className={`api-status api-status--${apiStatus}`} role="status">
          <span className="status-dot" aria-hidden="true" />
          {statusLabel}
        </div>
      </header>

      <section className="welcome">
        <p className="eyebrow">YOUR GEOLOCATION WORKSPACE</p>
        <h1>Know where help is needed.</h1>
        <p className="welcome-copy">
          GeoAssist brings locations, requests, and on-the-ground response into
          one clear view.
        </p>
      </section>

      <section className="workspace" aria-label="Workspace overview">
        <div className="map-card">
          <div className="map-grid" aria-hidden="true">
            <span className="map-pin map-pin--one" />
            <span className="map-pin map-pin--two" />
            <span className="map-pin map-pin--three" />
            <span className="map-route" />
          </div>
          <div className="map-caption">
            <span className="map-caption-icon" aria-hidden="true">
              +
            </span>
            <div>
              <strong>Your map starts here</strong>
              <p>Connect the API and add your first location.</p>
            </div>
          </div>
        </div>

        <aside className="side-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h2>Workspace</h2>
            </div>
            <span className="panel-icon" aria-hidden="true">
              ↗
            </span>
          </div>
          <div className="overview-row">
            <span className="row-icon row-icon--blue" aria-hidden="true">
              ◉
            </span>
            <div>
              <strong>Locations</strong>
              <p>Places you manage</p>
            </div>
            <span className="row-count">—</span>
          </div>
          <div className="overview-row">
            <span className="row-icon row-icon--orange" aria-hidden="true">
              ◇
            </span>
            <div>
              <strong>Requests</strong>
              <p>Items needing attention</p>
            </div>
            <span className="row-count">—</span>
          </div>
          <div className="overview-row">
            <span className="row-icon row-icon--green" aria-hidden="true">
              ◎
            </span>
            <div>
              <strong>Team members</strong>
              <p>People in your workspace</p>
            </div>
            <span className="row-count">—</span>
          </div>
          <p className="panel-note">Your workspace is ready to set up.</p>
        </aside>
      </section>

      <footer className="footer">
        <span>GeoAssist</span>
        <span>Location-aware support, made simple.</span>
      </footer>
    </main>
  )
}

export default App
