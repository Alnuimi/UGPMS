import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { Toaster } from 'react-hot-toast'
import { LanguageProvider } from './i18n/LanguageContext'
import AuthProvider from './auth/AuthProvider'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout/Layout'
import LoginPage from './pages/Auth/LoginPage'
import RegisterPage from './pages/Auth/RegisterPage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import Dashboard from './pages/Dashboard'
import CollegesPage from './pages/Colleges/CollegesPage'
import DepartmentsPage from './pages/Departments/DepartmentsPage'
import StudentsPage from './pages/Students/StudentsPage'
import UniversityStaffPage from './pages/UniversityStaff/UniversityStaffPage'
import ProjectsPage from './pages/Projects/ProjectsPage'
import TeamsPage from './pages/Teams/TeamsPage'
import TeamDetailsPage from './pages/Teams/TeamDetailsPage'
import JoinTeamPage from './pages/Teams/JoinTeamPage'
import ProjectProposalsPage from './pages/ProjectProposals/ProjectProposalsPage'
import DeliverablesPage from './pages/Deliverables/DeliverablesPage'
import ProjectLifecyclePage from './pages/ProjectLifecycle/ProjectLifecyclePage'
import NotificationsPage from './pages/Notifications/NotificationsPage'
import SubmittedProposalsPage from './pages/DepartmentHead/SubmittedProposalsPage'
import SupervisorProjectsPage from './pages/Supervisor/SupervisorProjectsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <Router>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Protected routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Navigate to="/dashboard" replace />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/colleges"
              element={
                <ProtectedRoute requiredPermission="Colleges.Read">
                  <Layout>
                    <CollegesPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments"
              element={
                <ProtectedRoute requiredPermission="Departments.Read">
                  <Layout>
                    <DepartmentsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/students"
              element={
                <ProtectedRoute requiredPermission="Students.Read">
                  <Layout>
                    <StudentsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff"
              element={
                <ProtectedRoute requiredPermission="UniversityStaff.Read">
                  <Layout>
                    <UniversityStaffPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects"
              element={
                <ProtectedRoute requiredPermission="Projects.Read">
                  <Layout>
                    <ProjectsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/teams"
              element={
                <ProtectedRoute requiredPermission="Teams.Read">
                  <Layout>
                    <TeamsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/teams/:id"
              element={
                <ProtectedRoute requiredPermission="Teams.Read">
                  <Layout>
                    <TeamDetailsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/teams/join/:joinLink"
              element={
                <ProtectedRoute requiredPermission="Teams.Read">
                  <Layout>
                    <JoinTeamPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/proposals"
              element={
                <ProtectedRoute requiredPermission="Proposals.Read">
                  <Layout>
                    <ProjectProposalsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/deliverables"
              element={
                <ProtectedRoute requiredPermission="Deliverables.Read">
                  <Layout>
                    <DeliverablesPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/project-lifecycle"
              element={
                <ProtectedRoute requiredPermission="Projects.Read">
                  <Layout>
                    <ProjectLifecyclePage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute requiredPermission="Notifications.Read">
                  <Layout>
                    <NotificationsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/department-head/proposals"
              element={
                <ProtectedRoute requiredPermission="Proposals.Read">
                  <Layout>
                    <SubmittedProposalsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/supervisor/projects"
              element={
                <ProtectedRoute requiredPermission="UniversityStaff.Read">
                  <Layout>
                    <SupervisorProjectsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
          <Toaster
          position="top-center"
          reverseOrder={false}
          gutter={8}
          containerClassName=""
          containerStyle={{}}
          toastOptions={{
            className: '',
            duration: 4000,
            style: {
              background: '#fff',
              color: '#1e293b',
              borderRadius: '16px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              padding: '16px',
              fontSize: '14px',
              fontFamily: 'inherit',
              border: '1px solid rgba(99, 102, 241, 0.1)',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
              style: {
                borderLeft: '4px solid #10b981',
                background: 'linear-gradient(to right, #ecfdf5, #fff)',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
              style: {
                borderLeft: '4px solid #ef4444',
                background: 'linear-gradient(to right, #fef2f2, #fff)',
              },
            },
          }}
        />
        </Router>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  )
}

export default App

