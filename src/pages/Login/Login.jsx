import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Lottie from 'lottie-react';
import animationData from '/src/assets/login-animation.json';
import './Login.css';
import { api } from '../../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      localStorage.setItem('ss_token', data.token);
      localStorage.setItem('ss_user', JSON.stringify(data.user));
      nav('/');
    } else {
      alert(data.error || 'Login failed');
    }
  }

  return (
    <div className="login-page">
      <div className="left-section">
        <div className="brand">
          <h1>
            Slot<span>Swapper</span>
          </h1>
          <p className="tagline">Smart Scheduling Made Simple</p>
        </div>

        <form onSubmit={submit} className="login-form">
          <h2>Welcome Back</h2>
          <p className="sub">Sign in to continue</p>

          <label>Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className='input'
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className='input'
          />

          <button type="submit" className="login-btn">
            Log In
          </button>

          <p className="signup">
            New here?{' '}
            <span onClick={() => nav('/signup')} className="signup-link">
              Create account
            </span>
          </p>
        </form>
      </div>

      <div className="right-section">
        <div className="floating-blob"></div>
        <Lottie animationData={animationData} loop className="illustration" />
      </div>
    </div>
  );
}
