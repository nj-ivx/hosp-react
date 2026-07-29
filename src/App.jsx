import { HashRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { LangProvider } from './context/LangContext'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import IntakeForm from './pages/IntakeForm'
import AppointmentForm from './pages/AppointmentForm'

// HashRouter is used deliberately: GitHub Pages serves static files with
// no server-side rewrite, so a BrowserRouter route like /hosp/book would
// 404 on a hard refresh. Hash routes (/hosp/#/book) always resolve to
// index.html first, then React Router takes over client-side.
export default function App() {
  return (
    <ThemeProvider>
      <LangProvider>
        <AuthProvider>
          <HashRouter>
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/intake" element={<ProtectedRoute><IntakeForm /></ProtectedRoute>} />
              <Route path="/book" element={<ProtectedRoute><AppointmentForm /></ProtectedRoute>} />
            </Routes>
          </HashRouter>
        </AuthProvider>
      </LangProvider>
    </ThemeProvider>
  )
}
