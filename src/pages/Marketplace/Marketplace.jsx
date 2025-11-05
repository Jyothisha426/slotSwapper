import React, { useEffect, useState } from 'react';
import { useAuth } from '../../state/auth';
import { api } from '../../api';
import './Marketplace.css';

export default function Marketplace() {
  const [slots, setSlots] = useState([]);
  const [mySwappables, setMySwappables] = useState([]);
  const [modal, setModal] = useState(null); // {theirSlot, mySlotId}

  async function load() {
    const s = await api('/swappable-slots', { method: 'GET' });
    setSlots(s || []);
    const mine = await api('/events', { method: 'GET' });
    setMySwappables((mine || []).filter((x) => x.status === 'SWAPPABLE'));
  }

  useEffect(() => {
    load();
  }, []);

  function openRequest(their) {
    setModal({ their });
  }

  async function sendRequest(mySlotId) {
    const res = await api('/swap-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mySlotId, theirSlotId: modal.their.id }),
    });
    if (res.error) alert(res.error);
    else {
      alert('Request sent!');
      setModal(null);
      load();
    }
  }

  return (
    <div className="marketplace-container">
      <h2 className="marketplace-title">🕒 Swappable Slots Marketplace</h2>

      <div className="slot-grid">
        {slots.length === 0 ? (
          <p className="no-slots">No swappable slots available right now.</p>
        ) : (
          slots.map((s) => (
            <div key={s.id} className="slot-card">
              <h3>{s.title}</h3>
              <p className="owner">By <strong>{s.ownerName}</strong></p>
              <p className="time">
                {new Date(s.startTime).toLocaleString()} —{' '}
                {new Date(s.endTime).toLocaleString()}
              </p>
              <button className="btn-primary" onClick={() => openRequest(s)}>
                Request Swap
              </button>
            </div>
          ))
        )}
      </div>

      {modal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Offer a SWAPPABLE Slot for:</h3>
            <p className="modal-slot-name">"{modal.their.title}"</p>

            <div className="offer-list">
              {mySwappables.length === 0 ? (
                <p className="no-swappables">
                  You have no swappable slots. Mark one as swappable in your Dashboard.
                </p>
              ) : (
                mySwappables.map((m) => (
                  <div key={m.id} className="offer-card">
                    <h4>{m.title}</h4>
                    <p>{new Date(m.startTime).toLocaleString()}</p>
                    <button
                      className="btn-primary small"
                      onClick={() => sendRequest(m.id)}
                    >
                      Offer this
                    </button>
                  </div>
                ))
              )}
            </div>

            <button className="btn-secondary" onClick={() => setModal(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
