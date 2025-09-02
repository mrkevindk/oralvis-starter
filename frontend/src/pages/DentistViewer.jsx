import React, { useState, useEffect } from 'react';
import { getScans, getPdf, setToken } from '../api';

export default function DentistViewer() {
  const [scans, setScans] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('oralvis_token');
    if (token) setToken(token);
    fetchScans();
  }, []);

  async function fetchScans() {
    try {
      const res = await getScans();
      setScans(res.data.scans);
    } catch (err) {
      alert(err.response?.data?.error || 'Fetch error');
    }
  }

  async function downloadPdf(id) {
    try {
      const res = await getPdf(id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `scan_${id}.pdf`;
      a.click();
    } catch (err) {
      alert('PDF failed');
    }
  }

  return (
    <div>
      <h2>Dentist — Scans</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
        {scans.map(s => (
          <div key={s.id} style={{ border: '1px solid #ddd', padding: 8 }}>
            <img src={s.image_url} alt="thumb" style={{ width: '100%', height: 160, objectFit: 'cover' }} />
            <h4>{s.patient_name} ({s.patient_id})</h4>
            <div>{s.scan_type} — {s.region}</div>
            <div>{new Date(s.uploaded_at).toLocaleString()}</div>
            <button onClick={() => window.open(s.image_url, '_blank')}>View Full Image</button>
            <button onClick={() => downloadPdf(s.id)}>Download PDF</button>
          </div>
        ))}
      </div>
    </div>
  );
}
