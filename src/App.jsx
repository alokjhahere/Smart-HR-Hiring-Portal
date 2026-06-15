import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'

// Pages
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Signup } from './pages/Signup'
import { CandidateDashboard } from './pages/CandidateDashboard'
import { HRDashboard } from './pages/HRDashboard'
import { InterviewerDashboard } from './pages/InterviewerDashboard'

function App() {
  return (
    <Router>
      <AuthProvider>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Candidate Protected Routes */}
            <Route
              path="/applications"
              element={
                <ProtectedRoute allowedRoles={['candidate']}>
                  <CandidateDashboard />
                </ProtectedRoute>
              }
            />

            {/* HR / Recruiter Protected Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['hr']}>
                  <HRDashboard />
                </ProtectedRoute>
              }
            />
            {/* Fallback routing for new job path which we will build in Phase 3 */}
            <Route
              path="/admin/jobs/new"
              element={
                <ProtectedRoute allowedRoles={['hr']}>
                  <div className="glass-card p-8 rounded-xl border border-slate-800 text-center">
                    <h2 className="text-xl font-bold text-white mb-2">Create Job Post</h2>
                    <p className="text-slate-400 text-sm">Job creation form will be completed in Phase 3.</p>
                  </div>
                </ProtectedRoute>
              }
            />

            {/* Interviewer Protected Routes */}
            <Route
              path="/interviewer"
              element={
                <ProtectedRoute allowedRoles={['interviewer']}>
                  <InterviewerDashboard />
                </ProtectedRoute>
              }
            />

            {/* Redirect any unmatched routes to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </Router>
  )
}

export default App
