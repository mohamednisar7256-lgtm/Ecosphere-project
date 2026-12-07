import React from 'react'
import Footer from '../components/Footer'
import './Features.css'

const Features: React.FC = () => {
  return (
    <div className="page-wrap features-page">
      {/* 1. Intro */}
      <section className="section-block">
        <div className="container">
          <h1 className="section-title rise">Features</h1>
          <p className="section-sub rise">Everything EcoSphere gives you to measure and improve your impact.</p>
        </div>
      </section>

      {/* 2. Core features */}
      <section className="section-block alt-bg">
        <div className="container grid-5">
          {[
            { i: '📊', t: 'Carbon Dashboard', d: 'Visualize your footprint across transport, energy, diet and waste.' },
            { i: '🧾', t: 'CRUD Initiatives', d: 'Admins manage community initiatives; members read live updates.' },
            { i: '🔐', t: 'Role-Based Access', d: 'Separate member and admin experiences with approval workflows.' },
            { i: '📝', t: 'Smart Forms', d: 'Validated forms across the site with instant feedback.' },
            { i: '📈', t: 'Live Audit Log', d: 'Every content change is timestamped and visible to admins.' },
          ].map((f, i) => (
            <div className="card feature-card rise" key={i}>
              <div className="feature-icon">{f.i}</div>
              <h3>{f.t}</h3>
              <p>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Team-built highlights */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">Built By Our Team</h2>
          <div className="grid-5">
            {[
              { t: 'Interface', by: 'Vaisale & Veera' },
              { t: 'Data Layer', by: 'Jeya Kanishkar' },
              { t: 'Sustainability Logic', by: 'Mahendra Prasath' },
              { t: 'Testing & Release', by: 'Mohammed Nisar' },
            ].map((f, i) => (
              <div className="card rise" key={i}>
                <h3>{f.t}</h3>
                <p>Crafted by {f.by}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Comparison */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Why EcoSphere</h2>
          <div className="grid-5">
            {[
              { t: 'Simple', d: 'No jargon — just clear numbers and next steps.' },
              { t: 'Verified', d: 'Content reviewed through our admin approval flow.' },
              { t: 'Community-first', d: 'Built around campus and neighborhood groups.' },
            ].map((f, i) => (
              <div className="card rise" key={i}>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CTA */}
      <section className="section-block rise cta-strip2">
        <div className="container">
          <h2>Explore the technology behind it</h2>
          <p>Curious how it's built? Check out our technology stack next.</p>
        </div>
      </section>

      <Footer>
        <div className="terms-block">
          <h3>Terms & Conditions</h3>
          <ul>
            <li>Only approved admin accounts may create, edit or delete initiatives and dashboard content.</li>
            <li>Members have read-only access to community content once logged in.</li>
            <li>All data submitted through forms on this project is stored locally for demo purposes.</li>
            <li>Admin approval is required before any new admin account can access the Admin Panel.</li>
          </ul>
        </div>
      </Footer>
    </div>
  )
}

export default Features
