import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Lottie from 'lottie-react';
import animationData from '/src/assets/signup-animation.json';
import { api } from '../../api';  // ✅ use helper
import './Signup.css';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    try {
      const data = await api('/auth/signup', {   // ✅ now uses API_BASE
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });

      if (data.token) {
        localStorage.setItem('ss_token', data.token);
        localStorage.setItem('ss_user', JSON.stringify(data.user));
        nav('/');
      } else {
        alert(data.error || 'Signup failed');
      }
    } catch (err) {
      console.error('Signup error:', err);
      alert('Something went wrong during signup.');
    }
  }

  return (
    <div className="signup-page">
      <div className="left-section">
        <div className="brand">
          <h1>
            Slot<span>Swapper</span>
          </h1>
          <p className="tagline">Create your account and start swapping!</p>
        </div>

        <form onSubmit={submit} className="signup-form">
          <h2>Get Started</h2>
          <p className="sub">Sign up to create your account</p>

          <label>Name</label>
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="input"
          />

          <label>Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input"
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="input"
          />

          <button type="submit" className="signup-btn">
            Sign Up
          </button>

          <p className="login">
            Already have an account?{' '}
            <span onClick={() => nav('/login')} className="login-link">
              Log In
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
