import React from 'react'

const Logo: React.FC<{ size?: number; withText?: boolean }> = ({ size = 40, withText = true }) => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3FA34D" />
            <stop offset="100%" stopColor="#1B4D3E" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="48" fill="url(#logoGrad)" />
        <path
          d="M50 78 C 30 68, 24 46, 34 26 C 46 30, 68 24, 74 40 C 80 58, 66 74, 50 78 Z"
          fill="#E8F5E9"
        />
        <path d="M50 78 C 48 62, 46 44, 40 30" stroke="#1B4D3E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="50" cy="50" r="48" fill="none" stroke="#F2B705" strokeWidth="2" opacity="0.7" />
      </svg>
      {withText && (
        <span style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: size * 0.42, color: '#1B4D3E' }}>
          Eco<span style={{ color: '#3FA34D' }}>Sphere</span>
        </span>
      )}
    </div>
  )
}

export default Logo
