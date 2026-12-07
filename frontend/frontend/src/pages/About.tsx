import React from 'react'
import Footer from '../components/Footer'
import './About.css'

const About: React.FC = () => {
  return (
    <div className="page-wrap about-page">
      {/* 1. Intro */}
      <section className="section-block">
        <div className="container">
          <h1 className="section-title rise">About EcoSphere</h1>
          <p className="section-sub rise">
            EcoSphere is a student-built sustainability platform that turns everyday climate
            action into something measurable, social and rewarding.
          </p>
        </div>
      </section>

      {/* 2. Origin story */}
      <section className="section-block alt-bg">
        <div className="container about-split">
          <div className="rise">
            <h2>Why We Built This</h2>
            <p>
              We started EcoSphere as a college project after noticing how few tools actually
              let people *see* the impact of small daily choices. Most carbon apps felt like
              spreadsheets — we wanted something people would actually enjoy opening every day.
            </p>
          </div>
          <div className="about-icon float">🌍</div>
        </div>
      </section>

      {/* 3. Goals */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">What We're Aiming For</h2>
          <div className="grid-5">
            {[
              { t: 'Awareness', d: 'Help people understand their real environmental footprint.' },
              { t: 'Action', d: 'Turn awareness into small, sustainable daily habits.' },
              { t: 'Community', d: 'Connect people working toward the same goals.' },
              { t: 'Transparency', d: 'Show real numbers, not vague green claims.' },
              { t: 'Growth', d: 'Scale from campuses to entire neighborhoods.' },
            ].map((g, i) => (
              <div className="card rise" key={i}>
                <h3>{g.t}</h3>
                <p>{g.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Approach */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Our Approach</h2>
          <div className="grid-5">
            {[
              { i: '🧮', t: 'Data-driven', d: 'A real carbon calculator, not guesswork.' },
              { i: '🎮', t: 'Gamified', d: 'Progress bars, scores, and streaks that motivate.' },
              { i: '🔐', t: 'Trustworthy', d: 'Admin-reviewed content, approved contributions.' },
            ].map((a, i) => (
              <div className="card approach-card rise" key={i}>
                <div className="approach-icon">{a.i}</div>
                <h3>{a.t}</h3>
                <p>{a.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Timeline */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">Project Timeline</h2>
          <div className="timeline">
            {[
              { y: 'Phase 1', d: 'Research & concept design' },
              { y: 'Phase 2', d: 'Frontend build & auth system' },
              { y: 'Phase 3', d: 'Carbon calculator & dashboard' },
              { y: 'Phase 4', d: 'Community launch' },
            ].map((p, i) => (
              <div className="timeline-item rise" key={i}>
                <div className="timeline-dot" />
                <div>
                  <strong>{p.y}</strong>
                  <p>{p.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default About
