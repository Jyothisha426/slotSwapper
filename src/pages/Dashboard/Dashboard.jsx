import React, { useEffect, useState } from 'react';
import './Dashboard.css';
import { api } from '../../api';

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: '', startTime: '', endTime: '' });
  const [editing, setEditing] = useState(null);

  async function load() {
    const data = await api('/events', { method: 'GET' });
    setEvents(data || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    const body = {
      ...form,
      startTime: new Date(form.startTime).getTime(),
      endTime: new Date(form.endTime).getTime(),
    };
    if (editing) {
      await api(`/events/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setEditing(null);
    } else {
      await api('/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    }
    setForm({ title: '', startTime: '', endTime: '' });
    load();
  }

  async function makeSwappable(ev) {
    await api(`/events/${ev.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'SWAPPABLE' }),
    });
    load();
  }

  async function remove(ev) {
    if (!confirm('Delete this event?')) return;
    await api(`/events/${ev.id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Your Events</h2>

      <form onSubmit={submit} className="event-form">
        <input
          placeholder="Event Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <label>Start</label>
        <input
          type="datetime-local"
          value={form.startTime}
          onChange={(e) => setForm({ ...form, startTime: e.target.value })}
          required
        />
        <label>End</label>
        <input
          type="datetime-local"
          value={form.endTime}
          onChange={(e) => setForm({ ...form, endTime: e.target.value })}
          required
        />
        <button className="btn-primary" type="submit">
          {editing ? 'Update Event' : 'Create Event'}
        </button>
      </form>

      <div className="events-list">
        {events.length === 0 ? (
          <p className="no-events">No events yet. Add one above!</p>
        ) : (
          events.map((ev) => (
            <div key={ev.id} className="event-card">
              <div className="event-header">
                <h3>{ev.title}</h3>
                <span className={`status ${ev.status.toLowerCase()}`}>
                  {ev.status}
                </span>
              </div>
              <p className="event-time">
                {new Date(ev.startTime).toLocaleString()} —{' '}
                {new Date(ev.endTime).toLocaleString()}
              </p>

              <div className="event-actions">
                {ev.status === 'BUSY' && (
                  <button
                    className="btn-primary"
                    onClick={() => makeSwappable(ev)}
                  >
                    Make Swappable
                  </button>
                )}
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setEditing(ev);
                    setForm({
                      title: ev.title,
                      startTime: new Date(ev.startTime)
                        .toISOString()
                        .slice(0, 16),
                      endTime: new Date(ev.endTime).toISOString().slice(0, 16),
                    });
                  }}
                >
                  Edit
                </button>
                <button className="btn-delete" onClick={() => remove(ev)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
