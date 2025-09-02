import React, { useState } from 'react';
import { uploadScan, setToken } from '../api';

export default function TechnicianUpload() {
  const [form, setForm] = useState({ patientName: '', patientId: '', scanType: 'RGB', region: 'Frontal' });
  const [file, setFile] = useState(null);

  React.useEffect(() => {
    const token = localStorage.getItem('oralvis_token');
    if (token) setToken(token);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please choose an image');
    const fd = new FormData();
    fd.append('patientName', form.patientName);
    fd.append('patientId', form.patientId);
    fd.append('scanType', form.scanType);
    fd.append('region', form.region);
    fd.append('scanImage', file);

    try {
      const res = await uploadScan(fd);
      alert('Upload success');
    } catch (err) {
      alert(err.response?.data?.error || 'Upload failed');
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 500 }}>
      <h2>Technician — Upload Scan</h2>
      <div>
        <label>Patient Name</label>
        <input value={form.patientName} onChange={e => setForm({...form, patientName: e.target.value})} />
      </div>
      <div>
        <label>Patient ID</label>
        <input value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})} />
      </div>
      <div>
        <label>Scan Type</label>
        <select value={form.scanType} onChange={e => setForm({...form, scanType: e.target.value})}>
          <option>RGB</option>
        </select>
      </div>
      <div>
        <label>Region</label>
        <select value={form.region} onChange={e => setForm({...form, region: e.target.value})}>
          <option>Frontal</option>
          <option>Upper Arch</option>
          <option>Lower Arch</option>
        </select>
      </div>
      <div>
        <label>Scan Image (JPG/PNG)</label>
        <input type="file" accept="image/png,image/jpeg" onChange={e => setFile(e.target.files[0])} />
      </div>
      <button type="submit">Upload</button>
    </form>
  );
}
