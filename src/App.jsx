import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import { Layout } from './components/layout/Layout'

import { LandingPage }          from './pages/LandingPage'
import { LoginPage }            from './pages/auth/LoginPage'
import { RegisterPage }         from './pages/auth/RegisterPage'

// Seeker
import { JobsPage }             from './pages/seeker/JobsPage'
import { JobDetailPage }        from './pages/seeker/JobDetailPage'
import { ApplicationsPage }     from './pages/seeker/ApplicationsPage'
import { ProfilePage }          from './pages/seeker/ProfilePage'
import { SavedJobsPage }        from './pages/seeker/SavedJobsPage'
import { SkillGapPage }         from './pages/seeker/SkillGapPage'
import { CompareJobsPage }      from './pages/seeker/CompareJobsPage'
import { SalaryInsightsPage }   from './pages/seeker/SalaryInsightsPage'
import { AchievementsPage }     from './pages/seeker/AchievementsPage'
import { ActivityFeedPage }     from './pages/seeker/ActivityFeedPage'
import { OnboardingPage }       from './pages/seeker/OnboardingPage'

// Recruiter
import { RecruiterJobsPage }    from './pages/recruiter/RecruiterJobsPage'
import { PostJobPage }          from './pages/recruiter/PostJobPage'
import { ApplicantsPage }       from './pages/recruiter/ApplicantsPage'
import { PipelinePage }         from './pages/recruiter/PipelinePage'
import { RecruiterProfilePage } from './pages/recruiter/RecruiterProfilePage'

function RequireAuth({ children, role }) {
  const { state } = useApp()
  if (!state.isAuthenticated)                   return <Navigate to="/login" replace />
  if (role && state.currentUser?.role !== role) return <Navigate to="/"     replace />
  return children
}

function AppRoutes() {
  return (
    <Layout>
      <Routes>
        {/* Public */}
        <Route path="/"         element={<LandingPage />}  />
        <Route path="/login"    element={<LoginPage />}    />
        <Route path="/register" element={<RegisterPage />} />

        {/* Seeker */}
        <Route path="/onboarding"   element={<RequireAuth role="seeker"><OnboardingPage /></RequireAuth>} />
        <Route path="/jobs"         element={<RequireAuth role="seeker"><JobsPage /></RequireAuth>} />
        <Route path="/jobs/:id"     element={<RequireAuth role="seeker"><JobDetailPage /></RequireAuth>} />
        <Route path="/applications" element={<RequireAuth role="seeker"><ApplicationsPage /></RequireAuth>} />
        <Route path="/profile"      element={<RequireAuth role="seeker"><ProfilePage /></RequireAuth>} />
        <Route path="/saved"        element={<RequireAuth role="seeker"><SavedJobsPage /></RequireAuth>} />
        <Route path="/skill-gap"    element={<RequireAuth role="seeker"><SkillGapPage /></RequireAuth>} />
        <Route path="/compare"      element={<RequireAuth role="seeker"><CompareJobsPage /></RequireAuth>} />
        <Route path="/salary"       element={<RequireAuth role="seeker"><SalaryInsightsPage /></RequireAuth>} />
        <Route path="/achievements" element={<RequireAuth role="seeker"><AchievementsPage /></RequireAuth>} />
        <Route path="/activity"     element={<RequireAuth role="seeker"><ActivityFeedPage /></RequireAuth>} />

        {/* Recruiter */}
        <Route path="/recruiter/jobs"                element={<RequireAuth role="recruiter"><RecruiterJobsPage /></RequireAuth>} />
        <Route path="/recruiter/post"                element={<RequireAuth role="recruiter"><PostJobPage /></RequireAuth>} />
        <Route path="/recruiter/jobs/:id/edit"       element={<RequireAuth role="recruiter"><PostJobPage /></RequireAuth>} />
        <Route path="/recruiter/jobs/:id/applicants" element={<RequireAuth role="recruiter"><ApplicantsPage /></RequireAuth>} />
        <Route path="/recruiter/pipeline"            element={<RequireAuth role="recruiter"><PipelinePage /></RequireAuth>} />
        <Route path="/recruiter/profile"             element={<RequireAuth role="recruiter"><RecruiterProfilePage /></RequireAuth>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  )
}
