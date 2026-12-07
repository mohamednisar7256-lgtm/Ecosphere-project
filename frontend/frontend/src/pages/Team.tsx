import React, { useState } from 'react'
import Footer from '../components/Footer'
import './Team.css'

const members = [
  { name: 'Vaisale', role: 'Project Lead & UI/UX', emoji: '🌿' },
  { name: 'Veera', role: 'Frontend Developer', emoji: '🌱' },
  { name: 'Jeya Kanishkar', role: 'Backend & Data', emoji: '🌾' },
  { name: 'Mahendra Prasath', role: 'Research & Content', emoji: '🌳' },
  { name: 'Mohammed Nisar', role: 'QA & Deployment', emoji: '🍃' },
]

const faqs = [
  { q: 'Who can access the admin panel?', a: 'Only approved admin accounts can access the admin panel. New admin signups need approval from an existing admin.' },
  { q: 'Can regular members edit content?', a: 'No. Logged-in members have read-only access; only admins can create, edit or delete content.' },
  { q: 'How is the carbon footprint calculated?', a: 'We combine transport distance, electricity usage, diet type and waste generated using standard emission factors.' },
  { q: 'Is my data stored securely?', a: 'For this project demo, data is stored locally in your browser. No data leaves your device.' },
]

const Team: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="page-wrap team-page">
      {/* 1. Intro */}
      <section className="section-block">
        <div className="container">
          <h1 className="section-title rise">Meet the Team</h1>
          <p className="section-sub rise">Five people, one mission: make sustainability simple, visible, and shared.</p>
        </div>
      </section>

      {/* 2. Team grid */}
      <section className="section-block alt-bg">
        <div className="container grid-5">
          {members.map((m, i) => (
            <div className="card team-card rise" key={i}>
              <div className="avatar float">{m.emoji}</div>
              <h3>{m.name}</h3>
              <p>{m.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Values */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">How We Work Together</h2>
          <div className="grid-5">
            {['Collaboration', 'Curiosity', 'Consistency'].map((v, i) => (
              <div className="card rise" key={i}>
                <h3>{v}</h3>
                <p>Every feature on EcoSphere passes through all five of us before it ships.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Roles breakdown */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Responsibilities</h2>
          <div className="grid-5">
            {[
              { t: 'Design', d: 'Wireframes, color systems, motion design.' },
              { t: 'Engineering', d: 'React components, routing, state management.' },
              { t: 'Sustainability Research', d: 'Emission factors, verified sources.' },
              { t: 'Testing', d: 'Manual and automated checks before release.' },
            ].map((r, i) => (
              <div className="card rise" key={i}>
                <h3>{r.t}</h3>
                <p>{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Join */}
      <section className="section-block cta-strip rise">
        <div className="container">
          <h2>Want to collaborate?</h2>
          <p>We're always open to feedback from fellow students and sustainability enthusiasts.</p>
        </div>
      </section>

      <Footer>
        <div className="faq-block">
          <h3>Frequently Asked Questions</h3>
          {faqs.map((f, i) => (
            <div className="faq-item" key={i}>
              <button className="faq-question" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                {f.q}
                <span className={`faq-caret ${openFaq === i ? 'open' : ''}`}>▾</span>
              </button>
              <div className={`faq-answer ${openFaq === i ? 'open' : ''}`}>
                <p>{f.a}</p>
              </div>
            </div>
          ))}
        </div>
      </Footer>
    </div>
  )
}

export default Team
