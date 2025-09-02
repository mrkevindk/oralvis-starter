import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import App from './App'
import Login from './pages/Login'
import TechnicianUpload from './pages/TechnicianUpload'
import DentistViewer from './pages/DentistViewer'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Navigate to="/login" />} />
          <Route path="login" element={<Login />} />
          <Route path="upload" element={<TechnicianUpload />} />
          <Route path="viewer" element={<DentistViewer />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
