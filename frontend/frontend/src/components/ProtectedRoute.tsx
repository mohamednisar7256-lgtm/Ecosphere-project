import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface Props {
  children: React.ReactElement
  adminOnly?: boolean
}

const ProtectedRoute: React.FC<Props> = ({ children, adminOnly }) => {
  const { currentUser } = useAuth()

  if (!currentUser) return <Navigate to="/login" replace />
  if (adminOnly && currentUser.role !== 'admin') return <Navigate to="/dashboard" replace />

  return children
}

export default ProtectedRoute
