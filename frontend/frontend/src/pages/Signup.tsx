import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth, Role } from '../context/AuthContext'
import Modal from '../components/Modal'
import './Auth.css'

const Signup: React.FC = () => {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'user' as Role })
  const [errors, setErrors] = useState<{ [k: string]: string }>({})
  const [modal, setModal] = useState<{ open: boolean; message: string; success: boolean }>({
    open: false,
    message: '',
    success: false,
  })

  const validate = () => {
    const e: { [k: string]: string } = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!form.name.trim()) e.name = 'Name is required.'
    if (!emailRegex.test(form.email)) e.email = 'Enter a valid email.'
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters.'
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    const res = signup(form.name, form.email, form.password, form.role)
    setModal({ open: true, message: res.message, success: res.ok })
    if (res.ok) setForm({ name: '', email: '', password: '', confirm: '', role: 'user' })
  }

  const closeModal = () => {
    const wasSuccess = modal.success
    setModal({ open: false, message: '', success: false })
    if (wasSuccess) navigate('/login')
  }

  return (
    <div className="page-wrap auth-page">
      <Modal open={modal.open} message={modal.message} onClose={closeModal} />
      <div className="container auth-container">
        <form className="card auth-card rise" onSubmit={handleSubmit}>
          <h2>Create an Account</h2>
          <p className="auth-sub">Any number of members or admins can sign up. Admin accounts need approval.</p>

          <div className="field">
            <label>Full Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
            {errors.name && <span className="error">{errors.name}</span>}
          </div>
          <div className="field">
            <label>Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" />
            {errors.password && <span className="error">{errors.password}</span>}
          </div>
          <div className="field">
            <label>Confirm Password</label>
            <input type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} placeholder="Repeat password" />
            {errors.confirm && <span className="error">{errors.confirm}</span>}
          </div>
          <div className="field">
            <label>Account Type</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              <option value="user">Member (read-only access)</option>
              <option value="admin">Admin (requires approval)</option>
            </select>
          </div>

          <button type="submit" className="btn full">Sign Up</button>

          <p className="auth-footer-text">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Signup
