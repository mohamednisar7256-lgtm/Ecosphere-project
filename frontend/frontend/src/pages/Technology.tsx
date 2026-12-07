import React from 'react'
import Footer from '../components/Footer'
import './Technology.css'

const Technology: React.FC = () => {
  return (
    <div className="page-wrap technology-page">
      {/* 1. Intro */}
      <section className="section-block">
        <div className="container">
          <h1 className="section-title rise">Technology</h1>
          <p className="section-sub rise">A modern, lightweight stack chosen for speed, clarity and maintainability.</p>
        </div>
      </section>

      {/* 2. Frontend stack */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Frontend Stack</h2>
          <div className="grid-5">
            {[
              { i: '⚛️', t: 'React + TypeScript', d: 'Component-driven UI with type safety.' },
              { i: '🧭', t: 'React Router', d: 'Client-side routing across all pages.' },
              { i: '🎨', t: 'Custom CSS', d: 'Hand-tuned gradients, animations and layout.' },
              { i: '🗂️', t: 'Context API', d: 'Global auth and data state without extra libraries.' },
              { i: '💾', t: 'LocalStorage', d: 'Lightweight persistence for demo data.' },
            ].map((f, i) => (
              <div className="card tech-card rise" key={i}>
                <div className="tech-icon spin-slow">{f.i}</div>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Architecture */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">Architecture</h2>
          <div className="grid-5">
            {[
              { t: 'Presentation Layer', d: 'Pages and components render UI and handle interaction.' },
              { t: 'State Layer', d: 'AuthContext & DataContext manage users, content and logs.' },
              { t: 'Persistence Layer', d: 'Browser localStorage simulates a backend database.' },
            ].map((a, i) => (
              <div className="card rise" key={i}>
                <h3>{a.t}</h3>
                <p>{a.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Security & roles */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Roles & Access Control</h2>
          <div className="grid-5">
            {[
              { t: 'Guest', d: 'Can browse public pages only.' },
              { t: 'Member', d: 'Can log in and view (read-only) community content.' },
              { t: 'Admin', d: 'Full CRUD access plus the Admin Panel, after approval.' },
            ].map((r, i) => (
              <div className="card rise" key={i}>
                <h3>{r.t}</h3>
                <p>{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Roadmap */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">What's Next</h2>
          <div className="grid-5">
            {['Real backend + database', 'Mobile app', 'Team leaderboards'].map((r, i) => (
              <div className="card rise" key={i}>
                <p>{r}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default Technology
