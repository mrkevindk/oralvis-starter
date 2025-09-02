import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, setToken } from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login(email, password);
      const { token, role } = res.data;
      localStorage.setItem('oralvis_token', token);
      localStorage.setItem('oralvis_role', role);
      setToken(token);
      if (role === 'technician') nav('/upload'); else nav('/viewer');
    } catch (err) {
      alert(err.response?.data?.error || 'Login failed');
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 400 }}>
      <h2>Login</h2>
      <div>
        <label>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div>
        <label>Password</label>
        <input value={password} onChange={e => setPassword(e.target.value)} type="password" />
      </div>
      <button type="submit">Login</button>
      <div style={{ marginTop: 10 }}>
        <small>Test accounts: tech@example.com / techpass (technician), dentist@example.com / dentistpass (dentist)</small>
      </div>
    </form>
  );
}
