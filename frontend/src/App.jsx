import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Upload from './pages/Upload'
import Interview from './pages/Interview'
import Report from './pages/Report'
import Dashboard from './pages/Dashboard'
import Tips from './pages/Tips'
import { configured } from './lib/supabase'

export default function App() {
  return (
    <>
      <Navbar />
      {!configured && (
        <div className="banner">
          Supabase keys are missing. Create <code>frontend/.env</code> from <code>.env.example</code> and restart <code>npm run dev</code>.
        </div>
      )}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
        <Route path="/interview" element={<ProtectedRoute><Interview /></ProtectedRoute>} />
        <Route path="/report/:id" element={<ProtectedRoute><Report /></ProtectedRoute>} />
        <Route path="/tips" element={<ProtectedRoute><Tips /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
