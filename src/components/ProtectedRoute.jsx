import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="page">
        <div className="loading-screen">
          <div className="spinner" />
          <span>Verifying your session…</span>
        </div>
      </div>
    )
  }

  if (!session) return <Navigate to="/auth" replace />
  return children
}
