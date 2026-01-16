import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { Toaster } from 'react-hot-toast'
import { LanguageProvider } from './i18n/LanguageContext'
import AuthProvider from './auth/AuthProvider'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout/Layout'
import LoginPage from './pages/Auth/LoginPage'
import RegisterPage from './pages/Auth/RegisterPage'
import VerifyEmailPage from './pages/Auth/VerifyEmailPage'
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/Auth/ResetPasswordPage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import Dashboard from './pages/Dashboard'
import CollegesPage from './pages/Colleges/CollegesPage'
import DepartmentsPage from './pages/Departments/DepartmentsPage'
import StudentsPage from './pages/Students/StudentsPage'
import UniversityStaffPage from './pages/UniversityStaff/UniversityStaffPage'
import ProjectsPage from './pages/Projects/ProjectsPage'
import ArchivedProjectsPage from './pages/Projects/ArchivedProjectsPage'
import ArchivedProjectsFilesPage from './pages/Projects/ArchivedProjectsFilesPage'
import TeamsPage from './pages/Teams/TeamsPage'
import TeamDetailsPage from './pages/Teams/TeamDetailsPage'
import JoinTeamPage from './pages/Teams/JoinTeamPage'
import ProjectProposalsPage from './pages/ProjectProposals/ProjectProposalsPage'
import DeliverablesPage from './pages/Deliverables/DeliverablesPage'
// import ProjectLifecyclePage from './pages/ProjectLifecycle/ProjectLifecyclePage'
import ProjectLifecyclePage from './pages/ProjectLifecycle/ProjectLifecyclePageRefactored'
import NotificationsPage from './pages/Notifications/NotificationsPage'
import SubmittedProposalsPage from './pages/DepartmentHead/SubmittedProposalsPage'
import PendingDiscussionsPage from './pages/DepartmentHead/PendingDiscussionsPage'
import TeamSettingsPage from './pages/DepartmentHead/TeamSettingsPage'
import SupervisorProjectsPage from './pages/Supervisor/SupervisorProjectsPage'
import SupervisorArchivedProjectsPage from './pages/Supervisor/SupervisorArchivedProjectsPage'
import SupervisorProjectDetailsPage from './pages/Supervisor/SupervisorProjectDetailsPage'
import SettingsPage from './pages/Settings/SettingsPage'
import AdminPage from './pages/Admin/AdminPage'
import ProfilePage from './pages/Profile/ProfilePage'
import RoomsPage from './pages/Rooms/RoomsPage'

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
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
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
                path="/projects/archived"
                element={
                  <ProtectedRoute requiredPermission="Projects.Read">
                    <Layout>
                      <ArchivedProjectsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/projects/archived/files"
                element={
                  <ProtectedRoute requiredPermission="Projects.Read">
                    <Layout>
                      <ArchivedProjectsFilesPage />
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
                  <ProtectedRoute requiredRole="Student">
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
                  <ProtectedRoute requiredPermission="Proposals.Read" requiredRole='DepartmentHead'>
                    <Layout>
                      <SubmittedProposalsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/department-head/pending-discussions"
                element={
                  <ProtectedRoute requiredPermission="Projects.ReadPendingDiscussions" requiredRole='DepartmentHead'>
                    <Layout>
                      <PendingDiscussionsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/department-head/team-settings"
                element={
                  <ProtectedRoute requiredPermission="Departments.Update" requiredRole='DepartmentHead'>
                    <Layout>
                      <TeamSettingsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/supervisor/projects"
                element={
                  <ProtectedRoute requiredPermission="Projects.Supervised.Read" >
                    <Layout>
                      <SupervisorProjectsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/supervisor/projects/archived"
                element={
                  <ProtectedRoute requiredPermission="Projects.Supervised.Read">
                    <Layout>
                      <SupervisorArchivedProjectsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/supervisor/projects/:id"
                element={
                  <ProtectedRoute requiredPermission="Projects.Supervised.Read">
                    <Layout>
                      <SupervisorProjectDetailsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requiredPermission="Roles.Read">
                    <Layout>
                      <AdminPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/rooms"
                element={
                  <ProtectedRoute requiredPermission="Rooms.Read">
                    <Layout>
                      <RoomsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <SettingsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <ProfilePage />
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
                  background: 'var(--color-surface)',
                  color: 'var(--color-text)',
                  borderRadius: '16px',
                  boxShadow: 'var(--shadow-xl)',
                  padding: '16px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  border: '1px solid var(--color-border)',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: 'var(--color-success)',
                    secondary: '#fff',
                  },
                  style: {
                    borderLeft: '4px solid var(--color-success)',
                    background: 'var(--color-surface)',
                  },
                },
                error: {
                  duration: 4000,
                  iconTheme: {
                    primary: 'var(--color-danger)',
                    secondary: '#fff',
                  },
                  style: {
                    borderLeft: '4px solid var(--color-danger)',
                    background: 'var(--color-surface)',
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

