import React, { useEffect, useState } from 'react'
import { useAuth } from '../../state/auth'
import { api } from '../../api'
import './Requests.css'

export default function Requests() {
  const [incoming, setIncoming] = useState([])
  const [outgoing, setOutgoing] = useState([])

  async function load() {
    const d = await api('/swap-requests', { method: 'GET' })
    setIncoming(d.incoming || [])
    setOutgoing(d.outgoing || [])
  }

  useEffect(() => { load() }, [])

  async function respond(id, accept) {
    const r = await api('/swap-response/' + id, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accept })
    })
    if (r.error) alert(r.error)
    else {
      alert('Responded: ' + JSON.stringify(r))
      load()
    }
  }

  return (
    <div className="requests-container">
      <h2 className="requests-title">Swap Requests</h2>

      <section className="requests-section">
        <h3 className="section-title">Incoming Requests</h3>
        {incoming.length === 0 && (
          <p className="no-requests">No incoming requests yet.</p>
        )}
        {incoming.map(i => (
          <div key={i.id} className="request-card">
            <div className="request-info">
              <strong>{i.fromName}</strong> wants to swap{' '}
              <em>{i.myTitle}</em> for your <em>{i.theirTitle}</em>
            </div>
            <div className={`status-badge ${i.status.toLowerCase()}`}>
              {i.status}
            </div>
            {i.status === 'PENDING' && (
              <div className="action-buttons">
                <button
                  className="btn btn-accept"
                  onClick={() => respond(i.id, true)}
                >
                  Accept
                </button>
                <button
                  className="btn btn-reject"
                  onClick={() => respond(i.id, false)}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </section>

      <section className="requests-section">
        <h3 className="section-title">Outgoing Requests</h3>
        {outgoing.length === 0 && (
          <p className="no-requests">No outgoing requests yet.</p>
        )}
        {outgoing.map(o => (
          <div key={o.id} className="request-card">
            <div className="request-info">
              You offered <em>{o.myTitle}</em> to{' '}
              <strong>{o.toName}</strong> for <em>{o.theirTitle}</em>
            </div>
            <div className={`status-badge ${o.status.toLowerCase()}`}>
              {o.status}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
