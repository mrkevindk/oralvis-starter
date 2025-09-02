import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export default function App() {
  return (
    <div style={{ padding: 20 }}>
      <h1>OralVis</h1>
      <nav style={{ marginBottom: 20 }}>
        <Link to="/login">Login</Link> | <Link to="/upload">Technician Upload</Link> | <Link to="/viewer">Dentist Viewer</Link>
      </nav>
      <Outlet />
    </div>
  );
}
