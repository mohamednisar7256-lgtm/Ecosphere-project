import React, { createContext, useContext, useEffect, useState } from 'react'

export type Role = 'user' | 'admin'

export interface UserRecord {
  id: string
  name: string
  email: string
  password: string
  role: Role
  approved: boolean
  createdAt: string
}

export interface SessionUser {
  id: string
  name: string
  email: string
  role: Role
}

interface AuthContextValue {
  users: UserRecord[]
  currentUser: SessionUser | null
  signup: (name: string, email: string, password: string, role: Role) => { ok: boolean; message: string }
 login: (username: string, password: string) => { ok: boolean; message: string }
  logout: () => void
  approveUser: (id: string) => void
  rejectUser: (id: string) => void
  removeUser: (id: string) => void
}

const USERS_KEY = 'ecosphere_users'
const SESSION_KEY = 'ecosphere_session'

const seedUsers: UserRecord[] = [
  {
    id: 'seed-admin-1',
    name: 'Root Admin',
    email: 'admin@ecosphere.com',
    password: 'Admin@123',
    role: 'admin',
    approved: true,
    createdAt: new Date().toISOString(),
  },
]

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<UserRecord[]>(() => {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? JSON.parse(raw) : seedUsers
  })
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(() => {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  })

  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  }, [users])

  useEffect(() => {
    if (currentUser) localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser))
    else localStorage.removeItem(SESSION_KEY)
  }, [currentUser])

  const signup: AuthContextValue['signup'] = (name, email, password, role) => {
    if (!name || !email || !password) return { ok: false, message: 'All fields are required.' }
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, message: 'An account with this email already exists.' }
    }
    const newUser: UserRecord = {
      id: `u-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      name,
      email,
      password,
      role,
      approved: role === 'user',
      createdAt: new Date().toISOString(),
    }
    setUsers((prev) => [...prev, newUser])
    return {
      ok: true,
      message:
        role === 'admin'
          ? 'Signup submitted! Your admin account needs approval from an existing admin before you can log in.'
          : 'Account created! You can log in now.',
    }
  }

  const login: AuthContextValue['login'] = (username, password) => {
  const found = users.find((u) => u.name.toLowerCase() === username.toLowerCase() && u.password === password)
  if (!found) return { ok: false, message: 'Invalid username or password.' }
    if (!found.approved) return { ok: false, message: 'Your admin account is awaiting approval.' }
    setCurrentUser({ id: found.id, name: found.name, email: found.email, role: found.role })
    return { ok: true, message: `Welcome back, ${found.name}!` }
  }

  const logout = () => setCurrentUser(null)

  const approveUser = (id: string) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, approved: true } : u)))

  const rejectUser = (id: string) => setUsers((prev) => prev.filter((u) => u.id !== id))
  const removeUser = (id: string) => setUsers((prev) => prev.filter((u) => u.id !== id))

  return (
    <AuthContext.Provider
      value={{ users, currentUser, signup, login, logout, approveUser, rejectUser, removeUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
