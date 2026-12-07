import React, { useState } from 'react'
import Footer from '../components/Footer'
import Modal from '../components/Modal'
import './Contact.css'

const Contact: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState<{ [k: string]: string }>({})
  const [modal, setModal] = useState(false)

  const validate = () => {
    const e: { [k: string]: string } = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!form.name.trim()) e.name = 'Name is required.'
    if (!emailRegex.test(form.email)) e.email = 'Enter a valid email.'
    if (!form.subject.trim()) e.subject = 'Subject is required.'
    if (!form.message.trim() || form.message.trim().length < 10) e.message = 'Message should be at least 10 characters.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    setModal(true)
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  return (
    <div className="page-wrap contact-page">
      <Modal open={modal} message="Message sent!" onClose={() => setModal(false)} />

      {/* 1. Intro */}
      <section className="section-block">
        <div className="container">
          <h1 className="section-title rise">Contact Us</h1>
          <p className="section-sub rise">Questions, ideas, or partnership proposals — we'd love to hear from you.</p>
        </div>
      </section>

      {/* 2. Contact form */}
      <section className="section-block alt-bg">
        <div className="container">
          <form className="card contact-form rise" onSubmit={handleSubmit}>
            <div className="two-col">
              <div className="field">
                <label>Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
                {errors.name && <span className="error">{errors.name}</span>}
              </div>
              <div className="field">
                <label>Email</label>
                <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
                {errors.email && <span className="error">{errors.email}</span>}
              </div>
            </div>
            <div className="field">
              <label>Subject</label>
              <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="What's this about?" />
              {errors.subject && <span className="error">{errors.subject}</span>}
            </div>
            <div className="field">
              <label>Message</label>
              <textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Write your message..." />
              {errors.message && <span className="error">{errors.message}</span>}
            </div>
            <button type="submit" className="btn">Send Message</button>
          </form>
        </div>
      </section>

      {/* 3. Contact details */}
      <section className="section-block">
        <div className="container grid-5">
          {[
            { i: '📍', t: 'Location', d: 'Green Campus Block, EcoSphere Lab' },
            { i: '✉️', t: 'Email', d: 'hello@ecosphere.demo' },
            { i: '📞', t: 'Phone', d: '+91 90000 00000' },
          ].map((c, i) => (
            <div className="card contact-info-card rise" key={i}>
              <div className="contact-icon">{c.i}</div>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Office hours */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Office Hours</h2>
          <div className="grid-5">
            {[
              { t: 'Mon - Fri', d: '9:00 AM – 6:00 PM' },
              { t: 'Saturday', d: '10:00 AM – 2:00 PM' },
              { t: 'Sunday', d: 'Closed' },
            ].map((h, i) => (
              <div className="card rise" key={i}>
                <h3>{h.t}</h3>
                <p>{h.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Map / find us */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">Find Us</h2>
          <div className="card map-placeholder rise float">🗺️ Interactive map coming soon</div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default Contact
