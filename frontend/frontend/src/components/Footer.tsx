import React from 'react'
import Logo from './Logo'
import './Footer.css'

interface FooterProps {
  children?: React.ReactNode
}

const Footer: React.FC<FooterProps> = ({ children }) => {
  return (
    <footer className="site-footer">
      <div className="container">
        {children && <div className="footer-extra">{children}</div>}
        <div className="footer-bottom">
          <Logo size={30} />
          <p>© {new Date().getFullYear()} EcoSphere Project. Built for a greener tomorrow.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
