import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'
import './Auth.css'

const Login: React.FC = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ [k: string]: string }>({})
  const [modal, setModal] = useState<{ open: boolean; message: string; success: boolean }>({
    open: false,
    message: '',
    success: false,
  })

  const validate = () => {
    const e: { [k: string]: string } = {}
   if (!username.trim()) e.username = 'Username is required.'
    if (!password) e.password = 'Password is required.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    const res = login(username, password)
    setModal({ open: true, message: res.message, success: res.ok })
  }

  const closeModal = () => {
    const wasSuccess = modal.success
    setModal({ open: false, message: '', success: false })
    if (wasSuccess) navigate('/dashboard')
  }

  return (
    <div className="page-wrap auth-page">
      <Modal open={modal.open} message={modal.message} onClose={closeModal} />
      <div className="container auth-container">
        <form className="card auth-card rise" onSubmit={handleSubmit}>
          <h2>Welcome Back</h2>
          <p className="auth-sub">Log in to access your dashboard.</p>

          <div className="field">
            <label>Username</label>
<input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter your username" />
{errors.username && <span className="error">{errors.username}</span>}
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            {errors.password && <span className="error">{errors.password}</span>}
          </div>

          <button type="submit" className="btn full">Login</button>

          <p className="auth-footer-text">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
          <p className="auth-hint">Demo admin: Root Admin / Admin@123</p>
        </form>
      </div>
    </div>
  )
}

export default Login
