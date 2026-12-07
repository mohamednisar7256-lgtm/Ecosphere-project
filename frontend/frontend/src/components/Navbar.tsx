import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/team', label: 'Team' },
  { to: '/features', label: 'Features' },
  { to: '/technology', label: 'Technology' },
  { to: '/contact', label: 'Contact' },
]

const Navbar: React.FC = () => {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" onClick={() => setOpen(false)}>
          <Logo size={36} />
        </NavLink>

        <button className="hamburger" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav-links ${open ? 'nav-open' : ''}`}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
          <NavLink to="/dashboard" className="nav-link" onClick={() => setOpen(false)}>
            Dashboard
          </NavLink>

          <div className="nav-auth">
            {currentUser ? (
              <>
                <span className="nav-user">
                  {currentUser.name} {currentUser.role === 'admin' && <em>(admin)</em>}
                </span>
                <button className="btn secondary" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <button className="btn secondary" onClick={() => navigate('/login')}>Login</button>
                <button className="btn" onClick={() => navigate('/signup')}>Sign Up</button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
