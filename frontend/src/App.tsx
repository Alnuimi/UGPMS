import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard'
import CollegesPage from './pages/Colleges/CollegesPage'
import DepartmentsPage from './pages/Departments/DepartmentsPage'
import StudentsPage from './pages/Students/StudentsPage'
import UniversityStaffPage from './pages/UniversityStaff/UniversityStaffPage'
import ProjectsPage from './pages/Projects/ProjectsPage'
import TeamsPage from './pages/Teams/TeamsPage'
import TeamDetailsPage from './pages/Teams/TeamDetailsPage'
import ProjectProposalsPage from './pages/ProjectProposals/ProjectProposalsPage'
import DeliverablesPage from './pages/Deliverables/DeliverablesPage'
import ProjectLifecyclePage from './pages/ProjectLifecycle/ProjectLifecyclePage'
import NotificationsPage from './pages/Notifications/NotificationsPage'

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
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/colleges" element={<CollegesPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/staff" element={<UniversityStaffPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/teams" element={<TeamsPage />} />
            <Route path="/teams/:id" element={<TeamDetailsPage />} />
            <Route path="/proposals" element={<ProjectProposalsPage />} />
            <Route path="/deliverables" element={<DeliverablesPage />} />
            <Route path="/project-lifecycle" element={<ProjectLifecyclePage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Routes>
        </Layout>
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
    </QueryClientProvider>
  )
}

export default App

