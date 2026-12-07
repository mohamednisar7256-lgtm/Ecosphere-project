import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import Footer from '../components/Footer'
import Modal from '../components/Modal'
import './Home.css'

const Home: React.FC = () => {
  const { currentUser } = useAuth()
  const { items, addItem, updateItem, deleteItem } = useData()
  const navigate = useNavigate()

  const isAdmin = currentUser?.role === 'admin'

  const [form, setForm] = useState({ title: '', description: '', category: 'Initiative' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [errors, setErrors] = useState<{ [k: string]: string }>({})
  const [modal, setModal] = useState<{ open: boolean; message: string }>({ open: false, message: '' })

  const [subEmail, setSubEmail] = useState('')
  const [subError, setSubError] = useState('')

  const validate = () => {
    const e: { [k: string]: string } = {}
    if (!form.title.trim()) e.title = 'Title is required.'
    if (!form.description.trim() || form.description.trim().length < 10)
      e.description = 'Description must be at least 10 characters.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!isAdmin) return
    if (!validate()) return

    if (editingId) {
      updateItem(editingId, form.title, form.description, form.category, currentUser!.name)
      setModal({ open: true, message: 'Initiative updated and submitted!' })
    } else {
      addItem(form.title, form.description, form.category, currentUser!.name)
      setModal({ open: true, message: 'Initiative submitted!' })
    }
    setForm({ title: '', description: '', category: 'Initiative' })
    setEditingId(null)
  }

  const startEdit = (id: string) => {
    const item = items.find((i) => i.id === id)
    if (!item) return
    setForm({ title: item.title, description: item.description, category: item.category })
    setEditingId(id)
  }

  const handleSubscribe = (ev: React.FormEvent) => {
    ev.preventDefault()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(subEmail)) {
      setSubError('Please enter a valid email address.')
      return
    }
    setSubError('')
    setSubEmail('')
    setModal({ open: true, message: 'Message sent! You are subscribed to updates.' })
  }

  return (
    <div className="page-wrap home-page">
      <Modal open={modal.open} message={modal.message} onClose={() => setModal({ open: false, message: '' })} />

      {/* 1. HERO */}
      <section className="hero-section rise">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Sustainability Project</span>
            <h1>Small Actions. <span className="accent">Massive</span> Impact.</h1>
            <p>
              EcoSphere brings communities, students and technology together to track, reduce
              and celebrate every step toward a lighter footprint on the planet.
            </p>
            <div className="hero-actions">
              <button className="btn" onClick={() => navigate('/dashboard')}>Open Dashboard</button>
              <button className="btn secondary" onClick={() => navigate('/about')}>Learn More</button>
            </div>
          </div>
          <div className="hero-art float">
            <svg viewBox="0 0 300 300" width="100%" height="100%">
              <defs>
                <radialGradient id="heroGrad" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="#6FCF7C" />
                  <stop offset="100%" stopColor="#1B4D3E" />
                </radialGradient>
              </defs>
              <circle cx="150" cy="150" r="120" fill="url(#heroGrad)" opacity="0.9" />
              <path d="M150 230 C 100 200, 90 130, 130 90 C 170 100, 220 90, 230 130 C 240 180, 200 220, 150 230 Z" fill="#E8F5E9" />
            </svg>
          </div>
        </div>
      </section>

      {/* 2. STATS */}
      <section className="section-block">
        <div className="container grid-5">
          {[
            { n: '12,400+', l: 'Trees Planted' },
            { n: '3,200', l: 'Active Members' },
            { n: '86 tons', l: 'CO₂ Offset' },
            { n: '54', l: 'Partner Schools' },
          ].map((s, i) => (
            <div className="card stat-card rise" key={i}>
              <h2>{s.n}</h2>
              <p>{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. MISSION */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Our Mission</h2>
          <p className="section-sub rise">
            We believe sustainability should be measurable, social and fun — not a guilt trip.
            EcoSphere gives every member a personal carbon dashboard and a community to grow with.
          </p>
          <div className="grid-5">
            {[
              { icon: '🌱', t: 'Measure', d: 'Track your footprint with our carbon calculator.' },
              { icon: '🤝', t: 'Connect', d: 'Join local and campus sustainability groups.' },
              { icon: '📈', t: 'Improve', d: 'Get tailored tips that actually move the needle.' },
            ].map((m, i) => (
              <div className="card mission-card rise" key={i}>
                <div className="mission-icon">{m.icon}</div>
                <h3>{m.t}</h3>
                <p>{m.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. INITIATIVES - CRUD DEMO */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">Community Initiatives</h2>
          <p className="section-sub rise">
            {isAdmin
              ? 'As an admin you can create, edit and delete initiatives below — every change is logged in the Admin Panel.'
              : currentUser
              ? 'You are logged in as a member: initiatives are read-only for your account.'
              : 'Log in to interact with initiatives. Admins can manage them; members can view them.'}
          </p>

          {isAdmin && (
            <form className="initiative-form card rise" onSubmit={handleSubmit}>
              <div className="field">
                <label>Title</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Riverbank Cleanup"
                />
                {errors.title && <span className="error">{errors.title}</span>}
              </div>
              <div className="field">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option>Initiative</option>
                  <option>Energy</option>
                  <option>Waste</option>
                  <option>Water</option>
                  <option>Education</option>
                </select>
              </div>
              <div className="field">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the initiative..."
                />
                {errors.description && <span className="error">{errors.description}</span>}
              </div>
              <div className="form-actions">
                <button type="submit" className="btn">{editingId ? 'Save Changes' : 'Add Initiative'}</button>
                {editingId && (
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => {
                      setEditingId(null)
                      setForm({ title: '', description: '', category: 'Initiative' })
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="grid-5 initiative-grid">
            {items.map((it) => (
              <div className="card initiative-card rise" key={it.id}>
                <span className="tag">{it.category}</span>
                <h3>{it.title}</h3>
                <p>{it.description}</p>
                <small>Updated {new Date(it.updatedAt).toLocaleDateString()}</small>
                {isAdmin && (
                  <div className="card-actions">
                    <button className="btn secondary small" onClick={() => startEdit(it.id)}>Edit</button>
                    <button className="btn small danger" onClick={() => deleteItem(it.id, currentUser!.name)}>Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">How EcoSphere Works</h2>
          <div className="grid-5">
            {['Sign Up', 'Log Your Habits', 'See Your Score', 'Get Tips', 'Celebrate Progress'].map((s, i) => (
              <div className="card step-card rise" key={i}>
                <div className="step-number">{i + 1}</div>
                <p>{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">Voices From Our Community</h2>
          <div className="grid-5">
            {[
              { q: 'Tracking my footprint weekly changed how I commute entirely.', a: 'Veera, Member' },
              { q: 'Our campus cut waste by 30% in one semester using EcoSphere.', a: 'Jeya Kanishkar, Coordinator' },
              { q: 'The dashboard makes sustainability feel like a game, not a chore.', a: 'Mahendra, Student' },
            ].map((t, i) => (
              <div className="card quote-card rise" key={i}>
                <p>"{t.q}"</p>
                <strong>— {t.a}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION */}
      <section className="section-block cta-section rise">
        <div className="container cta-inner">
          <h2>Ready to shrink your footprint?</h2>
          <p>Join thousands measuring, improving and celebrating sustainable choices every day.</p>
          <button className="btn amber" onClick={() => navigate('/signup')}>Get Started Free</button>
        </div>
      </section>

      {/* 8. NEWSLETTER FORM */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Stay in the Loop</h2>
          <form className="subscribe-form rise" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="you@example.com"
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
            />
            <button type="submit" className="btn">Subscribe</button>
          </form>
          {subError && <p className="error center">{subError}</p>}
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default Home
