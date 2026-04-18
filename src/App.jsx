import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Students from './pages/Students.jsx'
import StudentProfile from './pages/StudentProfile.jsx'
import Enrollment from './pages/Enrollment.jsx'
import EnrollmentApplications from './pages/EnrollmentApplications.jsx'
import Sections from './pages/Sections.jsx'
import SectionDetail from './pages/SectionDetail.jsx'
import Grades from './pages/Grades.jsx'
import Attendance from './pages/Attendance.jsx'
import Documents from './pages/Documents.jsx'
import SchoolYears from './pages/SchoolYears.jsx'
import Reports from './pages/Reports.jsx'
import Settings from './pages/Settings.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />

      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/students" element={<Students />} />
        <Route path="/students/:id" element={<StudentProfile />} />
        <Route path="/enrollment" element={<Enrollment />} />
        <Route path="/enrollment/applications" element={<EnrollmentApplications />} />
        <Route path="/sections" element={<Sections />} />
        <Route path="/sections/:id" element={<SectionDetail />} />
        <Route path="/grades" element={<Grades />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/school-years" element={<SchoolYears />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
