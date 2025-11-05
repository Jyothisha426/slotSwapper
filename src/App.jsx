import React from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Signup from './pages/Signup/Signup'
import Login from './pages/Login/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import Marketplace from './pages/Marketplace/Marketplace'
import Requests from './pages/Requests/Requests'
import { AuthProvider, useAuth } from './state/auth'
import './App.css'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <header className="navbar">
        <div className="navbar-left">
          <h1 className="app-logo">SlotSwapper</h1>
        </div>
        <nav className="nav-links">
          <Link to="/">Dashboard</Link>
          <Link to="/marketplace">Marketplace</Link>
          <Link to="/requests">Requests</Link>
        </nav>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/marketplace" element={<PrivateRoute><Marketplace /></PrivateRoute>} />
          <Route path="/requests" element={<PrivateRoute><Requests /></PrivateRoute>} />
        </Routes>
      </main>
    </AuthProvider>
  )
}
